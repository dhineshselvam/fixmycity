from rest_framework import viewsets, status, filters, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Q, Sum
from django.db import transaction
from django.contrib.auth import get_user_model
from django.utils import timezone
import requests
from .models import User, Department, IssueCategory, Report, StatusUpdate, ReportPhoto, ReportContributor
from .serializers import (
    CustomTokenObtainPairSerializer, UserRegistrationSerializer, UserSerializer,
    DepartmentSerializer, IssueCategorySerializer, 
    ReportSerializer, ReportCreateSerializer, StatusUpdateSerializer,
    ReportPhotoSerializer, ReportContributorSerializer, GovernmentUserCreateSerializer
)


User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class UserRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                'message': 'User registered successfully',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'user_type': user.user_type,
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def reverse_geocode(request):
    try:
        lat = float(request.data.get('latitude'))
        lng = float(request.data.get('longitude'))
        
        if not lat or not lng:
            return Response({'error': 'Latitude and longitude are required'}, status=400)
        
        # ✅ CHECK FOR KNOWN LOCATIONS FIRST
        # Define important locations with their coordinates
        known_locations = [
            {
                'name': 'Puducherry Technological University (PEC)',
                'lat': 12.0132611,
                'lng': 79.8538278,
                'radius': 0.002,  # Approximately 200 meters
                'formatted_address': 'Puducherry Technological University',
                'full_address': 'Pillaichavady, Puducherry - 605014, India',
                'city': 'Puducherry',
                'state': 'Puducherry',
                'postal_code': '605014',
                'country': 'India'
            }
        ]
        
        # Check if coordinates match any known location
        for location in known_locations:
            lat_diff = abs(lat - location['lat'])
            lng_diff = abs(lng - location['lng'])
            
            # If within radius, return the known location details
            if lat_diff <= location['radius'] and lng_diff <= location['radius']:
                return Response({
                    'formatted_address': location['formatted_address'],
                    'full_address': location['full_address'],
                    'city': location['city'],
                    'state': location['state'],
                    'postal_code': location['postal_code'],
                    'country': location['country'],
                    'components': {
                        'amenity': location['name'],
                        'city': location['city'],
                        'state': location['state'],
                        'postcode': location['postal_code'],
                        'country': location['country']
                    }
                })
        
        # ✅ IF NOT A KNOWN LOCATION, USE NOMINATIM AS FALLBACK
        url = f"https://nominatim.openstreetmap.org/reverse"
        params = {
            'lat': lat,
            'lon': lng,
            'format': 'json',
            'addressdetails': 1,
            'zoom': 18
        }
        
        headers = {
            'User-Agent': 'FixMyCity/1.0'
        }
        
        response = requests.get(url, params=params, headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'address' in data:
                address_components = data['address']
                
                street_number = address_components.get('house_number', '')
                street_name = address_components.get('road', '')
                neighborhood = address_components.get('neighbourhood', address_components.get('suburb', ''))
                city = address_components.get('city', address_components.get('town', address_components.get('village', '')))
                state = address_components.get('state', '')
                postal_code = address_components.get('postcode', '')
                country = address_components.get('country', '')
                
                address_parts = []
                if street_number and street_name:
                    address_parts.append(f"{street_number} {street_name}")
                elif street_name:
                    address_parts.append(street_name)
                
                if neighborhood:
                    address_parts.append(neighborhood)
                
                formatted_address = ', '.join(filter(None, address_parts))
                if not formatted_address:
                    formatted_address = data.get('display_name', 'Address not found')
                
                return Response({
                    'formatted_address': formatted_address,
                    'full_address': data.get('display_name', ''),
                    'city': city,
                    'state': state,
                    'postal_code': postal_code,
                    'country': country,
                    'components': address_components
                })
            else:
                return Response({'error': 'Address not found for the given coordinates'}, status=404)
        else:
            return Response({'error': 'Geocoding service unavailable'}, status=503)
            
    except requests.exceptions.RequestException:
        return Response({'error': 'Network error while fetching address'}, status=503)
    except Exception as e:
        return Response({'error': f'Geocoding failed: {str(e)}'}, status=500)

class DepartmentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.AllowAny]


class IssueCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = IssueCategory.objects.all()
    serializer_class = IssueCategorySerializer
    permission_classes = [permissions.AllowAny]


class ReportViewSet(viewsets.ModelViewSet):
    queryset = Report.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'priority', 'category', 'assigned_department']
    search_fields = ['title', 'description', 'full_address', 'city']
    ordering_fields = ['created_at', 'updated_at', 'priority', 'user_report_count']
    ordering = ['-created_at']


    def get_permissions(self):
        if self.action == 'create':
            permission_classes = [permissions.IsAuthenticated]
        elif self.action in ['update', 'partial_update', 'destroy', 'update_status']:
            permission_classes = [permissions.IsAuthenticated]
        else:
            permission_classes = [permissions.AllowAny]
        return [permission() for permission in permission_classes]


    def get_serializer_class(self):
        if self.action == 'create':
            return ReportCreateSerializer
        return ReportSerializer


    def get_queryset(self):
        user = self.request.user
        show_all = self.request.query_params.get('show_all')


        if not user.is_authenticated:
            return Report.objects.none()


        # ✅ Allow all users to see public reports when requested
        if show_all == 'true':
            return Report.objects.all()


        if user.user_type == 'admin':
            return Report.objects.all()


        if user.user_type == 'government':
            return Report.objects.filter(assigned_department=user.department)


        if user.user_type == 'citizen':
            return Report.objects.filter(citizen=user)


        return Report.objects.none()


    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """✅ FINAL FIX: Correctly handles same-user duplicate reporting"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        category = serializer.validated_data['category']
        latitude = serializer.validated_data.get('latitude')
        longitude = serializer.validated_data.get('longitude')
        priority = category.priority_level
        assigned_department = category.department if category.department else None

        # DUPLICATE DETECTION: Check for existing reports within 100 meters
        duplicate = None
        if latitude and longitude:
            duplicate = Report.find_duplicate(category, latitude, longitude, radius_meters=100)
        
        if duplicate:
            # --- THIS IS THE CORRECTED LOGIC ---
            # Check if the current user is EITHER the original reporter OR has already contributed.
            is_original_reporter = (duplicate.citizen == request.user)
            already_contributed = ReportContributor.objects.filter(
                report=duplicate,
                user=request.user
            ).exists()

            if is_original_reporter or already_contributed:
                # User has already reported this - REJECT submission
                return Response({
                    'error': 'already_reported',
                    'message': 'You have already reported this issue. Thank you for your contribution!',
                    'existing_report_id': duplicate.id
                }, status=status.HTTP_400_BAD_REQUEST)
            # --- END OF CORRECTED LOGIC ---
            
            # New contributor - merge this report with existing one
            duplicate.user_report_count += 1
            duplicate.save()
            
            report = serializer.save(
                citizen=request.user,
                priority=priority,
                assigned_department=assigned_department,
                parent_report=duplicate,
                is_merged=True,
                status=duplicate.status
            )
            
            ReportContributor.objects.create(
                report=duplicate,
                user=request.user,
                comment=f"Reported: {report.title}"
            )
            
            photo = serializer.validated_data.get('photo')
            if photo:
                ReportPhoto.objects.create(
                    report=duplicate,
                    photo=photo,
                    uploaded_by=request.user
                )
            
            return Response({
                'id': report.id,
                'parent_id': duplicate.id,
                'is_duplicate': True,
                'user_report_count': duplicate.user_report_count,
                'message': f'Your report has been added to an existing issue reported by {duplicate.user_report_count} citizen(s).',
                'status': duplicate.status
            }, status=status.HTTP_201_CREATED)
        else:
            # No duplicate found - create new standalone report
            report = serializer.save(
                citizen=request.user,
                priority=priority,
                assigned_department=assigned_department
            )
            
            return Response({
                'id': report.id,
                'is_duplicate': False,
                'message': 'Report submitted successfully. We will address this issue soon.',
                'status': report.status
            }, status=status.HTTP_201_CREATED)



    @action(detail=False, methods=['get'])
    def heatmap_data(self, request):
        user = self.request.user
        
        base_qs = Report.objects.filter(
            latitude__isnull=False,
            longitude__isnull=False,
            is_merged=False
        ).exclude(status='resolved')


        if user.is_authenticated and user.user_type == 'government':
            reports = base_qs.filter(assigned_department=user.department)
        else:
            reports = base_qs.all()
        
        reports = reports.select_related('category', 'assigned_department')
        
        heatmap_data = []
        for report in reports:
            base_weight = {'low': 1, 'medium': 2, 'high': 3}.get(report.priority, 2)
            weight = base_weight * min(report.user_report_count, 5)
            
            heatmap_data.append({
                'id': report.id,
                'lat': float(report.latitude),
                'lng': float(report.longitude),
                'weight': weight,
                'priority': report.priority,
                'title': report.title,
                'status': report.status,
                'category': report.category.name,
                'color': report.category.color_code,
                'department_id': report.assigned_department.id if report.assigned_department else None,
                'department_name': report.assigned_department.name if report.assigned_department else 'General Administration',
            })
        
        return Response(heatmap_data)


    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        user = self.request.user
        queryset = Report.objects.filter(is_merged=False)


        if user.is_authenticated:
            if user.user_type == 'government':
                queryset = queryset.filter(assigned_department=user.department)
            elif user.user_type == 'citizen':
                queryset = Report.objects.filter(citizen=user)
        
        total_reports = queryset.count()
        pending_reports = queryset.exclude(status='resolved').count()
        resolved_reports = queryset.filter(status='resolved').count()
        
        priority_breakdown = queryset.values('priority').annotate(count=Count('priority'))
        category_breakdown = queryset.values('category__name').annotate(count=Count('category'))


        return Response({
            'total_reports': total_reports,
            'pending_reports': pending_reports,
            'resolved_reports': resolved_reports,
            'priority_breakdown': list(priority_breakdown),
            'category_breakdown': list(category_breakdown)
        })


    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        if not request.user.is_authenticated or request.user.user_type not in ['government', 'admin']:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            report = Report.objects.get(id=pk)
        except Report.DoesNotExist:
            return Response({'error': 'Report not found'}, status=status.HTTP_404_NOT_FOUND)
        
        old_status = report.status
        new_status = request.data.get('status')
        comment = request.data.get('comment', '')
        
        if new_status not in dict(Report.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        report.status = new_status
        if new_status == 'resolved':
            report.resolved_at = timezone.now()
        report.save()
        
        StatusUpdate.objects.create(
            report=report,
            updated_by=request.user,
            old_status=old_status,
            new_status=new_status,
            comment=comment
        )
        
        # ✅ Update all merged child reports
        child_reports = Report.objects.filter(parent_report=report)
        updated_count = 0
        
        for child in child_reports:
            child_old_status = child.status
            child.status = new_status
            if new_status == 'resolved':
                child.resolved_at = timezone.now()
            child.save()
            
            StatusUpdate.objects.create(
                report=child,
                updated_by=request.user,
                old_status=child_old_status,
                new_status=new_status,
                comment=f"Updated via parent report #{report.id}: {comment}" if comment else f"Updated via parent report #{report.id}"
            )
            updated_count += 1
        
        message = f'Status updated successfully for {1 + updated_count} report(s)'
        if updated_count > 0:
            message += f' (1 parent + {updated_count} linked report(s))'
        
        return Response({'message': message, 'updated_reports': 1 + updated_count})


    @action(detail=True, methods=['get'])
    def merged_reports(self, request, pk=None):
        if not request.user.is_authenticated or request.user.user_type not in ['government', 'admin']:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            parent_report = Report.objects.get(id=pk, is_merged=False)
        except Report.DoesNotExist:
            return Response({'error': 'Parent report not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # ✅ Get ALL descendants recursively
        def get_all_descendants(report):
            """Recursively get all reports merged into this report"""
            descendants = []
            direct_children = Report.objects.filter(parent_report=report)
            
            for child in direct_children:
                descendants.append(child)
                # Recursively get grandchildren, great-grandchildren, etc.
                descendants.extend(get_all_descendants(child))
            
            return descendants
        
        # Get all descendants of the parent
        all_descendants = get_all_descendants(parent_report)
        
        # Combine parent + all descendants
        all_reports_for_issue = [parent_report] + all_descendants
        
        # Serialize
        serializer = ReportSerializer(all_reports_for_issue, many=True)
        
        return Response({
            'all_reports': serializer.data,
            'total_count': len(all_reports_for_issue)
        })



class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.user_type in ['government', 'admin']:
            return User.objects.all()
        return User.objects.filter(id=self.request.user.id)


class AdminUserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['user_type', 'is_active_staff', 'department']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering_fields = ['date_joined', 'username']
    ordering = ['-date_joined']
    
    def get_permissions(self):
        return [permissions.IsAuthenticated()]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'admin':
            return User.objects.all()
        return User.objects.none()
    
    def list(self, request, *args, **kwargs):
        if request.user.user_type != 'admin':
            return Response({'error': 'Only administrators can access user management'}, 
                            status=status.HTTP_403_FORBIDDEN)
        return super().list(request, *args, **kwargs)
    
    @action(detail=False, methods=['post'])
    def create_government_user(self, request):
        if request.user.user_type != 'admin':
            return Response({'error': 'Only administrators can create government accounts'}, 
                            status=status.HTTP_403_FORBIDDEN)
        
        serializer = GovernmentUserCreateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                'message': 'Government user created successfully',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        if request.user.user_type != 'admin':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        user = self.get_object()
        user.is_active_staff = not user.is_active_staff
        user.save()
        
        return Response({
            'message': f"User {'activated' if user.is_active_staff else 'deactivated'} successfully",
            'is_active_staff': user.is_active_staff
        })
    
    @action(detail=True, methods=['post'])
    def reset_password(self, request, pk=None):
        if request.user.user_type != 'admin':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        user = self.get_object()
        new_password = request.data.get('new_password')
        
        if not new_password or len(new_password) < 8:
            return Response({'error': 'Password must be at least 8 characters'}, 
                            status=status.HTTP_400_BAD_REQUEST)
        
        user.set_password(new_password)
        user.save()
        
        return Response({'message': 'Password reset successfully'})
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        if request.user.user_type != 'admin':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        stats = {
            'total_users': User.objects.count(),
            'total_citizens': User.objects.filter(user_type='citizen').count(),
            'total_government': User.objects.filter(user_type='government').count(),
            'total_admins': User.objects.filter(user_type='admin').count(),
            'active_government': User.objects.filter(user_type='government', is_active_staff=True).count(),
            'inactive_government': User.objects.filter(user_type='government', is_active_staff=False).count(),
            'users_this_month': User.objects.filter(
                date_joined__month=timezone.now().month,
                date_joined__year=timezone.now().year
            ).count(),
        }
        return Response(stats)

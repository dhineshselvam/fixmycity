from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, Department, IssueCategory, Report, StatusUpdate, ReportPhoto, ReportContributor



class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'user_type': self.user.user_type,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
        }
        return data



class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'phone_number', 'address']
    
    def create(self, validated_data):
        # Always create as citizen (no user_type from request)
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            phone_number=validated_data.get('phone_number', ''),
            address=validated_data.get('address', ''),
            user_type='citizen'
        )
        return user



# ✅ NEW: Serializer for admin to create government users
class GovernmentUserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 
                  'phone_number', 'department', 'address']
    
    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value
    
    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already exists")
        return value
    
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone_number=validated_data.get('phone_number', ''),
            address=validated_data.get('address', ''),
            department=validated_data.get('department'),
            user_type='government',
            is_active_staff=True,
            created_by=self.context['request'].user
        )
        return user



class UserSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 
                  'user_type', 'phone_number', 'address', 'department', 
                  'department_name', 'is_active_staff', 'created_by', 
                  'created_by_username', 'date_joined', 'last_login']
        read_only_fields = ['id', 'user_type', 'date_joined', 'last_login', 'created_by']



class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'



class IssueCategorySerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    
    class Meta:
        model = IssueCategory
        fields = '__all__'



class ReportPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReportPhoto
        fields = '__all__'



class ReportContributorSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = ReportContributor
        fields = '__all__'



class StatusUpdateSerializer(serializers.ModelSerializer):
    updated_by_name = serializers.CharField(source='updated_by.username', read_only=True)
    
    class Meta:
        model = StatusUpdate
        fields = '__all__'



class ReportSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_color = serializers.CharField(source='category.color_code', read_only=True)
    department_name = serializers.CharField(source='assigned_department.name', read_only=True)
    citizen_name = serializers.CharField(source='citizen.username', read_only=True)
    status_updates = StatusUpdateSerializer(many=True, read_only=True)
    photo = serializers.SerializerMethodField()
    
    class Meta:
        model = Report
        fields = '__all__'
    
    def get_photo(self, obj):
        # ✅ FIXED: Check the direct photo field first (legacy/current implementation)
        if obj.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.photo.url)
            return obj.photo.url
        
        # Also check ReportPhoto objects (for multiple photos feature)
        photos = obj.photos.all()
        if photos:
            request = self.context.get('request')
            photo_url = photos[0].photo.url
            if request:
                return request.build_absolute_uri(photo_url)
            return photo_url
        
        return None



class ReportCreateSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(required=False, allow_null=True)
    assigned_department = serializers.PrimaryKeyRelatedField(read_only=True)
    
    class Meta:
        model = Report
        fields = ['title', 'description', 'category', 'latitude', 'longitude',
                  'address', 'city', 'state', 'postal_code', 'assigned_department', 'photo']

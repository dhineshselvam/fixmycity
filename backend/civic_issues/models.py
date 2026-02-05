from django.db import models
from django.contrib.auth.models import AbstractUser
from math import radians, sin, cos, sqrt, atan2

class User(AbstractUser):
    USER_TYPE_CHOICES = (
        ('citizen', 'Citizen'),
        ('government', 'Government Staff'),
        ('admin', 'Administrator'),  # ✅ NEW: Admin user type
    )
    
    user_type = models.CharField(max_length=20, choices=USER_TYPE_CHOICES, default='citizen')
    phone_number = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    profile_picture = models.ImageField(upload_to='profile_pics/', blank=True, null=True)
    
    # ✅ NEW: Government staff specific fields
    department = models.ForeignKey('Department', on_delete=models.SET_NULL, null=True, blank=True, related_name='staff_members')
    is_active_staff = models.BooleanField(default=True)  # Can deactivate without deleting
    created_by = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='created_users')
    
    def __str__(self):
        return f"{self.username} ({self.user_type})"
    
    class Meta:
        db_table = 'civic_issues_user'


class Department(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=15, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class IssueCategory(models.Model):
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]
    
    name = models.CharField(max_length=100)
    priority_level = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    color_code = models.CharField(max_length=7, default='#FFA500')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Report(models.Model):
    STATUS_CHOICES = [
        ('submitted', 'Submitted'),
        ('acknowledged', 'Acknowledged'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]

    citizen = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports')
    category = models.ForeignKey(IssueCategory, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField()
    latitude = models.DecimalField(max_digits=10, decimal_places=8, null=True, blank=True)
    longitude = models.DecimalField(max_digits=11, decimal_places=8, null=True, blank=True)
    
    # Enhanced address fields
    address = models.TextField(blank=True)
    full_address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    country = models.CharField(max_length=100, blank=True)
    
    # Duplicate detection fields
    user_report_count = models.IntegerField(default=1)
    is_merged = models.BooleanField(default=False)
    parent_report = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='merged_reports')
    
    # Legacy photo field (kept for backward compatibility)
    photo = models.ImageField(upload_to='reports/', blank=True, null=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='submitted')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    assigned_department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True)
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_reports')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} - {self.status}"

    @staticmethod
    def calculate_distance(lat1, lon1, lat2, lon2):
        """
        Calculate distance between two points in meters using Haversine formula
        """
        R = 6371000  # Earth's radius in meters
        
        lat1_rad = radians(float(lat1))
        lat2_rad = radians(float(lat2))
        delta_lat = radians(float(lat2) - float(lat1))
        delta_lon = radians(float(lon2) - float(lon1))
        
        a = sin(delta_lat/2)**2 + cos(lat1_rad) * cos(lat2_rad) * sin(delta_lon/2)**2
        c = 2 * atan2(sqrt(a), sqrt(1-a))
        
        distance = R * c
        return distance

    @classmethod
    def find_duplicate(cls, category, latitude, longitude, radius_meters=100):
        """
        Find duplicate reports within radius
        """
        if not latitude or not longitude:
            return None
        
        # Get all reports in the same category that are not resolved
        nearby_reports = cls.objects.filter(
            category=category,
            latitude__isnull=False,
            longitude__isnull=False
        ).exclude(status='resolved')
        
        for report in nearby_reports:
            distance = cls.calculate_distance(
                latitude, longitude,
                report.latitude, report.longitude
            )
            
            if distance <= radius_meters:
                return report
        
        return None

class ReportPhoto(models.Model):
    """Model to store multiple photos for a report"""
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='photos')
    photo = models.ImageField(upload_to='reports/')
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"Photo for {self.report.title} by {self.uploaded_by.username}"

class ReportContributor(models.Model):
    """Track which users reported the same issue"""
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='contributors')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    contributed_at = models.DateTimeField(auto_now_add=True)
    comment = models.TextField(blank=True)

    class Meta:
        unique_together = ['report', 'user']
        ordering = ['-contributed_at']

    def __str__(self):
        return f"{self.user.username} contributed to {self.report.title}"

class StatusUpdate(models.Model):
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='status_updates')
    updated_by = models.ForeignKey(User, on_delete=models.CASCADE)
    old_status = models.CharField(max_length=20, blank=True)
    new_status = models.CharField(max_length=20)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
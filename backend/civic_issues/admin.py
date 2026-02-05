from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import User, Department, IssueCategory, Report, StatusUpdate

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'user_type', 'first_name', 'last_name']
    list_filter = ['user_type', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name']

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'contact_email', 'contact_phone', 'created_at']
    search_fields = ['name', 'description']

@admin.register(IssueCategory)
class IssueCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'priority_level', 'department', 'color_code']
    list_filter = ['priority_level', 'department']
    search_fields = ['name']

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'citizen', 'category', 'assigned_department', 'status', 'priority', 'created_at']
    list_filter = ['status', 'priority', 'category', 'assigned_department', 'created_at']
    search_fields = ['title', 'description', 'address']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('citizen', 'category', 'title', 'description')
        }),
        ('Location', {
            'fields': ('latitude', 'longitude', 'address', 'photo')
        }),
        ('Assignment', {
            'fields': ('status', 'priority', 'assigned_department', 'assigned_to')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'resolved_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(StatusUpdate)
class StatusUpdateAdmin(admin.ModelAdmin):
    list_display = ['report', 'old_status', 'new_status', 'updated_by', 'created_at']
    list_filter = ['old_status', 'new_status', 'created_at']
    readonly_fields = ['created_at']
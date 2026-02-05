# backend/civic_issues/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register(r'departments', views.DepartmentViewSet)
router.register(r'categories', views.IssueCategoryViewSet)
router.register(r'reports', views.ReportViewSet)
router.register(r'users', views.UserViewSet)
router.register(r'admin/users', views.AdminUserViewSet, basename='admin-users')  # ✅ NEW

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/register/', views.UserRegistrationView.as_view(), name='register'),
    path('auth/profile/', views.UserProfileView.as_view(), name='profile'),
    path('geocode/reverse/', views.reverse_geocode, name='reverse_geocode'),
]

# apps/accounts/urls.py
from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView, MeView, GoogleAuthView,
    LogoutView, UserPreferenceViewSet
)

router = DefaultRouter()
router.register('preferences', UserPreferenceViewSet, basename='preference')

urlpatterns = [
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/',    TokenObtainPairView.as_view()),
    path('auth/refresh/',  TokenRefreshView.as_view()),
    path('auth/logout/',   LogoutView.as_view()),
    path('auth/me/',       MeView.as_view()),
    path('auth/google/',   GoogleAuthView.as_view()),
] + router.urls
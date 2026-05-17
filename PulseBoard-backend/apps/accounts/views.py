# apps/accounts/views.py
import requests as http
from django.conf import settings
from django.contrib.auth.models import User
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from .models import UserProfile, UserPreference
from .serializers import (
    RegisterSerializer, UserSerializer, UserPreferenceSerializer
)


def make_tokens(user):
    """
    Returns { access, refresh } JWT strings for a user.
    Called after register, login (via simplejwt view), and Google OAuth.
    """
    refresh = RefreshToken.for_user(user)
    return {
        'access':  str(refresh.access_token),
        'refresh': str(refresh),
    }


def user_response(user, status_code=200):
    """
    Standard response shape returned after any successful auth action.
    { access, refresh, user: { id, username, email, reputation, ... } }
    """
    tokens = make_tokens(user)
    return Response(
        {**tokens, 'user': UserSerializer(user).data},
        status=status_code
    )


# ── Register ───────────────────────────────────────────────────────
class RegisterView(generics.CreateAPIView):
    """
    POST /api/auth/register/
    Creates user (signal fires → profile auto-created) and
    returns tokens immediately. User is logged in right away.
    """
    serializer_class   = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()                          # signal fires here
        return user_response(user, status.HTTP_201_CREATED)


# ── Current user ───────────────────────────────────────────────────
class MeView(APIView):
    """
    GET  /api/auth/me/  — returns full profile of current user
    PUT  /api/auth/me/  — updates username or email
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        # Only allow safe fields
        allowed = {'first_name', 'last_name', 'email'}
        data    = {k: v for k, v in request.data.items() if k in allowed}
        for field, value in data.items():
            setattr(user, field, value)
        user.save()
        return Response(UserSerializer(user).data)


# ── Google OAuth ───────────────────────────────────────────────────
class GoogleAuthView(APIView):
    """
    POST /api/auth/google/
    Body: { code: <authorization_code> }

    Professional flow:
    1. Frontend redirects user to Google consent page.
    2. Google redirects to frontend /auth/google/callback?code=...
    3. Frontend sends that code here (backend port never exposed to user).
    4. Backend exchanges code → Google access token → user info.
    5. Find/create Django user, return our JWT tokens.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = request.data.get('code', '').strip()
        if not code:
            return Response(
                {'error': 'Authorization code is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ── Step 1: Exchange code for Google tokens ──────────────
        token_resp = http.post(
            'https://oauth2.googleapis.com/token',
            data={
                'code':          code,
                'client_id':     settings.GOOGLE_CLIENT_ID,
                'client_secret': settings.GOOGLE_CLIENT_SECRET,
                'redirect_uri':  settings.GOOGLE_REDIRECT_URI,
                'grant_type':    'authorization_code',
            },
            timeout=10
        )
        if token_resp.status_code != 200:
            return Response(
                {'error': 'Failed to exchange code with Google.',
                 'detail': token_resp.json()},
                status=status.HTTP_400_BAD_REQUEST
            )
        google_access = token_resp.json().get('access_token')

        # ── Step 2: Get user info from Google ────────────────────
        info_resp = http.get(
            'https://www.googleapis.com/oauth2/v2/userinfo',
            headers={'Authorization': f'Bearer {google_access}'},
            timeout=10
        )
        if info_resp.status_code != 200:
            return Response(
                {'error': 'Failed to fetch user info from Google.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        g = info_resp.json()
        email = g.get('email', '').lower()
        if not email:
            return Response(
                {'error': 'Google account has no email.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ── Step 3: Find or create Django user ───────────────────
        # Try email match first (handles re-login via Google)
        user = User.objects.filter(email=email).first()
        created = False
        if not user:
            # Build a clean username from Google name or email prefix
            base_username = (
                g.get('given_name', email.split('@')[0])
                 .replace(' ', '_').lower()[:28]
            )
            username = base_username
            counter  = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}_{counter}"
                counter += 1

            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=g.get('given_name', ''),
                last_name=g.get('family_name', ''),
            )
            # Store Google avatar URL in profile
            avatar = g.get('picture', '')
            if avatar:
                UserProfile.objects.filter(user=user).update(
                    avatar_url=avatar
                )
            created = True
        # Signal already ran on create — profile guaranteed to exist

        # ── Step 4: Return tokens ─────────────────────────────────
        tokens = make_tokens(user)
        return Response({
            **tokens,
            'user':    UserSerializer(user).data,
            'created': created,
        })


# ── Logout ─────────────────────────────────────────────────────────
class LogoutView(APIView):
    """
    POST /api/auth/logout/
    Body: { refresh: <refresh_token> }
    Blacklists the refresh token so it can never be used again.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh', '')
        if not refresh_token:
            return Response(
                {'error': 'Refresh token is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()              # simplejwt blacklist
        except TokenError:
            pass                           # already invalid — that's fine
        return Response({'detail': 'Successfully logged out.'})


# ── User Preferences ───────────────────────────────────────────────
class UserPreferenceViewSet(viewsets.ModelViewSet):
    """GET/POST/DELETE /api/preferences/"""
    serializer_class   = UserPreferenceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserPreference.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
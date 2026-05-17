# apps/accounts/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, UserPreference


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model  = UserProfile
        fields = ['avatar_url', 'points']


class UserSerializer(serializers.ModelSerializer):
    """
    Full user representation — returned after login, register, and /me.
    Includes reputation, profile data, and avatar initials fallback.
    """
    reputation      = serializers.IntegerField(
        source='profile.points', default=0, read_only=True
    )
    profile         = UserProfileSerializer(read_only=True)
    avatar_initials = serializers.SerializerMethodField()

    class Meta:
        model  = User
        fields = [
            'id', 'username', 'email',
            'first_name', 'last_name',
            'reputation', 'profile',
            'avatar_initials', 'date_joined',
        ]
        read_only_fields = fields

    def get_avatar_initials(self, obj):
        if obj.first_name and obj.last_name:
            return f"{obj.first_name[0]}{obj.last_name[0]}".upper()
        return obj.username[:2].upper()


class RegisterSerializer(serializers.ModelSerializer):
    """
    Validates registration input.
    Returns the created user — tokens are added in the view.
    """
    password  = serializers.CharField(
        write_only=True, min_length=6,
        style={'input_type': 'password'}
    )
    password2 = serializers.CharField(
        write_only=True, label='Confirm password',
        style={'input_type': 'password'}
    )

    class Meta:
        model  = User
        fields = ['username', 'email', 'password', 'password2']

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                'This username is already taken.'
            )
        if len(value) < 3:
            raise serializers.ValidationError(
                'Username must be at least 3 characters.'
            )
        return value.strip()

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError(
                {'password2': 'Passwords do not match.'}
            )
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        # create_user hashes the password properly
        # Signal fires here → UserProfile + defaults auto-created
        return User.objects.create_user(**validated_data)


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model  = UserPreference
        fields = ['id', 'category', 'identifier', 'is_active']
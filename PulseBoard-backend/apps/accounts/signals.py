# apps/accounts/signals.py
from django.db.models.signals import post_save
from django.contrib.auth.models import User
from django.dispatch import receiver
from .models import UserProfile, UserPreference


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """
    Fires every time a User is saved.
    On creation: auto-create UserProfile + default preferences.
    This means whether they register via form OR Google OAuth,
    they always get a profile — no manual creation needed anywhere.
    """
    if not created:
        return

    # Create profile
    UserProfile.objects.get_or_create(user=instance)

    # Seed default watchlist preferences
    defaults = [
        ('crypto', 'bitcoin'),
        ('crypto', 'ethereum'),
    ]
    for category, identifier in defaults:
        UserPreference.objects.get_or_create(
            user=instance,
            category=category,
            identifier=identifier,
        )
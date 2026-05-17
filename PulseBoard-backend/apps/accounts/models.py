# PulseBoard-backend/apps/accounts/models.py

from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    avatar_url = models.URLField(max_length=500, blank=True, null=True) # Add this
    points = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.user.username}'s profile"


class UserPreference(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='preferences')
    category = models.CharField(max_length=50) # e.g., 'crypto'
    identifier = models.CharField(max_length=100) # e.g., 'BTC'
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('user', 'category', 'identifier')

    def __str__(self):
        return f"{self.user.username} - {self.category}: {self.identifier}"

# # Signal to automatically create a UserProfile when a User is created
# @receiver(post_save, sender=User)
# def create_user_profile(sender, instance, created, **kwargs):
#     if created:
#         UserProfile.objects.create(user=instance)

# @receiver(post_save, sender=User)
# def save_user_profile(sender, instance, **kwargs):
#     instance.profile.save()
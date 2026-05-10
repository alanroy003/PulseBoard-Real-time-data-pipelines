# apps/whales/admin.py

from django.contrib import admin
from .models import WhaleTransaction

admin.site.register(WhaleTransaction)
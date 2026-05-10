# apps/forum/admin.py

from django.contrib import admin
from .models import Tag, Post, Reply, Vote, UserReputation

admin.site.register(Tag)
admin.site.register(Post)
admin.site.register(Reply)
admin.site.register(Vote)
admin.site.register(UserReputation)
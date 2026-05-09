# apps/news/admin.py

from django.contrib import admin


from .models import NewsSource, NewsArticle
admin.site.register(NewsSource)
admin.site.register(NewsArticle)
# apps/news/serializers.py


from rest_framework import serializers


from .models import NewsSource, NewsArticle

class NewsSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model  = NewsSource
        fields = ['id', 'name', 'url', 'img']

class NewsArticleSerializer(serializers.ModelSerializer):
    source = NewsSourceSerializer(read_only=True)
    class Meta:
        model  = NewsArticle
        fields = ['id', 'source', 'coin_tags', 'title', 'url',
                  'body_preview', 'sentiment', 'sentiment_score',
                  'published_at', 'fetched_at']
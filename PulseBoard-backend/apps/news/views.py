
# apps/news/views.py

from rest_framework import viewsets
from .models import NewsArticle
from .serializers import NewsArticleSerializer

class NewsArticleViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NewsArticleSerializer

    def get_queryset(self):
        qs        = NewsArticle.objects.select_related('source')
        sentiment = self.request.query_params.get('sentiment')
        coin      = self.request.query_params.get('coin')         # e.g. 'BTC'
        if sentiment: qs = qs.filter(sentiment=sentiment)
        if coin:      qs = qs.filter(coin_tags__icontains=coin)
        return qs
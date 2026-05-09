# apps/news/models.py
from django.db import models

class NewsSource(models.Model):
    name      = models.CharField(max_length=128, unique=True)
    url       = models.URLField(blank=True)
    img       = models.URLField(blank=True)   # source logo from CryptoCompare
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name
    
class NewsArticle(models.Model):
    SENTIMENT = [('bullish','Bullish'),('bearish','Bearish'),('neutral','Neutral')]

    source          = models.ForeignKey(NewsSource, on_delete=models.SET_NULL,
                                         null=True, related_name='articles')
    coin_tags       = models.CharField(max_length=256, blank=True)
    # ↑ stores raw CryptoCompare categories string: 'BTC|ETH|Blockchain'
    title           = models.CharField(max_length=512)
    url             = models.URLField(unique=True)       # deduplication key
    body_preview    = models.TextField(blank=True)       # first 300 chars of body
    sentiment       = models.CharField(max_length=16, choices=SENTIMENT, default='neutral')
    sentiment_score = models.SmallIntegerField(default=0)
    # ↑ keyword score: positive keywords add +1, negative add -1 per match
    published_at    = models.DateTimeField()
    fetched_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['-published_at'],              name='idx_news_published'),
            models.Index(fields=['sentiment', '-published_at'], name='idx_news_sentiment'),
            models.Index(fields=['coin_tags', '-published_at'], name='idx_news_coin'),
        ]
        ordering = ['-published_at']

    def __str__(self):
        return f"[{self.sentiment.upper()}] {self.title[:60]}"
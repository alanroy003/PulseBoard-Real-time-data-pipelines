# apps/pipeline/fetchers/news.py
import requests
from django.conf import settings
from apps.news.models import NewsSource, NewsArticle
from datetime import datetime, timezone

# Coins we fetch news for — maps to CryptoCompare category names
COIN_CATEGORIES = ['BTC', 'ETH', 'SOL', 'BNB']

# Keyword-based sentiment scoring
# Score = sum of matches: +1 per bullish word, -1 per bearish word
BULLISH_WORDS = [
    'surge', 'rally', 'bull', 'gain', 'rise', 'soar', 'pump',
    'adoption', 'breakout', 'ath', 'all-time high', 'institutional',
    'approval', 'partnership', 'upgrade', 'launch', 'record',
]
BEARISH_WORDS = [
    'crash', 'drop', 'bear', 'loss', 'fall', 'dump', 'hack',
    'ban', 'regulation', 'sec', 'lawsuit', 'fraud', 'scam',
    'liquidat', 'plunge', 'collapse', 'sell-off', 'fear',
]

def compute_sentiment(text: str):
    """
    Score article title + body preview against keyword lists.
    Returns (sentiment_label, sentiment_score).
    """
    lower = text.lower()
    score = sum(1 for w in BULLISH_WORDS if w in lower)
    score -= sum(1 for w in BEARISH_WORDS if w in lower)
    if score >= 2:   return 'bullish', score
    if score <= -2:  return 'bearish', score
    return 'neutral', score


def fetch_news():
    saved = 0
    seen_urls = set()   # deduplicate within a single run across coin categories

    for category in COIN_CATEGORIES:
        resp = requests.get(
            f"{settings.CRYPTOCOMPARE_BASE_URL}/data/v2/news/",
            params={
                'lang':       'EN',
                'categories': category,
                'api_key':    settings.CRYPTOCOMPARE_API_KEY,
            },
            timeout=10
        )
        resp.raise_for_status()

        for item in resp.json().get('Data', []):
            url = item.get('url', '')
            if not url or url in seen_urls:
                continue
            seen_urls.add(url)

            src_info = item.get('source_info', {})
            source, _ = NewsSource.objects.get_or_create(
                name=item.get('source', 'Unknown'),
                defaults={
                    'url': src_info.get('url', ''),
                    'img': src_info.get('img', ''),
                }
            )

            text_for_scoring = item.get('title', '') + ' ' + item.get('body', '')[:300]
            sentiment_label, sentiment_score = compute_sentiment(text_for_scoring)

            pub_ts = item.get('published_on', 0)
            published_at = datetime.fromtimestamp(pub_ts, tz=timezone.utc)

            _, created = NewsArticle.objects.get_or_create(
                url=url,
                defaults={
                    'source':          source,
                    'coin_tags':       item.get('categories', ''),
                    'title':           item.get('title', ''),
                    'body_preview':    item.get('body', '')[:300],
                    'sentiment':       sentiment_label,
                    'sentiment_score': sentiment_score,
                    'published_at':    published_at,
                }
            )
            if created:
                saved += 1

    return saved




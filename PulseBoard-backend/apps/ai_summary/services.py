# apps/ai_summary/services.py
import anthropic
from django.conf import settings
from django.utils import timezone
from datetime import date, timedelta

client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)


def _collect_price_context() -> dict:
    """Grabs yesterday's DailySummary for all tracked coins."""
    from apps.analytics.models import DailySummary
    yesterday = date.today() - timedelta(days=1)
    summaries = DailySummary.objects.filter(
        category='crypto', date=yesterday
    ).order_by('-avg_value')
    return {
        s.identifier: {
            'high': float(s.high),
            'low':  float(s.low),
            'avg':  float(s.avg_value),
            'data_points': s.data_points,
        }
        for s in summaries
    }


def _collect_news_context() -> list:
    """Grabs the top 10 news headlines from the last 24 hours."""
    from apps.news.models import NewsArticle
    since = timezone.now() - timedelta(hours=24)
    articles = (NewsArticle.objects
                .filter(published_at__gte=since)
                .order_by('-sentiment_score', '-published_at')[:10])
    return [
        {
            'title':     a.title,
            'sentiment': a.sentiment,
            'source':    a.source.name if a.source else 'Unknown',
            'coins':     a.coin_tags,
        }
        for a in articles
    ]


def _collect_whale_context() -> dict:
    """Summarises whale activity from the last 24 hours."""
    from apps.whales.models import WhaleTransaction
    from django.db.models import Sum, Count
    since = timezone.now() - timedelta(hours=24)
    agg = WhaleTransaction.objects.filter(tx_at__gte=since).aggregate(
        total_usd=Sum('quote_amount'),
        total_txns=Count('id'),
    )
    by_symbol = list(
        WhaleTransaction.objects
        .filter(tx_at__gte=since)
        .values('base_symbol')
        .annotate(total=Sum('quote_amount'), count=Count('id'))
        .order_by('-total')[:5]
    )
    return {
        'total_usd':    float(agg['total_usd'] or 0),
        'total_txns':   agg['total_txns'] or 0,
        'by_symbol':    [
            {'symbol': r['base_symbol'],
             'total_usd': float(r['total']),
             'count': r['count']}
            for r in by_symbol
        ],
    }


def _build_prompt(prices: dict, news: list, whales: dict,
                  target_date: date) -> str:
    """
    Assembles the full prompt sent to Claude.
    Stored in the DB for debugging and prompt engineering iteration.
    """
    price_lines = '\n'.join(
        f"  {coin.upper()}: high=${d['high']:,.2f} low=${d['low']:,.2f} avg=${d['avg']:,.2f}"
        for coin, d in prices.items()
    ) or '  No price data available.'

    news_lines = '\n'.join(
        f"  [{h['sentiment'].upper()}] {h['title']} (via {h['source']})"
        for h in news
    ) or '  No news available.'

    whale_total = f"${whales['total_usd']:,.0f}" if whales['total_usd'] else '$0'
    whale_lines = '\n'.join(
        f"  {r['symbol']}: ${float(r['total_usd']):,.0f} across {r['count']} trades"
        for r in whales.get('by_symbol', [])
    ) or '  No whale activity.'

    return f"""You are a concise cryptocurrency market analyst writing a daily briefing for the PulseBoard dashboard.

Date: {target_date.strftime('%B %d, %Y')}

PRICE DATA (yesterday's summary):
{price_lines}

TOP NEWS HEADLINES (last 24h):
{news_lines}

WHALE TRANSACTIONS (large DEX trades, last 24h):
Total volume: {whale_total} across {whales.get('total_txns', 0)} trades
By asset:
{whale_lines}

Write a concise market briefing (150-200 words) covering:
1. Overall market sentiment (one sentence)
2. Key price movements worth noting
3. What the news headlines suggest about market direction
4. Notable whale activity and what it might signal
5. One sentence outlook

Write in a professional but accessible tone. Use specific numbers. Do not use bullet points — write in flowing paragraphs. Do not start with "Today" or "Yesterday"."""


def generate_daily_summary(target_date: date = None) -> 'MarketSummary':
    """
    Main entry point called by Celery.
    Collects data → builds prompt → calls Claude → saves result.
    """
    from .models import MarketSummary

    if target_date is None:
        target_date = date.today() - timedelta(days=1)

    # Avoid generating duplicate summaries
    existing = MarketSummary.objects.filter(date=target_date).first()
    if existing:
        return existing

    prices = _collect_price_context()
    news   = _collect_news_context()
    whales = _collect_whale_context()
    prompt = _build_prompt(prices, news, whales, target_date)

    # Call Claude API
    message = client.messages.create(
        model='claude-sonnet-4-5',
        max_tokens=400,
        messages=[{'role': 'user', 'content': prompt}]
    )

    summary_text  = message.content[0].text
    input_tokens  = message.usage.input_tokens
    output_tokens = message.usage.output_tokens

    summary = MarketSummary.objects.create(
        date=target_date,
        summary_text=summary_text,
        prompt_used=prompt,
        prices_snapshot=prices,
        news_snapshot=news,
        whales_snapshot=whales,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        model_used=message.model,
    )
    return summary
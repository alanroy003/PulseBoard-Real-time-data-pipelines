# apps/pipeline/tasks.py
from celery import shared_task
from django.utils import timezone
from apps.pipeline.models import FetchLog

@shared_task(name='pipeline.fetch_crypto_prices')
def fetch_crypto_prices():
    from apps.pipeline.fetchers.crypto import fetch_crypto_prices as _fetch
    log = FetchLog.objects.create(source_name='coingecko')
    try:
        log.records_saved = _fetch()
        log.status = 'success'
    except Exception as e:
        log.error_message = str(e)
    finally:
        log.completed_at = timezone.now()
        log.save()
    return log.records_saved



@shared_task(name='pipeline.fetch_news')
def fetch_news():
    from apps.pipeline.fetchers.news import fetch_news as _fetch
    log = FetchLog.objects.create(source_name='cryptocompare-news')
    try:
        log.records_saved = _fetch()
        log.status = 'success'
    except Exception as e:
        log.error_message = str(e)
    finally:
        log.completed_at = timezone.now()
        log.save()
    return log.records_saved


@shared_task(name='pipeline.fetch_whale_transactions')
def fetch_whale_transactions_task():
    from apps.pipeline.fetchers.whales import fetch_whale_transactions as _fetch
    from apps.pipeline.models import FetchLog
    from django.utils import timezone
    
    log = FetchLog.objects.create(source_name='cmc-dex')
    try:
        # Fetch for all managed coins/networks
        log.records_saved = _fetch()
        log.status = 'success'
    except Exception as e:
        log.error_message = str(e)
        log.status = 'error'
    finally:
        log.completed_at = timezone.now()
        log.save()
    return log.records_saved

@shared_task(name='pipeline.refresh_portfolio_pnl')
def refresh_portfolio_pnl():
    """
    Triggered after every crypto price fetch.
    Keeps every user's P&L current without manual requests.
    """
    from apps.portfolio.services import refresh_all_portfolios
    count = refresh_all_portfolios()
    return count

@shared_task(name='pipeline.fetch_crypto_prices')
def fetch_crypto_prices():
    from apps.pipeline.fetchers.crypto import fetch_crypto_prices as _fetch
    log = FetchLog.objects.create(source_name='coingecko')
    try:
        log.records_saved = _fetch()
        log.status = 'success'
    except Exception as e:
        log.error_message = str(e)
    finally:
        log.completed_at = timezone.now()
        log.save()

    # After prices are updated, refresh all portfolio P&L
    refresh_portfolio_pnl.delay()  
    check_price_alerts.delay()  

    return log.records_saved

@shared_task(name='pipeline.check_price_alerts')
def check_price_alerts():
    """Runs after every price fetch to check user-defined thresholds."""
    from apps.alerts.services import check_all_active_alerts
    return check_all_active_alerts()


@shared_task(name='pipeline.generate_ai_market_summary')
def generate_ai_market_summary():
    """
    Runs nightly at 00:30 — after daily summaries are generated at 00:05.
    Collects all day's data and generates a Claude briefing.
    """
    from apps.ai_summary.services import generate_daily_summary
    summary = generate_daily_summary()
    return f"Summary generated for {summary.date}: {len(summary.summary_text)} chars"

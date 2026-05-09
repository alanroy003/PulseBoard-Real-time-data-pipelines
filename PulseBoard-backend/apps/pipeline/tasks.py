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
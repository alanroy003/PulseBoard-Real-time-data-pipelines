# apps/alerts/services.py
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from .models import PriceAlert, AlertNotificationLog


def check_alerts_for_coin(coin, current_price) -> int:
    """
    Checks all active alerts for a given coin against the current price.
    Triggers and sends notification for any that cross their threshold.
    Returns number of alerts triggered.
    """
    triggered = 0
    active_alerts = PriceAlert.objects.filter(
        coin=coin, status='active'
    ).select_related('user', 'coin')

    for alert in active_alerts:
        price_f     = float(current_price)
        threshold_f = float(alert.threshold)
        fired = (
            (alert.direction == 'above' and price_f >= threshold_f) or
            (alert.direction == 'below' and price_f <= threshold_f)
        )
        if not fired:
            continue

        # Mark as triggered
        alert.status             = 'triggered'
        alert.triggered_at       = timezone.now()
        alert.triggered_at_price = current_price
        alert.save(update_fields=[
            'status', 'triggered_at', 'triggered_at_price'
        ])

        # Send notification
        _send_alert_email(alert, price_f)
        triggered += 1

        # If repeat=True, create a new active alert with same settings
        if alert.repeat:
            PriceAlert.objects.create(
                user=alert.user, coin=alert.coin,
                direction=alert.direction,
                threshold=alert.threshold,
                repeat=True,
            )
    return triggered


def _send_alert_email(alert, current_price: float):
    """Sends email notification. Logs success or failure."""
    direction_word = 'above' if alert.direction == 'above' else 'below'
    subject = (f"PulseBoard Alert: {alert.coin.symbol} is "
               f"{direction_word} ${alert.threshold:,.2f}")
    body = (
        f"Hi {alert.user.username},\n\n"
        f"Your price alert for {alert.coin.name} ({alert.coin.symbol}) "
        f"has been triggered.\n\n"
        f"Alert:         {alert.coin.symbol} goes {direction_word} "
        f"${float(alert.threshold):,.2f}\n"
        f"Current price: ${current_price:,.2f}\n"
        f"Triggered at:  {alert.triggered_at.strftime('%Y-%m-%d %H:%M UTC')}\n\n"
        f"Log in to PulseBoard to view your portfolio.\n\n"
        f"— The PulseBoard Team"
    )
    success = True
    error   = ''
    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[alert.user.email],
            fail_silently=False,
        )
    except Exception as e:
        success = False
        error   = str(e)

    AlertNotificationLog.objects.create(
        alert=alert, channel='email',
        success=success, error_msg=error
    )


def check_all_active_alerts() -> int:
    """
    Entry point for Celery task.
    Gets the latest price for every coin that has active alerts,
    then runs threshold checks.
    """
    from apps.market_data.models import CryptoPrice
    from apps.market_data.models import CoinMetadata

    total = 0
    # Only query coins that actually have active alerts — saves DB calls
    coins_with_alerts = CoinMetadata.objects.filter(
        alerts__status='active'
    ).distinct()

    for coin in coins_with_alerts:
        latest = (CryptoPrice.objects
                  .filter(coin=coin)
                  .order_by('-fetched_at')
                  .first())
        if latest:
            total += check_alerts_for_coin(coin, latest.price_usd)
    return total
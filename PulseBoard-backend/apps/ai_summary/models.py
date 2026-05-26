# apps/ai_summary/models.py
from django.db import models


class MarketSummary(models.Model):
    """
    One row per day.
    Generated nightly by Celery Beat using Claude API.
    """
    date          = models.DateField(unique=True)
    summary_text  = models.TextField()           # Claude's briefing
    prompt_used   = models.TextField(blank=True) # stored for debugging
    # Snapshot of the data context fed to Claude
    prices_snapshot  = models.JSONField(default=dict)
    news_snapshot    = models.JSONField(default=list)
    whales_snapshot  = models.JSONField(default=dict)
    # Token usage for cost tracking
    input_tokens  = models.PositiveIntegerField(default=0)
    output_tokens = models.PositiveIntegerField(default=0)
    model_used    = models.CharField(max_length=64,
                                      default='claude-sonnet-4-5')
    generated_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']
        verbose_name = 'Market Summary'
        verbose_name_plural = 'Market Summaries'

    def __str__(self):
        return f"Market Summary — {self.date}"
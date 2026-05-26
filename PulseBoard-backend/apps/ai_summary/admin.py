# apps/ai_summary/admin.py
from django.contrib import admin
from .models import MarketSummary

@admin.register(MarketSummary)
class MarketSummaryAdmin(admin.ModelAdmin):
    list_display = ['date', 'model_used', 'input_tokens',
                    'output_tokens', 'generated_at']
    readonly_fields = ['summary_text', 'prompt_used',
                       'prices_snapshot', 'news_snapshot', 'whales_snapshot']
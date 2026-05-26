# apps/ai_summary/serializers.py
from rest_framework import serializers
from .models import MarketSummary


class MarketSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model  = MarketSummary
        fields = ['id', 'date', 'summary_text', 'model_used',
                  'input_tokens', 'output_tokens',
                  'prices_snapshot', 'news_snapshot', 'whales_snapshot',
                  'generated_at']
        # Never expose the raw prompt via API
        read_only_fields = fields


class MarketSummaryListSerializer(serializers.ModelSerializer):
    """Lighter version for list view — no snapshot data."""
    class Meta:
        model  = MarketSummary
        fields = ['id', 'date', 'summary_text', 'model_used', 'generated_at']
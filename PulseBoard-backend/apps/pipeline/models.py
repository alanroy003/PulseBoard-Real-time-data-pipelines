# apps/pipeline/models.py
from django.db import models

class FetchLog(models.Model):
    STATUS = [('success', 'Success'), ('error', 'Error')]
    source_name   = models.CharField(max_length=64)
    started_at    = models.DateTimeField(auto_now_add=True)
    completed_at  = models.DateTimeField(null=True, blank=True)
    records_saved = models.PositiveIntegerField(default=0)
    status        = models.CharField(max_length=16, choices=STATUS, default='error')
    error_message = models.TextField(blank=True)

    class Meta:
        ordering = ['-started_at']
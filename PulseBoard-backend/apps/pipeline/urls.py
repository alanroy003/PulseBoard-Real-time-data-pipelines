# PulseBoard-backend/pipeline/urls.py
from django.urls import path
from .views import PipelineLogListView  # Ensure this matches your view name

urlpatterns = [
    path('logs/', PipelineLogListView.as_view(), name='pipeline-logs'),
]
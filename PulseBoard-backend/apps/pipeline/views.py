# apps/pipeline/views.py
from rest_framework import generics
from .models import FetchLog
from .serializers import FetchLogSerializer # Ensure this matches

class PipelineLogListView(generics.ListAPIView):
    queryset = FetchLog.objects.all()
    serializer_class = FetchLogSerializer
    permission_classes = []
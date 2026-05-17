# PulseBoard-backend/pipeline/serializers.py
from rest_framework import serializers
from .models import FetchLog  


class FetchLogSerializer(serializers.ModelSerializer): 
    class Meta:
        model = FetchLog
        fields = '__all__'
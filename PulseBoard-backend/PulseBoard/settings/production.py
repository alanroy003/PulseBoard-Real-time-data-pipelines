# PulseBoard/settings/production.py
from .base import *
import dj_database_url
from decouple import config

DEBUG = False
ALLOWED_HOSTS = ['*']
DATABASES = {
    'default': dj_database_url.parse(config('DATABASE_URL'))
}
STATICFILES_STORAGE = (
    'whitenoise.storage.CompressedManifestStaticFilesStorage'
)
CORS_ALLOWED_ORIGINS = config(
    'CORS_ALLOWED_ORIGINS', default=''
).split(',')
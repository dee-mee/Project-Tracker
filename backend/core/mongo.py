from pymongo import MongoClient
from django.conf import settings
import threading

_client = None
_lock = threading.Lock()

def get_client():
    global _client
    if _client is None:
        with _lock:
            if _client is None:
                _client = MongoClient(settings.MONGO_URI)
    return _client

def get_db():
    return get_client()[settings.MONGO_DB]

def get_col(name):
    return get_db()[name]

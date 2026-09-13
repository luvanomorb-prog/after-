# src/core/cache.py
from typing import Any, Dict, Optional
from datetime import datetime, timedelta
import threading
import logging

logger = logging.getLogger(__name__)


class SessionCache:
    """Thread-safe session cache with TTL and size limits."""
    
    def __init__(self, ttl_seconds: int = 3600, max_size: int = 1000):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._ttl = timedelta(seconds=ttl_seconds)
        self._max_size = max_size
        self._lock = threading.RLock()
        self._cleanup_thread = threading.Thread(target=self._cleanup_loop, daemon=True)
        self._cleanup_thread.start()
    
    def get(self, key: str) -> Optional[Dict[str, Any]]:
        """Get value from cache if not expired."""
        with self._lock:
            item = self._cache.get(key)
            if not item:
                return None
            
            if datetime.utcnow() - item.get("created_at", datetime.min) > self._ttl:
                self.delete(key)
                return None
            
            item["last_access"] = datetime.utcnow()
            return item.get("data")
    
    def set(self, key: str, data: Dict[str, Any]) -> None:
        """Set value in cache with TTL."""
        with self._lock:
            # Check size limit
            if len(self._cache) >= self._max_size:
                self._evict_oldest()
            
            self._cache[key] = {
                "data": data,
                "created_at": datetime.utcnow(),
                "last_access": datetime.utcnow()
            }
    
    def delete(self, key: str) -> None:
        """Delete key from cache."""
        with self._lock:
            if key in self._cache:
                del self._cache[key]
                logger.debug(f"Deleted cache key: {key}")
    
    def clear(self) -> None:
        """Clear all cache."""
        with self._lock:
            self._cache.clear()
            logger.info("Cache cleared")
    
    def _evict_oldest(self) -> None:
        """Evict oldest items when cache is full."""
        if not self._cache:
            return
        
        oldest_key = min(self._cache.keys(), 
                        key=lambda k: self._cache[k].get("created_at", datetime.min))
        self.delete(oldest_key)
        logger.debug(f"Evicted oldest cache item: {oldest_key}")
    
    def _cleanup_loop(self) -> None:
        """Background cleanup thread."""
        import time
        while True:
            time.sleep(60)  # Run every minute
            self._cleanup_expired()
    
    def _cleanup_expired(self) -> None:
        """Remove expired items."""
        with self._lock:
            now = datetime.utcnow()
            expired_keys = [
                key for key, item in self._cache.items()
                if now - item.get("created_at", now) > self._ttl
            ]
            
            for key in expired_keys:
                self.delete(key)
            
            if expired_keys:
                logger.debug(f"Cleaned up {len(expired_keys)} expired cache items")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics."""
        with self._lock:
            return {
                "size": len(self._cache),
                "max_size": self._max_size,
                "ttl_seconds": self._ttl.total_seconds()
            }
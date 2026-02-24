package com.scalex.ratelimiter.algorithm;

public interface RateLimitingAlgorithm {
    boolean isAllowed(String key);
    void recordRequest(String key);
    long getRemainingRequests(String key);
    int getResetTimeSeconds(String key);
}

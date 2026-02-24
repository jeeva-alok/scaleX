package com.scalex.ratelimiter.algorithm;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import java.util.concurrent.TimeUnit;

@Component
public class SlidingWindowAlgorithm implements RateLimitingAlgorithm {
    private final StringRedisTemplate redisTemplate;
    private static final long WINDOW_SIZE = 60; // 1 minute
    private static final long MAX_REQUESTS = 100;

    public SlidingWindowAlgorithm(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public boolean isAllowed(String key) {
        String windowKey = "window:" + key;
        long now = System.currentTimeMillis();
        long windowStart = now - (WINDOW_SIZE * 1000);

        redisTemplate.opsForZSet().removeRangeByScore(windowKey, 0, windowStart);

        Long requestCount = redisTemplate.opsForZSet().size(windowKey);
        if (requestCount == null) requestCount = 0L;

        if (requestCount < MAX_REQUESTS) {
            redisTemplate.opsForZSet().add(windowKey, String.valueOf(now), now);
            redisTemplate.expire(windowKey, WINDOW_SIZE, TimeUnit.SECONDS);
            return true;
        }

        return false;
    }

    @Override
    public void recordRequest(String key) {
        String requestCountKey = "rate:" + key + ":requests";
        redisTemplate.opsForValue().increment(requestCountKey);
        redisTemplate.expire(requestCountKey, 1, TimeUnit.MINUTES);
    }

    @Override
    public long getRemainingRequests(String key) {
        String windowKey = "window:" + key;
        Long requestCount = redisTemplate.opsForZSet().size(windowKey);
        return Math.max(0, MAX_REQUESTS - (requestCount != null ? requestCount : 0));
    }

    @Override
    public int getResetTimeSeconds(String key) {
        String windowKey = "window:" + key;
        Long expireTime = redisTemplate.getExpire(windowKey, TimeUnit.SECONDS);
        return expireTime != null ? expireTime.intValue() : 60;
    }
}

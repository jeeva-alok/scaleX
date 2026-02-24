package com.scalex.ratelimiter.algorithm;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import java.util.concurrent.TimeUnit;

@Component
public class TokenBucketAlgorithm implements RateLimitingAlgorithm {
    private final StringRedisTemplate redisTemplate;
    private static final long REFILL_RATE = 100; // tokens per minute
    private static final long BUCKET_SIZE = 100;

    public TokenBucketAlgorithm(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public boolean isAllowed(String key) {
        String tokenKey = "rate:" + key + ":tokens";
        String timestampKey = "rate:" + key + ":timestamp";

        Long lastRefill = getTimestamp(timestampKey);
        long now = System.currentTimeMillis();
        long timePassed = now - lastRefill;

        Long tokens = getTokens(tokenKey);
        long tokensToAdd = (timePassed * REFILL_RATE) / (60 * 1000);

        if (tokensToAdd > 0) {
            tokens = Math.min(tokens + tokensToAdd, BUCKET_SIZE);
            redisTemplate.opsForValue().set(tokenKey, String.valueOf(tokens), 1, TimeUnit.DAYS);
            redisTemplate.opsForValue().set(timestampKey, String.valueOf(now), 1, TimeUnit.DAYS);
        }

        if (tokens > 0) {
            redisTemplate.opsForValue().set(tokenKey, String.valueOf(tokens - 1), 1, TimeUnit.DAYS);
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
        String tokenKey = "rate:" + key + ":tokens";
        return getTokens(tokenKey);
    }

    @Override
    public int getResetTimeSeconds(String key) {
        String timestampKey = "rate:" + key + ":timestamp";
        Long expireTime = redisTemplate.getExpire(timestampKey, TimeUnit.SECONDS);
        return expireTime != null ? expireTime.intValue() : 60;
    }

    private Long getTokens(String tokenKey) {
        String value = redisTemplate.opsForValue().get(tokenKey);
        return value != null ? Long.parseLong(value) : BUCKET_SIZE;
    }

    private Long getTimestamp(String timestampKey) {
        String value = redisTemplate.opsForValue().get(timestampKey);
        return value != null ? Long.parseLong(value) : System.currentTimeMillis();
    }
}

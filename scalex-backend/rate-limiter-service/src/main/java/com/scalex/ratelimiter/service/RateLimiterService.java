package com.scalex.ratelimiter.service;

import com.scalex.ratelimiter.algorithm.RateLimitingAlgorithm;
import com.scalex.ratelimiter.algorithm.TokenBucketAlgorithm;
import com.scalex.ratelimiter.algorithm.SlidingWindowAlgorithm;
import com.scalex.ratelimiter.entity.RateLimitConfig;
import com.scalex.ratelimiter.repository.RateLimitConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RateLimiterService {
    private final RateLimitConfigRepository configRepository;
    private final TokenBucketAlgorithm tokenBucketAlgorithm;
    private final SlidingWindowAlgorithm slidingWindowAlgorithm;
    private final KafkaTemplate<String, String> kafkaTemplate;

    public boolean checkRateLimit(Long userId, String apiKey) {
        RateLimitConfig config = configRepository.findByUserId(userId)
                .orElseGet(() -> createDefaultConfig(userId));

        if (!config.getActive()) {
            return true;
        }

        String limitKey = userId + ":" + apiKey;
        RateLimitingAlgorithm algorithm = getAlgorithm(config.getAlgorithm());

        if (!algorithm.isAllowed(limitKey)) {
            kafkaTemplate.send("rate-limit-exceeded", createRateLimitEvent(userId, apiKey));
            return false;
        }

        algorithm.recordRequest(limitKey);
        return true;
    }

    public RateLimitConfig getOrCreateConfig(Long userId) {
        return configRepository.findByUserId(userId)
                .orElseGet(() -> createDefaultConfig(userId));
    }

    private RateLimitConfig createDefaultConfig(Long userId) {
        return createNewConfig(userId);
    }

    public RateLimitConfig updateConfig(Long userId, String tier, String algorithm) {
        RateLimitConfig config = configRepository.findByUserId(userId)
                .orElseGet(() -> createNewConfig(userId));

        config.setTier(tier);
        config.setAlgorithm(algorithm);

        if ("premium".equals(tier)) {
            config.setRequestsPerMinute(1000L);
            config.setRequestsPerHour(50000L);
            config.setRequestsPerDay(500000L);
        } else {
            config.setRequestsPerMinute(100L);
            config.setRequestsPerHour(5000L);
            config.setRequestsPerDay(50000L);
        }

        return configRepository.save(config);
    }

    /**
     * Creates a new RateLimitConfig with default FREE tier values for a given user.
     * This method is used when no existing configuration is found in the database.
     *
     * @param userId the user ID for which to create the default configuration
     * @return a new RateLimitConfig with default values, saved to the database
     */
    private RateLimitConfig createNewConfig(Long userId) {
        RateLimitConfig config = RateLimitConfig.builder()
                .userId(userId)
                .tier("FREE")
                .algorithm("TOKEN_BUCKET")
                .requestsPerMinute(60L)
                .requestsPerHour(1000L)
                .requestsPerDay(10000L)
                .active(true)
                .build();

        return configRepository.save(config);
    }

    private RateLimitingAlgorithm getAlgorithm(String algorithmName) {
        if ("sliding-window".equals(algorithmName)) {
            return slidingWindowAlgorithm;
        }
        return tokenBucketAlgorithm;
    }

    private String createRateLimitEvent(Long userId, String apiKey) {
        return String.format("{\"userId\": %d, \"apiKey\": \"%s\", \"timestamp\": %d}",
                userId, apiKey, System.currentTimeMillis());
    }
}

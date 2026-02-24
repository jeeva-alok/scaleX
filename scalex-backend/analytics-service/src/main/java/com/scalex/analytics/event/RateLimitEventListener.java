package com.scalex.analytics.event;

import com.scalex.analytics.entity.ApiLog;
import com.scalex.analytics.entity.RejectedRequest;
import com.scalex.analytics.repository.ApiLogRepository;
import com.scalex.analytics.repository.RejectedRequestRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class RateLimitEventListener {
    private final RejectedRequestRepository rejectedRequestRepository;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "rate-limit-exceeded", groupId = "analytics-group")
    public void handleRateLimitExceeded(String message) {
        try {
            Map<String, Object> event = objectMapper.readValue(message, Map.class);

            RejectedRequest rejectedRequest = RejectedRequest.builder()
                    .userId(((Number) event.get("userId")).longValue())
                    .apiKey(event.get("apiKey").toString())
                    .endpoint("")
                    .reason("Rate limit exceeded")
                    .timestamp(LocalDateTime.now())
                    .build();

            rejectedRequestRepository.save(rejectedRequest);
            log.info("Recorded rate limit exceeded for user: {}", event.get("userId"));
        } catch (Exception e) {
            log.error("Error processing rate limit event", e);
        }
    }
}

package com.scalex.notification.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;

@Service
@Slf4j
public class NotificationService {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "rate-limit-exceeded", groupId = "notification-group")
    public void handleRateLimitExceeded(String message) {
        try {
            Map<String, Object> event = objectMapper.readValue(message, Map.class);
            Long userId = ((Number) event.get("userId")).longValue();
            String apiKey = event.get("apiKey").toString();

            sendAbuseNotification(userId, apiKey);
        } catch (Exception e) {
            log.error("Error processing notification event", e);
        }
    }

    private void sendAbuseNotification(Long userId, String apiKey) {
        String subject = "Rate Limit Alert";
        String message = String.format("Your API key %s has exceeded rate limits. Account security review recommended.", apiKey);

        log.warn("[NOTIFICATION] User {}: {}", userId, message);
        log.info("[EMAIL] To: user{}@scalex.com | Subject: {} | Body: {}", userId, subject, message);

        recordNotification(userId, subject, message);
    }

    private void recordNotification(Long userId, String subject, String message) {
        log.debug("Recording notification for user {}: {} - {}", userId, subject, message);
    }
}

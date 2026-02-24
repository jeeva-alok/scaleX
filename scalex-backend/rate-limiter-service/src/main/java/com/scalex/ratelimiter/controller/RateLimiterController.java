package com.scalex.ratelimiter.controller;

import com.scalex.ratelimiter.dto.RateLimitResponse;
import com.scalex.ratelimiter.service.RateLimiterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/rate-limit")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class RateLimiterController {
    private final RateLimiterService rateLimiterService;

    @PostMapping("/check")
    public ResponseEntity<?> checkRateLimit(@RequestBody Map<String, String> request) {
        Long userId = Long.parseLong(request.get("userId"));
        String apiKey = request.get("apiKey");

        boolean allowed = rateLimiterService.checkRateLimit(userId, apiKey);

        RateLimitResponse response = RateLimitResponse.builder()
                .allowed(allowed)
                .message(allowed ? "Request allowed" : "Rate limit exceeded")
                .build();

        if (allowed) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(response);
        }
    }

    @PostMapping("/config/update")
    public ResponseEntity<Map<String, Object>> updateConfig(@RequestBody Map<String, String> request) {
        Long userId = Long.parseLong(request.get("userId"));
        String tier = request.get("tier");
        String algorithm = request.get("algorithm");

        var config = rateLimiterService.updateConfig(userId, tier, algorithm);

        return ResponseEntity.ok(Map.of(
                "userI", userId,
                "tier", config.getTier(),
                "algorithm", config.getAlgorithm(),
                "requestsPerMinute", config.getRequestsPerMinute()
        ));
    }
}

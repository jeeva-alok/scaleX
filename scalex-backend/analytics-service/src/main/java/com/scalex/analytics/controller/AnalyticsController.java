package com.scalex.analytics.controller;

import com.scalex.analytics.entity.ApiLog;
import com.scalex.analytics.entity.RejectedRequest;
import com.scalex.analytics.repository.ApiLogRepository;
import com.scalex.analytics.repository.RejectedRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AnalyticsController {
    private final ApiLogRepository apiLogRepository;
    private final RejectedRequestRepository rejectedRequestRepository;

    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<Map<String, Object>> getDashboard(@PathVariable Long userId) {
        LocalDateTime last24h = LocalDateTime.now().minusHours(24);

        List<ApiLog> logs = apiLogRepository.findByUserIdAfter(userId, last24h);
        List<RejectedRequest> rejected = rejectedRequestRepository.findByUserIdAfter(userId, last24h);

        long totalRequests = logs.size();
        long rejectedCount = rejected.size();
        double avgResponseTime = logs.stream()
                .mapToLong(ApiLog::getResponseTimeMs)
                .average()
                .orElse(0);

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("totalRequests", totalRequests);
        dashboard.put("rejectedRequests", rejectedCount);
        dashboard.put("averageResponseTime", avgResponseTime);
        dashboard.put("acceptanceRate", totalRequests > 0 ? 
                ((double)(totalRequests - rejectedCount) / totalRequests * 100) : 0);

        return ResponseEntity.ok(dashboard);
    }

    @GetMapping("/logs/{userId}")
    public ResponseEntity<List<ApiLog>> getApiLogs(@PathVariable Long userId) {
        List<ApiLog> logs = apiLogRepository.findRecentByUserId(userId);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/rejected/{userId}")
    public ResponseEntity<List<RejectedRequest>> getRejectedRequests(@PathVariable Long userId) {
        List<RejectedRequest> rejected = rejectedRequestRepository.findRecentByUserId(userId);
        return ResponseEntity.ok(rejected);
    }

    @PostMapping("/log")
    public ResponseEntity<Void> recordLog(@RequestBody ApiLog log) {
        apiLogRepository.save(log);
        return ResponseEntity.ok().build();
    }
}

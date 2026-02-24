package com.scalex.ratelimiter.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class RateLimitResponse {
    private Boolean allowed;
    private Long remainingRequests;
    private Integer resetTimeSeconds;
    private String message;
}

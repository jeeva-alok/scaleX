package com.scalex.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class ApiKeyResponse {
    private Long id;
    private String name;
    private String keyValue;
    private String description;
    private Boolean active;
    private String createdAt;
    private String expiresAt;
}

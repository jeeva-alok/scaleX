package com.scalex.authservice.service;

import com.scalex.authservice.dto.ApiKeyResponse;
import com.scalex.authservice.entity.ApiKey;
import com.scalex.authservice.entity.User;
import com.scalex.authservice.repository.ApiKeyRepository;
import com.scalex.authservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApiKeyService {
    private final ApiKeyRepository apiKeyRepository;
    private final UserRepository userRepository;

    public ApiKeyResponse generateApiKey(Long userId, String name, String description) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String keyValue = "sk_" + UUID.randomUUID().toString().replace("-", "");

        ApiKey apiKey = ApiKey.builder()
                .keyValue(keyValue)
                .userId(userId)
                .name(name)
                .description(description)
                .active(true)
                .createdAt(LocalDateTime.now())
                .lastUsedAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusYears(1))
                .build();

        apiKey = apiKeyRepository.save(apiKey);
        return mapToResponse(apiKey);
    }

    public void generateDefaultApiKey(Long userId) {
        String keyValue = "sk_" + UUID.randomUUID().toString().replace("-", "");
        ApiKey apiKey = ApiKey.builder()
                .keyValue(keyValue)
                .userId(userId)
                .name("Default API Key")
                .description("Auto-generated default API key")
                .active(true)
                .createdAt(LocalDateTime.now())
                .lastUsedAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusYears(1))
                .build();

        apiKeyRepository.save(apiKey);
    }

    public List<ApiKeyResponse> getUserApiKeys(Long userId) {
        return apiKeyRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ApiKeyResponse getApiKey(Long keyId) {
        ApiKey apiKey = apiKeyRepository.findById(keyId)
                .orElseThrow(() -> new RuntimeException("API Key not found"));
        return mapToResponse(apiKey);
    }

    public void revokeApiKey(Long keyId) {
        ApiKey apiKey = apiKeyRepository.findById(keyId)
                .orElseThrow(() -> new RuntimeException("API Key not found"));
        apiKey.setActive(false);
        apiKeyRepository.save(apiKey);
    }

    public boolean validateApiKey(String keyValue) {
        ApiKey apiKey = apiKeyRepository.findByKeyValue(keyValue)
                .orElseThrow(() -> new RuntimeException("Invalid API Key"));
        return apiKey.getActive() && apiKey.getExpiresAt().isAfter(LocalDateTime.now());
    }

    public Long getUserIdByApiKey(String keyValue) {
        ApiKey apiKey = apiKeyRepository.findByKeyValue(keyValue)
                .orElseThrow(() -> new RuntimeException("Invalid API Key"));
        apiKey.setLastUsedAt(LocalDateTime.now());
        apiKeyRepository.save(apiKey);
        return apiKey.getUserId();
    }

    private ApiKeyResponse mapToResponse(ApiKey apiKey) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        return ApiKeyResponse.builder()
                .id(apiKey.getId())
                .name(apiKey.getName())
                .keyValue(apiKey.getKeyValue())
                .description(apiKey.getDescription())
                .active(apiKey.getActive())
                .createdAt(apiKey.getCreatedAt().format(formatter))
                .expiresAt(apiKey.getExpiresAt().format(formatter))
                .build();
    }
}

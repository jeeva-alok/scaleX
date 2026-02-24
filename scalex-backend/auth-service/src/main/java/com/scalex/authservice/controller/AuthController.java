package com.scalex.authservice.controller;

import com.scalex.authservice.dto.*;
import com.scalex.authservice.security.JwtTokenProvider;
import com.scalex.authservice.service.ApiKeyService;
import com.scalex.authservice.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {
    private final AuthService authService;
    private final ApiKeyService apiKeyService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@RequestBody SignupRequest request) {
        AuthResponse response = authService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@RequestHeader("Authorization") String token) {
        String refreshToken = token.replace("Bearer ", "");
        AuthResponse response = authService.refreshToken(refreshToken);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateToken(@RequestHeader("Authorization") String token) {
        String accessToken = token.replace("Bearer ", "");
        boolean isValid = jwtTokenProvider.validateToken(accessToken);

        Map<String, Object> response = new HashMap<>();
        response.put("valid", isValid);

        if (isValid) {
            Long userId = jwtTokenProvider.getUserIdFromToken(accessToken);
            String email = jwtTokenProvider.getEmailFromToken(accessToken);
            response.put("userId", userId);
            response.put("email", email);
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<UserDto> getUser(@PathVariable Long userId) {
        var user = authService.getUserById(userId);
        UserDto dto = UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .active(user.getActive())
                .build();
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/apikey/generate")
    public ResponseEntity<ApiKeyResponse> generateApiKey(
            @RequestHeader("Authorization") String token,
            @RequestBody Map<String, String> request) {
        String accessToken = token.replace("Bearer ", "");
        Long userId = jwtTokenProvider.getUserIdFromToken(accessToken);
        String name = request.get("name");
        String description = request.getOrDefault("description", "");

        ApiKeyResponse response = apiKeyService.generateApiKey(userId, name, description);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/apikeys")
    public ResponseEntity<List<ApiKeyResponse>> getApiKeys(@RequestHeader("Authorization") String token) {
        String accessToken = token.replace("Bearer ", "");
        Long userId = jwtTokenProvider.getUserIdFromToken(accessToken);

        List<ApiKeyResponse> keys = apiKeyService.getUserApiKeys(userId);
        return ResponseEntity.ok(keys);
    }

    @PutMapping("/apikey/{keyId}/revoke")
    public ResponseEntity<Map<String, String>> revokeApiKey(@PathVariable Long keyId) {
        apiKeyService.revokeApiKey(keyId);
        return ResponseEntity.ok(Map.of("message", "API Key revoked successfully"));
    }

    @PostMapping("/apikey/validate")
    public ResponseEntity<Map<String, Object>> validateApiKey(@RequestBody Map<String, String> request) {
        String keyValue = request.get("api_key");
        try {
            boolean isValid = apiKeyService.validateApiKey(keyValue);
            Long userId = apiKeyService.getUserIdByApiKey(keyValue);

            Map<String, Object> response = new HashMap<>();
            response.put("valid", isValid);
            response.put("userId", userId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("valid", false);
            response.put("error", "Invalid API Key");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }
}

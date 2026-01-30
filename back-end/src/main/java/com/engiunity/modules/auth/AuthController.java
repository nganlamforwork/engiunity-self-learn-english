/**
 * Author: lamlevungan
 * Date: 22/04/2025
 **/
package com.engiunity.modules.auth;

import com.engiunity.modules.auth.dtos.JwtResponse;
import com.engiunity.modules.auth.dtos.LoginRequest;
import com.engiunity.modules.auth.jwt.JwtConfig;
import com.engiunity.modules.auth.jwt.JwtService;
import com.engiunity.common.dto.ApiError;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.mapper.UserMapper;
import com.engiunity.modules.user.repositories.UserRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.engiunity.common.annotations.RequireRole;

/**
 * AuthController manages authentication flows including login, token refresh,
 * and retrieving the current authenticated user's information.
 */
@AllArgsConstructor
@RestController
@RequestMapping("/auth")
@RequireRole
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final JwtConfig jwtConfig;
    private final UserRepository userRepository;
    private final UserMapper userMapper;

    /**
     * Authenticates a user and returns an access token.
     * Also sets a secure HTTP-only cookie containing the refresh token.
     */
    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        var user = userRepository.findByEmail(request.getEmail()).orElseThrow();

        var accessToken = jwtService.generateAccessToken(user);
        var refreshToken = jwtService.generateRefreshToken(user);

        // Security: Set refresh token in HttpOnly cookie to prevent XSS access
        var cookie = new Cookie("refreshToken", refreshToken.toString());
        cookie.setHttpOnly(true);
        cookie.setPath("/auth/refresh");
        cookie.setMaxAge((int) (jwtConfig.getRefreshTokenExpiration() / 1000));
        cookie.setSecure(jwtConfig.isCookieSecure());
        response.addCookie(cookie);

        return ResponseEntity.ok(new JwtResponse(accessToken.toString()));
    }

    /**
     * Issues a new access token using the refresh token stored in the client's
     * cookies.
     */
    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(
            @CookieValue(value = "refreshToken", required = false) String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiError.of("Refresh token is missing or invalid", "REFRESH_TOKEN_INVALID"));
        }
        var jwt = jwtService.parseToken(refreshToken);
        if (jwt == null || jwt.isExpired()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiError.of("Refresh token is expired or invalid", "REFRESH_TOKEN_EXPIRED"));
        }

        var user = userRepository.findById(jwt.getUserId()).orElseThrow();
        var accessToken = jwtService.generateAccessToken(user);

        return ResponseEntity.ok(new JwtResponse(accessToken.toString()));
    }

    /**
     * Returns the profile of the currently logged-in user.
     */
    @GetMapping("/me")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<?> me() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        var userId = (Long) authentication.getPrincipal();

        var user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiError.of("User not found or token invalid", "UNAUTHORIZED"));
        }
        var userDto = userMapper.toDto(user);

        return ResponseEntity.ok(userDto);
    }

    /**
     * Handles authentication failures and returns a standardized error response.
     */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiError> handleBadCredentialsException() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiError.of("Invalid email or password", "INVALID_CREDENTIALS"));
    }
}

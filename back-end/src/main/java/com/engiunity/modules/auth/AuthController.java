package com.engiunity.modules.auth;

import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiError;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.UnauthorizedException;
import com.engiunity.modules.auth.dtos.JwtResponse;
import com.engiunity.modules.auth.dtos.LoginRequest;
import com.engiunity.modules.auth.jwt.JwtConfig;
import com.engiunity.modules.auth.jwt.JwtService;
import com.engiunity.modules.user.UserService;
import com.engiunity.modules.user.entities.AuthProvider;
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
    private final UserService userService;

    /**
     * Authenticates a user and returns an access token.
     * Also sets a secure HTTP-only cookie containing the refresh token.
     */
    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (user.getProvider() == AuthProvider.GOOGLE) {
            throw new BadCredentialsException("This account is linked with Google. Please use Google Login.");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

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
            throw new UnauthorizedException(ErrorCode.REFRESH_TOKEN_INVALID);
        }
        var jwt = jwtService.parseToken(refreshToken);
        if (jwt == null || jwt.isExpired()) {
            throw new UnauthorizedException(ErrorCode.REFRESH_TOKEN_EXPIRED);
        }

        var user = userRepository.findById(jwt.getUserId()).orElseThrow();
        var accessToken = jwtService.generateAccessToken(user);

        return ResponseEntity.ok(new JwtResponse(accessToken.toString()));
    }

    /**
     * Returns the profile of the currently logged-in user.
     */
    @GetMapping("/me")
    @RequireRole({ Role.USER, Role.ADMIN, Role.SUPERADMIN })
    public ResponseEntity<?> me() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        var userId = (Long) authentication.getPrincipal();

        var user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException(ErrorCode.UNAUTHORIZED));

        var userDto = userMapper.toDto(user);

        return ResponseEntity.ok(userDto);
    }

    /**
     * Initiates the password reset process by sending an email with a reset link.
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isBlank()) {
            throw new com.engiunity.exceptions.BusinessException(ErrorCode.INVALID_REQUEST, "Email is required");
        }
        userService.initiateForgotPassword(email);
        return ResponseEntity.ok().build();
    }

    /**
     * Resets the user's password using a valid token.
     */
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody java.util.Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("password");

        if (token == null || token.isBlank() || newPassword == null || newPassword.isBlank()) {
            throw new com.engiunity.exceptions.BusinessException(ErrorCode.INVALID_REQUEST, "Token and password are required");
        }

        userService.completeResetPassword(token, newPassword);
        return ResponseEntity.ok().build();
    }

    /**
     * Handles authentication failures and returns a standardized error response.
     */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiError> handleBadCredentialsException() {
        ApiError body = ApiError.of(ErrorCode.INVALID_CREDENTIALS.getMessage(),
                ErrorCode.INVALID_CREDENTIALS.getCode());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }
}

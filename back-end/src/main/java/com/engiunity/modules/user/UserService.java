package com.engiunity.modules.user;

import com.engiunity.exceptions.*;
import com.engiunity.modules.auth.CustomUserDetails;
import com.engiunity.modules.auth.dtos.ChangePasswordRequest;
import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.ProfileDto;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.dtos.UpdateUserRequest;
import com.engiunity.modules.user.entities.AuthProvider;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.mapper.UserMapper;
import com.engiunity.modules.user.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Objects;

/**
 * UserService handles the business logic for user management.
 * It coordinates data between Repositories and provides a clean API for the
 * Controller.
 */
@RequiredArgsConstructor
@Service
@Transactional
public class UserService implements UserDetailsService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final com.engiunity.common.services.EmailService emailService;

    @Value("${frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        var user = userRepository.findByEmailAndDeletedAtIsNull(email).orElseThrow(
                () -> new UsernameNotFoundException("User not found: " + email));
        return new CustomUserDetails(
                user.getId(),
                user.getEmail(),
                user.getPassword(),
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
    }

    /**
     * Retrieves all users sorted by a specific field.
     */
    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers(String sortField) {
        return userRepository.findAll(Sort.by(sortField))
                .stream()
                .map(userMapper::toDto)
                .toList();
    }

    /**
     * Retrieves a single user by ID.
     */
    @Transactional(readOnly = true)
    public UserDto getUserById(Long id) {
        User user = findUserOrThrow(id);
        return userMapper.toDto(user);
    }

    /**
     * Retrieves only the profile of a user.
     */
    @Transactional(readOnly = true)
    public ProfileDto getProfileByUserId(Long id) {
        User user = findUserOrThrow(id);
        return userMapper.toProfileDto(user);
    }

    /**
     * Logic for registering a new user.
     * Encrypts password and initializes profile.
     */
    public UserDto registerUser(RegisterUserRequest request) {
        if (userRepository.existsByEmailAndDeletedAtIsNull(request.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        User user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Role.USER);
        user.setProvider(AuthProvider.LOCAL);

        userRepository.save(user);
        return userMapper.toDto(user);
    }

    /**
     * Updates an existing user's profile.
     * Includes authorization check (Self).
     */
    public UserDto updateUser(Long id, UpdateUserRequest request, User currentUser) {
        User user = findUserOrThrow(id);

        // Security check: only owner can update their own data here
        if (!Objects.equals(currentUser.getId(), id)) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }

        userMapper.update(request, user);
        userRepository.save(user);
        return userMapper.toDto(user);
    }

    /**
     * Updates user password after verifying the old one.
     */
    public void changePassword(Long id, ChangePasswordRequest request, User currentUser) {
        User user = findUserOrThrow(id);

        if (!Objects.equals(currentUser.getId(), id)) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }

        if (user.getProvider() != AuthProvider.LOCAL) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Password changes are only allowed for local accounts.");
        }

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new UnauthorizedException(ErrorCode.INVALID_CURRENT_PASSWORD);
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    /**
     * Helper method to find user or throw ResourceNotFoundException.
     */
    private User findUserOrThrow(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(ErrorCode.USER_NOT_FOUND));

        if (user.getDeletedAt() != null) {
            throw new ResourceNotFoundException(ErrorCode.USER_NOT_FOUND);
        }

        return user;
    }

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    public void initiateForgotPassword(String email) {
        User user = userRepository.findByEmailAndDeletedAtIsNull(email)
                .orElseThrow(() -> new ResourceNotFoundException(ErrorCode.USER_NOT_FOUND));

        if (user.getProvider() != AuthProvider.LOCAL) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "Please login with your social account.");
        }

        byte[] tokenBytes = new byte[32];
        SECURE_RANDOM.nextBytes(tokenBytes);
        String token = HexFormat.of().formatHex(tokenBytes);

        user.setResetPasswordToken(token);
        user.setResetPasswordExpiresAt(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);

        String resetLink = frontendUrl + "/reset-password?token=" + token;
        emailService.sendResetPasswordEmail(user.getEmail(), resetLink);
    }

    public void completeResetPassword(String token, String newPassword) {
        User user = userRepository.findByResetPasswordToken(token)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN, "Invalid or expired reset token"));

        if (user.getResetPasswordExpiresAt() == null || user.getResetPasswordExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN, "Reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetPasswordToken(null);
        user.setResetPasswordExpiresAt(null);
        userRepository.save(user);
    }
}

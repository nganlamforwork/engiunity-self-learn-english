package com.engiunity.modules.admin;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ForbiddenException;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.admin.dtos.AdminCreateUserRequest;
import com.engiunity.modules.admin.dtos.AdminUpdateUserRequest;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.mapper.UserMapper;
import com.engiunity.modules.user.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

/**
 * AdminService handles administrative operations for users and system
 * management.
 */
@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    /**
     * Lists all users sorted by a specific field.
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
     * Admin/Superadmin logic for creating a new user.
     */
    public UserDto createUser(AdminCreateUserRequest request, User currentUser) {
        if (userRepository.existsByEmailAndDeletedAtIsNull(request.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        // Restriction: Only SUPERADMIN can create ADMIN users
        if (request.getRole() == Role.ADMIN && currentUser.getRole() != Role.SUPERADMIN) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }

        User user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Default to USER if not specified, otherwise use requested role
        user.setRole(request.getRole() != null ? request.getRole() : Role.USER);

        userRepository.save(user);
        return userMapper.toDto(user);
    }

    /**
     * Admin/Superadmin logic for updating a user.
     */
    public UserDto updateUser(Long id, AdminUpdateUserRequest request, User currentUser) {
        User user = findUserOrThrow(id);

        // 1. Update basic info via mapper
        userMapper.update(request, user);

        // 2. Update email if provided and changed
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmailAndDeletedAtIsNull(request.getEmail())) {
                throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS);
            }
            user.setEmail(request.getEmail());
        }

        // 3. Update role if provided and changed
        if (request.getRole() != null && request.getRole() != user.getRole()) {
            // Restriction: Only SUPERADMIN can set role to ADMIN
            if (request.getRole() == Role.ADMIN && currentUser.getRole() != Role.SUPERADMIN) {
                throw new ForbiddenException(ErrorCode.FORBIDDEN);
            }
            user.setRole(request.getRole());
        }

        userRepository.save(user);
        return userMapper.toDto(user);
    }

    /**
     * Admin/Superadmin logic for deleting a user.
     */
    public void deleteUser(Long id, User currentUser) {
        User user = findUserOrThrow(id);

        // Restriction: Only SUPERADMIN can delete ADMIN users
        if (user.getRole() == Role.ADMIN && currentUser.getRole() != Role.SUPERADMIN) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }

        // Prevent deleting high-level accounts? (Optional: e.g. can't delete
        // SUPERADMIN)
        if (user.getRole() == Role.SUPERADMIN && currentUser.getRole() != Role.SUPERADMIN) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }

        if (Objects.equals(currentUser.getId(), id)) {
            throw new BusinessException(ErrorCode.SELF_DELETION_FORBIDDEN);
        }

        user.setDeletedAt(LocalDateTime.now());
        user.setDeletedBy(String.valueOf(currentUser.getId()));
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
}

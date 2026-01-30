package com.engiunity.modules.user;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ForbiddenException;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.exceptions.UnauthorizedException;
import com.engiunity.modules.auth.dtos.ChangePasswordRequest;
import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.ProfileDto;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.UpdateUserRequest;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.mapper.UserMapper;
import com.engiunity.modules.user.repositories.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

/**
 * UserService handles the business logic for user management.
 * It coordinates data between Repositories and provides a clean API for the
 * Controller.
 */
@AllArgsConstructor
@Service
@Transactional
public class UserService implements UserDetailsService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        var user = userRepository.findByEmail(email).orElseThrow(
                () -> new UsernameNotFoundException("User not found: " + email));
        return new org.springframework.security.core.userdetails.User(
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
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email is already registered.", "EMAIL_ALREADY_EXISTS");
        }

        User user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Role.USER);

        userRepository.save(user);
        return userMapper.toDto(user);
    }

    /**
     * Updates an existing user's profile.
     * Includes authorization check (Self or Admin).
     */
    public UserDto updateUser(Long id, UpdateUserRequest request, User currentUser) {
        User user = findUserOrThrow(id);

        // Security check: only owner or admin can update
        if (!Objects.equals(currentUser.getId(), id) && currentUser.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You are not authorized to update this profile", "FORBIDDEN");
        }

        userMapper.update(request, user);
        userRepository.save(user);
        return userMapper.toDto(user);
    }

    /**
     * Soft deletes a user account.
     * Prevents self-deletion.
     */
    public void deleteUser(Long id, User currentUser) {
        findUserOrThrow(id);

        if (Objects.equals(currentUser.getId(), id)) {
            throw new BusinessException("You cannot delete your own account", "SELF_DELETION_FORBIDDEN");
        }

        userRepository.deleteById(id);
    }

    /**
     * Updates user password after verifying the old one.
     */
    public void changePassword(Long id, ChangePasswordRequest request, User currentUser) {
        User user = findUserOrThrow(id);

        if (!Objects.equals(currentUser.getId(), id)) {
            throw new ForbiddenException("You are not authorized to change this password", "FORBIDDEN");
        }

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new UnauthorizedException("Current password is incorrect", "INVALID_CURRENT_PASSWORD");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    /**
     * Helper method to find user or throw ResourceNotFoundException.
     */
    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id, "USER_NOT_FOUND"));
    }
}

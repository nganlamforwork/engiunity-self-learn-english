package com.engiunity.modules.user;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.modules.auth.dtos.ChangePasswordRequest;
import com.engiunity.modules.auth.dtos.RegisterUserRequest;
import com.engiunity.modules.user.dtos.ProfileDto;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.UpdateUserRequest;
import com.engiunity.modules.user.entities.User;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Set;

/**
 * UserController (Reception Layer)
 * Handles incoming HTTP requests, performs basic validation,
 * and delegates processing to the UserService.
 */
@RestController
@AllArgsConstructor
@RequestMapping("users")
public class UserController {
    private final UserService userService;

    /**
     * Lists all users. Sorting parameter is validated here.
     */
    @GetMapping
    @RequireRole({ Role.ADMIN })
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers(
            @RequestParam(required = false, defaultValue = "name", name = "sort") String sort) {

        if (!Set.of("name", "email").contains(sort)) {
            sort = "name";
        }

        List<UserDto> users = userService.getAllUsers(sort);
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    /**
     * Retrieves specific user details.
     */
    @GetMapping("/{id}")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<ApiResponse<UserDto>> getUser(@PathVariable Long id) {
        UserDto userDto = userService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", userDto));
    }

    /**
     * Retrieves only the profile of a user.
     */
    @GetMapping("/{id}/profile")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<ApiResponse<ProfileDto>> getProfile(@PathVariable Long id) {
        ProfileDto profileDto = userService.getProfileByUserId(id);
        return ResponseEntity.ok(ApiResponse.success("Profile retrieved successfully", profileDto));
    }

    /**
     * Orchestrates user registration.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<UserDto>> registerUser(@Valid @RequestBody RegisterUserRequest request,
            UriComponentsBuilder uriBuilder) {

        UserDto userDto = userService.registerUser(request);
        var uri = uriBuilder.path("/users/{id}").buildAndExpand(userDto.getId()).toUri();

        return ResponseEntity.created(uri)
                .body(ApiResponse.success("Registration successful", userDto));
    }

    /**
     * Handles user profile update requests.
     */
    @PutMapping("/{id}")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<ApiResponse<UserDto>> updateUser(@PathVariable(name = "id") Long id,
            @RequestBody UpdateUserRequest request,
            @CurrentUser User currentUser) {

        UserDto userDto = userService.updateUser(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", userDto));
    }

    /**
     * Handles user deletion requests. Only Admins.
     */
    @DeleteMapping("/{id}")
    @RequireRole({ Role.ADMIN })
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable("id") Long id,
            @CurrentUser User currentUser) {

        userService.deleteUser(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully"));
    }

    /**
     * Handles password change requests.
     */
    @PostMapping("/{id}/change-password")
    @RequireRole({ Role.USER, Role.ADMIN })
    public ResponseEntity<ApiResponse<Void>> changePassword(@PathVariable("id") Long id,
            @Valid @RequestBody ChangePasswordRequest request,
            @CurrentUser User currentUser) {

        userService.changePassword(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully"));
    }
}

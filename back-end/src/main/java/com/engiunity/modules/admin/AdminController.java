package com.engiunity.modules.admin;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiResponse;
import com.engiunity.modules.admin.dtos.AdminCreateUserRequest;
import com.engiunity.modules.admin.dtos.AdminUpdateUserRequest;
import com.engiunity.modules.user.dtos.UserDto;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/admin")
@AllArgsConstructor
@RequireRole({ Role.ADMIN, Role.SUPERADMIN })
public class AdminController {
    private final AdminService adminService;

    /**
     * Lists all users for administration purposes.
     */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers(
            @RequestParam(required = false, defaultValue = "name", name = "sort") String sort) {

        if (!Set.of("name", "email", "createdAt").contains(sort)) {
            sort = "name";
        }

        List<UserDto> users = adminService.getAllUsers(sort);
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    /**
     * Retrieves specific user details for admin.
     */
    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserDto>> getUser(@PathVariable Long id) {
        UserDto userDto = adminService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", userDto));
    }

    /**
     * Creates a new user by Admin/Superadmin.
     */
    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserDto>> createUser(@Valid @RequestBody AdminCreateUserRequest request,
            @CurrentUser User currentUser,
            UriComponentsBuilder uriBuilder) {
        UserDto userDto = adminService.createUser(request, currentUser);
        var uri = uriBuilder.path("/admin/users/{id}").buildAndExpand(userDto.getId()).toUri();
        return ResponseEntity.created(uri).body(ApiResponse.success("User created successfully", userDto));
    }

    /**
     * Updates user data including role.
     */
    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserDto>> updateUser(@PathVariable Long id,
            @Valid @RequestBody AdminUpdateUserRequest request,
            @CurrentUser User currentUser) {
        UserDto userDto = adminService.updateUser(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", userDto));
    }

    /**
     * Deletes a user.
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id,
            @CurrentUser User currentUser) {
        adminService.deleteUser(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully"));
    }
}

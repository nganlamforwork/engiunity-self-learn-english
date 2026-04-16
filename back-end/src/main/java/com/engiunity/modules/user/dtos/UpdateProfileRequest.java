package com.engiunity.modules.user.dtos;

import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.util.Map;

@Data
public class UpdateProfileRequest {
    @Size(max = 500, message = "Bio cannot exceed 500 characters")
    private String bio;

    @Size(max = 20, message = "Phone number cannot exceed 20 characters")
    private String phoneNumber;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    private String addresses;

    @Size(max = 1000, message = "Avatar URL cannot exceed 1000 characters")
    private String avatarUrl;

    private Map<String, Object> preferences;
}

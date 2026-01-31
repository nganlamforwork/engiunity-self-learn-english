package com.engiunity.modules.user.entities;

import lombok.Data;
import java.time.LocalDate;
import java.util.Map;

@Data
public class UpdateProfileRequest {
    private String bio;
    private String phoneNumber;
    private LocalDate dateOfBirth;
    private String addresses;
    private String avatarUrl;
    private Map<String, Object> preferences;
}

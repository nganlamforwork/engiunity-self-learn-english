package com.engiunity.modules.user.entities;

import lombok.Data;
import java.time.LocalDate;
import java.util.Map;

@Data
public class UpdateUserRequest {
    private String name;
    private String bio;
    private String phoneNumber;
    private LocalDate dateOfBirth;
    private String addresses;
    private String avatarUrl;
    private Map<String, Object> preferences;
}

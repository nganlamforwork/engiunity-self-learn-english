package com.engiunity.modules.user.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileDto {
    private String bio;
    private String phoneNumber;
    private LocalDate dateOfBirth;
    private String addresses;
    private String avatarUrl;
    private Map<String, Object> preferences;
}

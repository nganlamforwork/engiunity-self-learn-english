/**
 * Author: lamlevungan
 * Date: 21/04/2025
 **/
package com.engiunity.modules.auth.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChangePasswordRequest {
    @NotBlank(message = "Current password is required")
    private String oldPassword;

    @NotBlank(message = "New password is required")
    @Size(min = 6, max = 25, message = "New password must be between 6 and 25 characters")
    private String newPassword;
}

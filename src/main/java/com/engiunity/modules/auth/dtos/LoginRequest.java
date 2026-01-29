/**
 * Author: lamlevungan
 * Date: 22/04/2025
 **/
package com.engiunity.modules.auth.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank(message = "Email is required.")
    @Email
    private String email;
    @NotBlank(message = "Password is required.")
    private String password;
}

/**
 * Author: lamlevungan
 * Date: 20/04/2025
 **/
package com.engiunity.modules.user.entities;

import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private String email;
}

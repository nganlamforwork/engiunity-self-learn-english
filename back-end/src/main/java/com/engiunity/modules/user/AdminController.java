/**
 * Author: lamlevungan
 * Date: 23/04/2025
 **/
package com.engiunity.modules.user;

import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.user.entities.Role;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
@RequireRole({ Role.ADMIN })
public class AdminController {
    @GetMapping("/hello")
    public String hello() {
        return "Hello World";
    }
}

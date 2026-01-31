package com.engiunity.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * AuthConfig hosts beans related to authentication that are needed
 * by multiple modules, helping to avoid circular dependencies.
 */
@Configuration
public class AuthConfig {

    /**
     * Configures BCrypt as the standard password hashing algorithm.
     * Moved here to break the cycle: SecurityConfig -> UserService ->
     * SecurityConfig.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}

/**
 * Author: lamlevungan
 * Date: 22/04/2025
 **/
package com.engiunity.modules.auth.jwt;

import io.jsonwebtoken.security.Keys;
import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import javax.crypto.SecretKey;

@Configuration
@ConfigurationProperties(prefix = "spring.jwt")
@Data
public class JwtConfig {
    private String secret;
    private int accessTokenExpiration;
    private int refreshTokenExpiration;
    /**
     * When false, cookie is sent over HTTP (e.g. local dev). When true, cookie is
     * Secure (HTTPS only).
     */
    private boolean cookieSecure = true;

    public SecretKey getSecretKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }
}

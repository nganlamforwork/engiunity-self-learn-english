package com.engiunity.modules.ai.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

@Service
/**
 * Security service for handling sensitive API keys.
 *
 * Implements AES-256 encryption using the "AES/CBC/PKCS5Padding"
 * transformation.
 *
 * Security details:
 * - Uses a unique 16-byte Initialization Vector (IV) for each encryption
 * operation.
 * - The IV is stored alongside the encrypted key (but is not secret
 * itself).
 * - The master secret key is injected from environment variables
 * (`AI_ENCRYPTION_SECRET`).
 */
public class AIEncryptionService {

    @Value("${AI_KEY_ENCRYPTION_KEY:default_secret_key_must_be_32_bytes!}")
    private String secretKey;

    private static final String ALGORITHM = "AES/CBC/PKCS5Padding";

    public EncryptedData encrypt(String rawData) {
        try {
            byte[] iv = new byte[16];
            new SecureRandom().nextBytes(iv);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);

            SecretKeySpec skeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "AES");

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, skeySpec, ivSpec);

            byte[] encrypted = cipher.doFinal(rawData.getBytes());

            return new EncryptedData(
                    Base64.getEncoder().encodeToString(encrypted),
                    Base64.getEncoder().encodeToString(iv));
        } catch (Exception e) {
            throw new RuntimeException("Error encrypting data", e);
        }
    }

    public String decrypt(String encryptedData, String iv) {
        try {
            IvParameterSpec ivSpec = new IvParameterSpec(Base64.getDecoder().decode(iv));
            SecretKeySpec skeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "AES");

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, skeySpec, ivSpec);

            byte[] original = cipher.doFinal(Base64.getDecoder().decode(encryptedData));

            return new String(original);
        } catch (Exception e) {
            throw new RuntimeException("Error decrypting data", e);
        }
    }

    public static class EncryptedData {
        private final String encryptedString;
        private final String iv;

        public EncryptedData(String encryptedString, String iv) {
            this.encryptedString = encryptedString;
            this.iv = iv;
        }

        public String getEncryptedString() {
            return encryptedString;
        }

        public String getIv() {
            return iv;
        }
    }
}

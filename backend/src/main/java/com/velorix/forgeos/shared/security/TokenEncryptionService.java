package com.velorix.forgeos.shared.security;

import com.velorix.forgeos.config.ForgeOsProperties;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Encrypts provider access tokens at rest using AES-256-GCM.
 */
@Component
public class TokenEncryptionService {

    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private final ForgeOsProperties properties;
    private final ForgeOsSecurityProperties securityProperties;
    private final SecureRandom random = new SecureRandom();

    @Autowired
    public TokenEncryptionService(ForgeOsProperties properties, ForgeOsSecurityProperties securityProperties) {
        this.properties = properties;
        this.securityProperties = securityProperties;
    }

    public TokenEncryptionService(ForgeOsProperties properties) {
        this(properties, new ForgeOsSecurityProperties());
    }

    public TokenEncryptionService() {
        this(new ForgeOsProperties(), new ForgeOsSecurityProperties());
    }

    public String encrypt(String plaintext) {
        if (plaintext == null || plaintext.isBlank()) {
            return null;
        }
        try {
            byte[] iv = new byte[12];
            random.nextBytes(iv);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, aesKey(), new GCMParameterSpec(128, iv));
            byte[] cipherText = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));
            ByteBuffer buffer = ByteBuffer.allocate(iv.length + cipherText.length);
            buffer.put(iv);
            buffer.put(cipherText);
            return Base64.getEncoder().encodeToString(buffer.array());
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Unable to encrypt provider token", exception);
        }
    }

    public String decrypt(String encoded) {
        if (encoded == null || encoded.isBlank()) {
            return null;
        }
        try {
            byte[] data = Base64.getDecoder().decode(encoded);
            ByteBuffer buffer = ByteBuffer.wrap(data);
            byte[] iv = new byte[12];
            buffer.get(iv);
            byte[] cipherText = new byte[buffer.remaining()];
            buffer.get(cipherText);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, aesKey(), new GCMParameterSpec(128, iv));
            return new String(cipher.doFinal(cipherText), StandardCharsets.UTF_8);
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Unable to decrypt provider token", exception);
        }
    }

    private SecretKeySpec aesKey() {
        String configured = properties != null && properties.getEncryption() != null
                ? properties.getEncryption().getProviderTokenKey()
                : null;
        byte[] key;
        if (configured != null && !configured.isBlank()) {
            try {
                key = Base64.getDecoder().decode(configured.trim());
                if (key.length != 32) {
                    key = MessageDigest.getInstance("SHA-256").digest(configured.getBytes(StandardCharsets.UTF_8));
                }
            } catch (Exception ignored) {
                try {
                    key = MessageDigest.getInstance("SHA-256").digest(configured.getBytes(StandardCharsets.UTF_8));
                } catch (Exception e) {
                    throw new IllegalStateException("Unable to initialize token encryption key", e);
                }
            }
        } else {
            // Deterministic 256-bit AES key fallback derived from JWT secret or system fallback
            String secret = (securityProperties != null && securityProperties.getJwt() != null)
                    ? securityProperties.getJwt().getSecret()
                    : null;
            if (secret == null || secret.isBlank()) {
                secret = "forgeos-production-token-encryption-default-key-seed-32bytes!";
            }
            try {
                key = MessageDigest.getInstance("SHA-256").digest(("forgeos:token-enc:" + secret).getBytes(StandardCharsets.UTF_8));
            } catch (Exception e) {
                throw new IllegalStateException("Unable to derive token encryption key", e);
            }
        }
        return new SecretKeySpec(key, "AES");
    }
}

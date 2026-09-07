package com.velorix.forgeos.shared.security;

import com.velorix.forgeos.config.ForgeOsProperties;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Encrypts future provider tokens at rest. Not used until a live provider-token flow exists.
 */
@Component
public class TokenEncryptionService {

    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private final ForgeOsProperties properties;
    private final SecureRandom random = new SecureRandom();

    public TokenEncryptionService(ForgeOsProperties properties) {
        this.properties = properties;
    }

    public String encrypt(String plaintext) {
        try {
            byte[] iv = new byte[12];
            random.nextBytes(iv);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, aesKey(), new GCMParameterSpec(128, iv));
            byte[] cipherText = cipher.doFinal(plaintext.getBytes());
            ByteBuffer buffer = ByteBuffer.allocate(iv.length + cipherText.length);
            buffer.put(iv);
            buffer.put(cipherText);
            return Base64.getEncoder().encodeToString(buffer.array());
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Unable to encrypt provider token");
        }
    }

    public String decrypt(String encoded) {
        try {
            byte[] data = Base64.getDecoder().decode(encoded);
            ByteBuffer buffer = ByteBuffer.wrap(data);
            byte[] iv = new byte[12];
            buffer.get(iv);
            byte[] cipherText = new byte[buffer.remaining()];
            buffer.get(cipherText);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, aesKey(), new GCMParameterSpec(128, iv));
            return new String(cipher.doFinal(cipherText));
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Unable to decrypt provider token");
        }
    }

    private SecretKeySpec aesKey() {
        String configured = properties.getEncryption().getProviderTokenKey();
        if (configured == null || configured.isBlank()) {
            throw new IllegalStateException("Provider token encryption key is not configured");
        }
        byte[] key = Base64.getDecoder().decode(configured);
        if (key.length != 32) {
            throw new IllegalStateException("Provider token encryption key must be 32 bytes");
        }
        return new SecretKeySpec(key, "AES");
    }
}

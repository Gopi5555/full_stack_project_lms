package com.example.LMS.Project.security;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Signed, expiring tokens: kind.userId.expiry.signature */
@Component
public class TokenService {
	/** Full API access, sent in the Authorization header. */
	public static final String API = "api";
	/** Read-only access to videos and notes, sent in the URL. */
	public static final String MEDIA = "media";

	private final byte[] secret;

	public TokenService(@Value("${app.jwt-secret}") String secret) {
		if (secret.length() < 32) {
			throw new IllegalStateException("APP_JWT_SECRET must be at least 32 characters");
		}
		this.secret = secret.getBytes(StandardCharsets.UTF_8);
	}

	public String create(String kind, Long userId) {
		String data = kind + "." + userId + "." + Instant.now().plusSeconds(12 * 3600).getEpochSecond();
		return data + "." + sign(data);
	}

	/** Returns the user id, or null if the token is invalid or expired. */
	public Long verify(String kind, String token) {
		if (token == null) {
			return null;
		}
		String[] p = token.split("\\.");
		if (p.length != 4 || !p[0].equals(kind)) {
			return null;
		}
		String data = p[0] + "." + p[1] + "." + p[2];
		if (!MessageDigest.isEqual(sign(data).getBytes(StandardCharsets.UTF_8),
				p[3].getBytes(StandardCharsets.UTF_8))) {
			return null;
		}
		if (Long.parseLong(p[2]) < Instant.now().getEpochSecond()) {
			return null;
		}
		return Long.valueOf(p[1]);
	}

	private String sign(String data) {
		try {
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(secret, "HmacSHA256"));
			return Base64.getUrlEncoder().withoutPadding()
					.encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
		} catch (GeneralSecurityException e) {
			throw new IllegalStateException(e);
		}
	}
}

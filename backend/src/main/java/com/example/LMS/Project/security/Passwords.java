package com.example.LMS.Project.security;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/** PBKDF2 password hashing using only the JDK. */
public final class Passwords {
	private static final String PREFIX = "pbkdf2$";
	private static final int ITERATIONS = 600_000;
	private static final SecureRandom RANDOM = new SecureRandom();

	private Passwords() {
	}

	public static String hash(String raw) {
		byte[] salt = new byte[16];
		RANDOM.nextBytes(salt);
		return PREFIX + ITERATIONS + "$" + encode(salt) + "$" + encode(derive(raw, salt, ITERATIONS));
	}

	public static boolean isHashed(String stored) {
		return stored != null && stored.startsWith(PREFIX);
	}

	/** Also accepts old plain-text rows, so existing users can still log in once. */
	public static boolean matches(String raw, String stored) {
		if (raw == null || stored == null) {
			return false;
		}
		if (!isHashed(stored)) {
			return MessageDigest.isEqual(raw.getBytes(), stored.getBytes());
		}
		String[] p = stored.split("\\$");
		byte[] salt = Base64.getDecoder().decode(p[2]);
		byte[] expected = Base64.getDecoder().decode(p[3]);
		return MessageDigest.isEqual(expected, derive(raw, salt, Integer.parseInt(p[1])));
	}

	private static String encode(byte[] b) {
		return Base64.getEncoder().encodeToString(b);
	}

	private static byte[] derive(String raw, byte[] salt, int iterations) {
		try {
			PBEKeySpec spec = new PBEKeySpec(raw.toCharArray(), salt, iterations, 256);
			return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
		} catch (GeneralSecurityException e) {
			throw new IllegalStateException(e);
		}
	}
}

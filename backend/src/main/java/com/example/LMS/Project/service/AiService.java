package com.example.LMS.Project.service;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

/**
 * Talks to the Gemini API. Only this class knows which AI provider is used,
 * so it is the only file to change if you switch to OpenAI or Azure.
 */
@Service
public class AiService {
	private static final int MAX_CALLS_PER_HOUR = 40;

	private final String apiKey;
	private final String model;
	private final String fallbackModel;
	private final RestClient client;
	private final Map<Long, long[]> usage = new ConcurrentHashMap<>();

	public AiService(@Value("${app.ai.api-key:}") String apiKey, @Value("${app.ai.model}") String model,
			@Value("${app.ai.fallback-model:}") String fallbackModel) {
		this.apiKey = apiKey;
		this.model = model;
		this.fallbackModel = fallbackModel;
		JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory();
		factory.setReadTimeout(Duration.ofSeconds(60));
		this.client = RestClient.builder().requestFactory(factory)
				.baseUrl("https://generativelanguage.googleapis.com/v1beta").build();
	}

	/** Asks the AI and returns its text. If json is true the text is a JSON document. */
	public String ask(Long userId, String system, String prompt, boolean json) {
		if (apiKey.isBlank()) {
			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI is not configured (GEMINI_API_KEY)");
		}
		limit(userId);

		Map<String, Object> body = Map.of(
				"systemInstruction", Map.of("parts", List.of(Map.of("text", system))),
				"contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", prompt)))),
				"generationConfig", json
						? Map.of("responseMimeType", "application/json", "temperature", 0.6)
						: Map.of("temperature", 0.8));
		// try the main model, then the backup model; retry once when Google is busy
		String[] models = fallbackModel.isBlank() || fallbackModel.equals(model) ? new String[] { model }
				: new String[] { model, fallbackModel };
		RestClientResponseException last = null;
		for (String m : models) {
			for (int attempt = 0; attempt < 2; attempt++) {
				try {
					return call(m, body);
				} catch (RestClientResponseException e) {
					last = e;
					int code = e.getStatusCode().value();
					System.err.println("AI call failed (" + m + "): HTTP " + code + " " + e.getResponseBodyAsString());
					if (code != 429 && code != 500 && code != 503) {
						break; // wrong key or model: retrying will not help, try the next model
					}
					sleep(2000);
				} catch (RestClientException | NullPointerException | IndexOutOfBoundsException e) {
					System.err.println("AI call failed (" + m + "): " + e);
					break;
				}
			}
		}
		if (last != null && last.getStatusCode().value() == 503) {
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
					"The AI model is busy right now. Please try again in a minute.");
		}
		throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
				"AI provider error" + (last == null ? "" : " " + last.getStatusCode().value())
						+ ". Check GEMINI_API_KEY and AI_MODEL.");
	}

	@SuppressWarnings("unchecked")
	private String call(String modelName, Map<String, Object> body) {
		Map<String, Object> res = client.post().uri("/models/" + modelName + ":generateContent")
				.header("x-goog-api-key", apiKey).contentType(MediaType.APPLICATION_JSON).body(body).retrieve()
				.body(Map.class);
		List<Map<String, Object>> candidates = (List<Map<String, Object>>) res.get("candidates");
		Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
		List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
		StringBuilder text = new StringBuilder();
		for (Map<String, Object> part : parts) {
			if (part.get("text") instanceof String t && !Boolean.TRUE.equals(part.get("thought"))) {
				text.append(t);
			}
		}
		return clean(text.toString());
	}

	private static void sleep(long ms) {
		try {
			Thread.sleep(ms);
		} catch (InterruptedException e) {
			Thread.currentThread().interrupt();
		}
	}

	/** Removes ```json fences that some models add. */
	private static String clean(String text) {
		String t = text == null ? "" : text.trim();
		if (t.startsWith("```")) {
			t = t.replaceFirst("^```[a-zA-Z]*\\s*", "").replaceFirst("\\s*```$", "");
		}
		return t.trim();
	}

	/** Simple per-user limit so one account cannot use up the free AI quota. */
	private void limit(Long userId) {
		long hour = System.currentTimeMillis() / 3_600_000L;
		long[] u = usage.compute(userId, (k, v) -> v == null || v[0] != hour ? new long[] { hour, 1 }
				: new long[] { hour, v[1] + 1 });
		if (u[1] > MAX_CALLS_PER_HOUR) {
			throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "AI limit reached. Try again in an hour.");
		}
	}
}

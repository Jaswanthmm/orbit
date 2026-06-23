package com.orbit.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
public class GeminiService {

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String textModel;

    @Value("${gemini.embedding-model}")
    private String embeddingModel;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String API_URL = "https://generativelanguage.googleapis.com/v1beta/models";

    /**
     * Generate text embedding using text-embedding-004.
     * Returned asynchronously to not block the main request thread.
     */
    public CompletableFuture<float[]> generateEmbedding(String text) {
        return CompletableFuture.supplyAsync(() -> {
            if (apiKey == null || apiKey.isBlank()) {
                log.warn("Gemini API key not configured. Returning zero embedding.");
                return new float[768]; // Dummy embedding for dev without API key
            }

            try {
                String url = String.format("%s/%s:embedContent?key=%s", API_URL, embeddingModel, apiKey);

                Map<String, Object> requestBody = new HashMap<>();
                requestBody.put("model", "models/" + embeddingModel);
                requestBody.put("content", Map.of("parts", List.of(Map.of("text", text))));

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

                String response = restTemplate.postForObject(url, entity, String.class);
                JsonNode rootNode = objectMapper.readTree(response);
                JsonNode valuesNode = rootNode.path("embedding").path("values");

                float[] embedding = new float[valuesNode.size()];
                for (int i = 0; i < valuesNode.size(); i++) {
                    embedding[i] = (float) valuesNode.get(i).asDouble();
                }

                return embedding;
            } catch (Exception e) {
                log.error("Failed to generate embedding from Gemini", e);
                return new float[768];
            }
        });
    }

    /**
     * Moderate content using Gemini Flash.
     * Asks the AI if the text is safe, spam, scam, harassment, abuse, or repeated_ad.
     * Returns "SAFE" or the matched violation.
     */
    public String moderateContent(String text) {
        if (apiKey == null || apiKey.isBlank()) return "SAFE";

        try {
            String url = String.format("%s/%s:generateContent?key=%s", API_URL, textModel, apiKey);

            String prompt = "You are a content moderator for a hyperlocal social app. " +
                "Classify the following text into ONE of these categories exactly (all uppercase): " +
                "SAFE, SPAM, SCAM, HARASSMENT, ABUSE, REPEATED_AD.\n\n" +
                "Text: \"" + text + "\"\n\n" +
                "Output ONLY the category name and nothing else.";

            Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                    Map.of("parts", List.of(
                        Map.of("text", prompt)
                    ))
                ),
                "generationConfig", Map.of(
                    "temperature", 0.0,
                    "maxOutputTokens", 5
                )
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            String response = restTemplate.postForObject(url, entity, String.class);
            JsonNode rootNode = objectMapper.readTree(response);
            
            String result = rootNode.path("candidates").get(0)
                                    .path("content").path("parts").get(0)
                                    .path("text").asText().trim().toUpperCase();

            // Fallback safety check
            if (!List.of("SAFE", "SPAM", "SCAM", "HARASSMENT", "ABUSE", "REPEATED_AD").contains(result)) {
                return "SAFE";
            }
            return result;

        } catch (Exception e) {
            log.error("Gemini moderation failed, defaulting to SAFE", e);
            return "SAFE";
        }
    }
}

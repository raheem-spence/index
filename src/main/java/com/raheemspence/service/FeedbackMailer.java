package com.raheemspence.service;



import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;


@Component
public class FeedbackMailer {
    private static final Logger log = LoggerFactory.getLogger(FeedbackMailer.class);

    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();
    private final ObjectMapper mapper;
    private final String apiKey;
    private final String toAddress;
    private final String fromAddress;

    public FeedbackMailer(ObjectMapper mapper,
                          @Value("${app.resend.api-key:}") String apiKey,
                          @Value("${app.feedback.to:}") String toAddress,
                          @Value("${app.feedback.from:onboarding@resend.dev}") String fromAddress) {

        this.mapper = mapper;
        this.apiKey = apiKey;
        this.toAddress = toAddress;
        this.fromAddress = fromAddress;
    }

    @Async
    public void send(String senderEmail, String message) {
        if (apiKey.isBlank() || toAddress.isBlank()) return;

        try {
            String body = mapper.writeValueAsString(Map.of(
                    "from", fromAddress,
                    "to", toAddress,
                    "subject", "New Index feedback from " +  senderEmail,
                    "text", "Feedback from " + senderEmail + ":\n\n" + message));

            HttpRequest request = HttpRequest.newBuilder(URI.create("https://api.resend.com/emails"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 300) {
                log.error("Email API returned {}: {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            log.error("Failed to send feedback email", e);

        }
    }
}

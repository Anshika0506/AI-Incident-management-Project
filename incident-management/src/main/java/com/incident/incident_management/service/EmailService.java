package com.incident.incident_management.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${mail.webhook.url:}")
    private String mailWebhookUrl;

    @Value("${brevo.api.key:}")
    private String brevoApiKey;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient redirectHttpClient = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public void sendVerificationOtp(String toEmail, String username, String otpCode) throws Exception {
        String subject = "AI Incident Platform - Email Verification Code";
        String body = "Hello " + username + ",\n\n"
                + "Your verification code for AI Incident Platform is: " + otpCode + "\n\n"
                + "This code expires in 10 minutes.\n"
                + "If you did not request this account, please ignore this email.";

        // 1. HTTPS Webhook transport (e.g., Google Apps Script Web App — works on Render Free Tier)
        if (mailWebhookUrl != null && !mailWebhookUrl.isBlank()) {
            String url = mailWebhookUrl.trim();
            if (!url.endsWith("/exec")) {
                throw new IllegalStateException(
                        "Invalid MAIL_WEBHOOK_URL: copy the Web App deployment URL ending in '/exec' (with Access set to 'Anyone')."
                );
            }

            String jsonPayload = objectMapper.writeValueAsString(Map.of(
                    "to", toEmail,
                    "subject", subject,
                    "body", body
            ));

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            HttpResponse<String> resp = redirectHttpClient.send(req, HttpResponse.BodyHandlers.ofString());
            String respBody = resp.body() != null ? resp.body() : "";

            if (resp.statusCode() >= 400
                    || respBody.contains("<html")
                    || respBody.contains("<!DOCTYPE")
                    || respBody.contains("accounts.google.com")) {
                throw new IllegalStateException(
                        "Google Apps Script returned a login/error page (HTTP " + resp.statusCode()
                                + "). In script.google.com, deploy from a personal @gmail.com with 'Who has access' set to 'Anyone'."
                );
            }
            return;
        }

        // 2. Brevo HTTPS API transport (works on Render Free Tier)
        if (brevoApiKey != null && !brevoApiKey.isBlank() && mailUsername != null && !mailUsername.isBlank()) {
            restClient.post()
                    .uri("https://api.brevo.com/v3/smtp/email")
                    .header("api-key", brevoApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "sender", Map.of("name", "AI Incident Platform", "email", mailUsername.trim()),
                            "to", List.of(Map.of("email", toEmail)),
                            "subject", subject,
                            "textContent", body
                    ))
                    .retrieve()
                    .toBodilessEntity();
            return;
        }

        // 3. Direct Gmail SMTP (works locally and in Docker)
        if (mailSender == null || mailUsername == null || mailUsername.isBlank()
                || mailPassword == null || mailPassword.isBlank()) {
            throw new IllegalStateException(
                    "Email delivery is not configured. Set MAIL_USERNAME and MAIL_PASSWORD (or MAIL_WEBHOOK_URL on Render)."
            );
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, StandardCharsets.UTF_8.name());
            helper.setFrom(new InternetAddress(mailUsername.trim(), "AI Incident Platform", StandardCharsets.UTF_8.name()));
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(body);

            mailSender.send(mimeMessage);
        } catch (Exception ex) {
            throw new IllegalStateException(
                    "SMTP connection failed (cloud hosts like Render Free Tier block port 587). "
                            + "Set MAIL_WEBHOOK_URL or BREVO_API_KEY in Render Environment.",
                    ex
            );
        }
    }
}

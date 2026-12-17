package com.incident.incident_management.service;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public void sendVerificationOtp(String toEmail, String username, String otpCode) throws Exception {
        if (mailSender == null || mailUsername == null || mailUsername.isBlank()
                || mailPassword == null || mailPassword.isBlank()) {
            throw new IllegalStateException(
                    "Gmail SMTP is not configured. Set MAIL_USERNAME and MAIL_PASSWORD (Gmail App Password).");
        }

        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, StandardCharsets.UTF_8.name());
        helper.setFrom(new InternetAddress(mailUsername, "AI Incident Platform", StandardCharsets.UTF_8.name()));
        helper.setTo(toEmail);
        helper.setSubject("AI Incident Platform - Email Verification Code");
        helper.setText(
                "Hello " + username + ",\n\n"
                        + "Your verification code for AI Incident Platform is: " + otpCode + "\n\n"
                        + "This code expires in 10 minutes.\n"
                        + "If you did not request this account, please ignore this email.");

        mailSender.send(mimeMessage);
    }
}

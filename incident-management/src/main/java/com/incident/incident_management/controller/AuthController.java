package com.incident.incident_management.controller;

import com.incident.incident_management.dto.JwtResponse;
import com.incident.incident_management.dto.LoginRequest;
import com.incident.incident_management.dto.RegisterRequest;
import com.incident.incident_management.dto.ResendVerificationRequest;
import com.incident.incident_management.dto.VerifyEmailRequest;
import com.incident.incident_management.model.Role;
import com.incident.incident_management.model.User;
import com.incident.incident_management.repository.UserRepository;
import com.incident.incident_management.security.JwtUtils;
import com.incident.incident_management.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final SecureRandom RANDOM = new SecureRandom();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private EmailService emailService;

    private String generateOtp() {
        int code = 100000 + RANDOM.nextInt(900000);
        return String.valueOf(code);
    }

    // 1. User Registration Endpoint (Sends Gmail OTP)
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest request) {
        String username = request.getUsername() != null ? request.getUsername().trim() : "";
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String password = request.getPassword() != null ? request.getPassword() : "";

        if (username.isEmpty() || email.isEmpty() || password.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username, email, and password are required."));
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please enter a valid email address."));
        }
        if (password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 6 characters."));
        }

        User existingByEmail = userRepository.findByEmail(email).orElse(null);
        User existingByUsername = userRepository.findByUsername(username).orElse(null);

        if (existingByUsername != null && (existingByEmail == null || !existingByUsername.getId().equals(existingByEmail.getId()))) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username is already taken."));
        }

        boolean isNewUser = existingByEmail == null;
        if (!isNewUser && Boolean.TRUE.equals(existingByEmail.getEmailVerified())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already registered."));
        }

        User user = isNewUser ? new User() : existingByEmail;
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(Role.ROLE_USER);
        user.setEmailVerified(false);

        String otp = generateOtp();
        user.setVerificationCode(otp);
        user.setVerificationCodeExpiry(LocalDateTime.now().plusMinutes(10));

        User saved = userRepository.save(user);

        try {
            emailService.sendVerificationOtp(email, username, otp);
        } catch (IllegalStateException ex) {
            if (isNewUser) userRepository.delete(saved);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", ex.getMessage()));
        } catch (Exception ex) {
            if (isNewUser) userRepository.delete(saved);
            String msg = ex.getMessage() != null ? ex.getMessage() : "Email delivery error";
            if (msg.contains("<html") || msg.contains("<!DOCTYPE") || msg.length() > 300) {
                msg = "Email webhook returned an invalid/HTML response. Verify MAIL_WEBHOOK_URL ends with '/exec' and Apps Script access is set to 'Anyone'.";
            }
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("message", "Failed to send verification email: " + msg));
        }

        return ResponseEntity.ok(Map.of(
                "message", "Verification code sent to " + email,
                "email", email,
                "requiresVerification", true
        ));
    }

    // 2. Verify Gmail OTP & Issue JWT
    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyEmailRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String code = request.getCode() != null ? request.getCode().trim() : "";

        if (email.isEmpty() || code.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and verification code are required."));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Account not found for this email."));
        }

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already verified. Please sign in."));
        }

        if (user.getVerificationCode() == null || !user.getVerificationCode().equals(code)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid verification code."));
        }

        if (user.getVerificationCodeExpiry() == null || user.getVerificationCodeExpiry().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Verification code expired. Please resend a new code."));
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setVerificationCodeExpiry(null);
        userRepository.save(user);

        String token = jwtUtils.generateToken(user.getUsername());
        return ResponseEntity.ok(new JwtResponse(
                token,
                user.getUsername(),
                user.getEmail(),
                user.getRole().name()
        ));
    }

    // 3. Resend Verification OTP
    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody ResendVerificationRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required."));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Account not found for this email."));
        }

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already verified."));
        }

        String otp = generateOtp();
        user.setVerificationCode(otp);
        user.setVerificationCodeExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        try {
            emailService.sendVerificationOtp(email, user.getUsername(), otp);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", ex.getMessage()));
        } catch (Exception ex) {
            String msg = ex.getMessage() != null ? ex.getMessage() : "Email delivery error";
            if (msg.contains("<html") || msg.contains("<!DOCTYPE") || msg.length() > 300) {
                msg = "Email webhook returned an invalid/HTML response. Verify MAIL_WEBHOOK_URL ends with '/exec' and Apps Script access is set to 'Anyone'.";
            }
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("message", "Failed to resend verification email: " + msg));
        }

        return ResponseEntity.ok(Map.of("message", "New verification code sent to " + email));
    }

    // 4. User Login Endpoint (Generates JWT)
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElse(null);

        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid username or password."));
        }

        if (Boolean.FALSE.equals(user.getEmailVerified())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "message", "Please verify your email address before signing in.",
                    "requiresVerification", true,
                    "email", user.getEmail()
            ));
        }

        String token = jwtUtils.generateToken(user.getUsername());

        return ResponseEntity.ok(new JwtResponse(
                token,
                user.getUsername(),
                user.getEmail(),
                user.getRole().name()
        ));
    }
}


package com.bazaarcart.user;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
class AuthController {

    private final CustomerRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final String jwtSecret;

    AuthController(
            CustomerRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${JWT_SECRET}") String jwtSecret) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtSecret = jwtSecret;

        if (jwtSecret.length() < 32) {
            throw new IllegalStateException("JWT_SECRET must contain at least 32 characters");
        }
    }

    record RegisterRequest(
        @NotBlank String name,
        @Email @NotBlank String email,
        @NotBlank @Size(min = 8, max = 72) String password
    ) {}

    record LoginRequest(
        @Email @NotBlank String email,
        @NotBlank String password
    ) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Object> register(@Valid @RequestBody RegisterRequest request) {

        String email = request.email().trim().toLowerCase();

        if (repository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Email already registered");
        }

        Customer customer = repository.save(
            new Customer(
                email,
                request.name().trim(),
                passwordEncoder.encode(request.password())
            )
        );

        return authResponse(customer);
    }

    @PostMapping("/login")
    Map<String, Object> login(@Valid @RequestBody LoginRequest request) {

        Customer customer = repository.findByEmail(
            request.email().trim().toLowerCase()
        ).orElseThrow(() ->
            new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (customer.passwordHash == null ||
            !passwordEncoder.matches(request.password(), customer.passwordHash)) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        return authResponse(customer);
    }

    private Map<String, Object> authResponse(Customer customer) {

        Instant now = Instant.now();

        String token = Jwts.builder()
            .subject(customer.id.toString())
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusSeconds(3600)))
            .signWith(Keys.hmacShaKeyFor(
                jwtSecret.getBytes(StandardCharsets.UTF_8)))
            .compact();

        Map<String, Object> user = Map.of(
            "id", customer.id.toString(),
            "name", customer.fullName,
            "email", customer.email
        );

        return Map.of(
            "accessToken", token,
            "user", user
        );
    }
}

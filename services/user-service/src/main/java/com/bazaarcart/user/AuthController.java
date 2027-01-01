package com.bazaarcart.user;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

record RegisterRequest(
    @NotBlank @Size(max = 120) String name,
    @NotBlank @Email @Size(max = 254) String email,
    @NotBlank @Size(min = 12, max = 72) String password
) {}

record LoginRequest(
    @NotBlank @Email @Size(max = 254) String email,
    @NotBlank @Size(min = 1, max = 72) String password
) {}

record UserResponse(String id, String name, String email, String role) {}
record AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {}

@RestController
@RequestMapping("/api/v1/auth")
class AuthController {
    private final CustomerRepository customers;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    AuthController(CustomerRepository customers, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.customers = customers;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (customers.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        Customer customer = customers.save(new Customer(
            email,
            request.name().trim(),
            passwordEncoder.encode(request.password())
        ));
        return response(customer);
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest request) {
        Customer customer = customers.findByEmail(normalizeEmail(request.email()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (customer.getPasswordHash() == null ||
            !passwordEncoder.matches(request.password(), customer.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        return response(customer);
    }

    @GetMapping("/me")
    UserResponse me(Authentication authentication) {
        long customerId;
        try {
            customerId = Long.parseLong(authentication.getName());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid access token");
        }
        Customer customer = customers.findById(customerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        return userResponse(customer);
    }

    private AuthResponse response(Customer customer) {
        return new AuthResponse(jwtService.issueToken(customer), "Bearer",
            jwtService.getExpirationSeconds(), userResponse(customer));
    }

    private UserResponse userResponse(Customer customer) {
        return new UserResponse(customer.getId().toString(), customer.getFullName(),
            customer.getEmail(), customer.getRole());
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

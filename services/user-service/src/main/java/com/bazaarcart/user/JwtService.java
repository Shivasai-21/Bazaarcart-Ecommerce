package com.bazaarcart.user;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Service
class JwtService {
    private final SecretKey signingKey;
    private final String issuer;
    private final long expirationSeconds;

    JwtService(
        @Value("${JWT_SECRET}") String secret,
        @Value("${security.jwt.issuer}") String issuer,
        @Value("${security.jwt.expiration-seconds}") long expirationSeconds
    ) {
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException("JWT_SECRET must contain at least 32 characters; generate it with ./generate-secrets.sh");
        }
        if (expirationSeconds < 60 || expirationSeconds > 3600) {
            throw new IllegalStateException("JWT access-token expiry must be between 60 and 3600 seconds");
        }
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.issuer = issuer;
        this.expirationSeconds = expirationSeconds;
    }

    String issueToken(Customer customer) {
        Instant now = Instant.now();
        return Jwts.builder()
            .issuer(issuer)
            .subject(customer.getId().toString())
            .claim("email", customer.getEmail())
            .claim("role", customer.getRole())
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusSeconds(expirationSeconds)))
            .signWith(signingKey, Jwts.SIG.HS256)
            .compact();
    }

    Claims parseAndValidate(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .requireIssuer(issuer)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    long getExpirationSeconds() {
        return expirationSeconds;
    }
}

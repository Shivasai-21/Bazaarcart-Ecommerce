package com.bazaarcart.order;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.filter.OncePerRequestFilter;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.nio.charset.StandardCharsets;
import java.util.*;

@SpringBootApplication
public class OrderApplication {
    public static void main(String[] args) { SpringApplication.run(OrderApplication.class, args); }

    @Bean DirectExchange orderExchange() { return new DirectExchange("bazaarcart.orders", true, false); }
    @Bean org.springframework.amqp.core.Queue orderQueue() { return QueueBuilder.durable("order.confirmed").build(); }
    @Bean Binding orderBinding(org.springframework.amqp.core.Queue orderQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(orderQueue).to(orderExchange).with("order.confirmed");
    }
    @Bean
    RestClient productClient(@Value("${products.url}") String url) {
        return RestClient.builder().baseUrl(url).build();
    }
}

@Component
class OrderJwtFilter extends OncePerRequestFilter {
    private final SecretKey key;
    private final String issuer;
    OrderJwtFilter(@Value("${JWT_SECRET}") String secret, @Value("${security.jwt.issuer}") String issuer) {
        if (secret == null || secret.length() < 32) throw new IllegalStateException("JWT_SECRET must contain at least 32 characters");
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.issuer = issuer;
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
        throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims claims = Jwts.parser().verifyWith(key).requireIssuer(issuer).build()
                    .parseSignedClaims(header.substring(7).trim()).getPayload();
                String role = claims.get("role", String.class);
                if (claims.getSubject() == null || role == null || !Set.of("CUSTOMER", "ADMIN").contains(role))
                    throw new IllegalArgumentException("Invalid token claims");
                var auth = new UsernamePasswordAuthenticationToken(claims.getSubject(), null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + role)));
                org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (RuntimeException ex) {
                org.springframework.security.core.context.SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}

@org.springframework.context.annotation.Configuration
class OrderSecurityConfig {
    @Bean SecurityFilterChain orderSecurity(HttpSecurity http, OrderJwtFilter filter) throws Exception {
        return http.csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a.requestMatchers("/health", "/actuator/health").permitAll()
                .requestMatchers("/api/v1/orders/**").authenticated().anyRequest().denyAll())
            .addFilterBefore(filter, UsernamePasswordAuthenticationFilter.class).build();
    }
}

@Entity
@Table(name = "orders")
class PurchaseOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false, length = 80) String customerId;
    @Column(nullable = false, length = 500) String shippingAddress;
    // Compatibility with the pre-microservice orders table. The current order_items
    // relation is authoritative; these legacy columns mirror the first line only.
    @Column(name = "product_id", nullable = false, length = 80) String legacyProductId;
    @Column(name = "quantity", nullable = false) int legacyQuantity;
    @Column(nullable = false, length = 30) String status;
    @Column(nullable = false, length = 30) String paymentStatus;
    @Column(nullable = false, precision = 12, scale = 2) BigDecimal totalAmount;
    @Column(nullable = false) Instant createdAt;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    List<OrderItem> items = new ArrayList<>();
    protected PurchaseOrder() {}
    PurchaseOrder(String customerId, String shippingAddress) {
        this.customerId = customerId; this.shippingAddress = shippingAddress;
        this.status = "PENDING_PAYMENT"; this.paymentStatus = "PENDING";
        this.totalAmount = BigDecimal.ZERO; this.createdAt = Instant.now();
    }
    void addItem(OrderItem item) {
        item.order = this;
        if (items.isEmpty()) {
            // Keep legacy non-null columns populated for existing databases.
            legacyProductId = item.productId;
            legacyQuantity = item.quantity;
        }
        items.add(item);
        totalAmount = totalAmount.add(item.lineTotal);
    }
}

@Entity
@Table(name = "order_items")
class OrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "order_id", nullable = false) @JsonIgnore PurchaseOrder order;
    @Column(nullable = false) String productId;
    @Column(nullable = false) String productName;
    @Column(nullable = false) int quantity;
    @Column(nullable = false, precision = 12, scale = 2) BigDecimal unitPrice;
    @Column(nullable = false, precision = 12, scale = 2) BigDecimal lineTotal;
    protected OrderItem() {}
    OrderItem(String id, String name, int quantity, BigDecimal price) {
        this.productId=id; this.productName=name; this.quantity=quantity; this.unitPrice=price;
        this.lineTotal=price.multiply(BigDecimal.valueOf(quantity));
    }
}

interface OrderRepository extends JpaRepository<PurchaseOrder, Long> {
    List<PurchaseOrder> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    Optional<PurchaseOrder> findByIdAndCustomerId(Long id, String customerId);
}

record OrderLineRequest(@NotBlank @Size(max=80) String productId, @Min(1) @Max(20) int quantity) {}
record PlaceOrderRequest(@NotEmpty @Size(max=30) List<@Valid OrderLineRequest> items,
                         @NotBlank @Size(min=12, max=500) String shippingAddress) {}
record ProductDetails(String id, String name, BigDecimal price) {}
record InventoryReservationRequest(String product_id, int quantity) {}
record OrderSummary(Long id, String status, String paymentStatus, BigDecimal totalAmount,
                    Instant createdAt, List<OrderLineSummary> items) {}
record OrderLineSummary(String productId, String productName, int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {}

@RestController
@RequestMapping("/api/v1/orders")
class OrderController {
    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderRepository orders;
    private final HttpClient inventoryHttp = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_1_1)
        .build();
    private final String inventoryUrl;
    private final RestClient products;
    private final RabbitTemplate rabbit;
    private final ObjectMapper objectMapper;

    OrderController(OrderRepository orders,
                    @Value("${INVENTORY_URL}") String inventoryUrl,
                    @org.springframework.beans.factory.annotation.Qualifier("productClient") RestClient products,
                    RabbitTemplate rabbit,
                    ObjectMapper objectMapper) {
        this.orders=orders; this.inventoryUrl=inventoryUrl; this.products=products;
        this.rabbit=rabbit; this.objectMapper=objectMapper;
    }

    @PostMapping
    ResponseEntity<?> place(@Valid @RequestBody PlaceOrderRequest request,
                            org.springframework.security.core.Authentication authentication) {
        String customerId = authentication.getName();
        List<InventoryReservationRequest> reservations = new ArrayList<>();

        try {
            // Resolve and validate all products before reserving any stock.
            List<ProductDetails> productDetails = new ArrayList<>();
            for (OrderLineRequest line : request.items()) {
                ProductDetails product = products.get()
                    .uri("/api/v1/products/{id}", line.productId())
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(ProductDetails.class);

                if (product == null || product.id() == null || product.name() == null
                        || product.price() == null || product.price().signum() < 0) {
                    throw new IllegalStateException("Product service returned incomplete product details");
                }
                productDetails.add(product);
            }

            // Serialize to UTF-8 JSON bytes explicitly. This avoids relying on Map
            // message conversion for the inventory service request body.
            for (OrderLineRequest line : request.items()) {
                InventoryReservationRequest reservation =
                    new InventoryReservationRequest(line.productId(), line.quantity());
                postInventoryReservation("/api/v1/inventory/reservations", reservation);

                // Track only reservations that the inventory service confirmed.
                reservations.add(reservation);
                log.info("Inventory reserved: productId={}, quantity={}", line.productId(), line.quantity());
            }

            PurchaseOrder order = new PurchaseOrder(customerId, request.shippingAddress().trim());
            for (int i = 0; i < request.items().size(); i++) {
                OrderLineRequest line = request.items().get(i);
                ProductDetails product = productDetails.get(i);
                order.addItem(new OrderItem(product.id(), product.name(), line.quantity(), product.price()));
            }

            PurchaseOrder saved = orders.save(order);
            return ResponseEntity.status(HttpStatus.CREATED).body(toSummary(saved));

        } catch (RestClientResponseException ex) {
            log.error("Downstream HTTP failure during checkout: status={}, responseBody={}",
                ex.getStatusCode(), ex.getResponseBodyAsString());
            releaseReservations(reservations);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "A downstream service rejected the checkout request",
                    "downstreamStatus", ex.getStatusCode().value()));
        } catch (Exception ex) {
            log.error("Checkout failed for customerId={}", customerId, ex);
            releaseReservations(reservations);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("error", "Checkout could not be completed. Confirm service health and retry."));
        }
    }

    private void postInventoryReservation(String path, InventoryReservationRequest reservation) throws IOException, InterruptedException {
        String json = objectMapper.writeValueAsString(reservation);
        HttpRequest httpRequest = HttpRequest.newBuilder()
            .uri(URI.create(inventoryUrl + path))
            .header("Content-Type", "application/json")
            .header("Accept", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(json, StandardCharsets.UTF_8))
            .build();

        HttpResponse<String> response = inventoryHttp.send(httpRequest, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("Inventory service returned HTTP " + response.statusCode()
                + ": " + response.body());
        }
    }

    private void releaseReservations(List<InventoryReservationRequest> reservations) {
        List<InventoryReservationRequest> reverse = new ArrayList<>(reservations);
        Collections.reverse(reverse);
        for (InventoryReservationRequest reservation : reverse) {
            try {
                postInventoryReservation("/api/v1/inventory/reservations/release", reservation);
                log.info("Inventory reservation released: productId={}, quantity={}",
                    reservation.product_id(), reservation.quantity());
            } catch (Exception releaseError) {
                log.error("COMPENSATION REQUIRED: failed to release inventory for productId={}, quantity={}",
                    reservation.product_id(), reservation.quantity(), releaseError);
            }
        }
    }

    @PostMapping("/{id}/payment")
    @org.springframework.transaction.annotation.Transactional
    ResponseEntity<?> pay(@PathVariable Long id, org.springframework.security.core.Authentication authentication) {
        PurchaseOrder order = orders.findByIdAndCustomerId(id, authentication.getName()).orElse(null);
        if (order == null) return ResponseEntity.notFound().build();
        if ("PAID".equals(order.paymentStatus)) return ResponseEntity.ok(toSummary(order));
        if (!"PENDING".equals(order.paymentStatus))
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error","Payment cannot be processed"));
        // Practice-only payment simulation. No card or bank details are collected or stored.
        order.paymentStatus = "PAID";
        order.status = "CONFIRMED";
        PurchaseOrder saved = orders.save(order);
        Map<String,Object> event = Map.of("eventType","ORDER_CONFIRMED","orderId",saved.id,
            "customerId",saved.customerId,"totalAmount",saved.totalAmount.toPlainString(),
            "createdAt",saved.createdAt.toString());
        rabbit.convertAndSend("bazaarcart.orders","order.confirmed",event);
        return ResponseEntity.ok(toSummary(saved));
    }

    @GetMapping
    List<OrderSummary> mine(org.springframework.security.core.Authentication authentication) {
        return orders.findByCustomerIdOrderByCreatedAtDesc(authentication.getName()).stream().map(this::toSummary).toList();
    }

    @GetMapping("/{id}")
    ResponseEntity<OrderSummary> one(@PathVariable Long id, org.springframework.security.core.Authentication authentication) {
        return orders.findByIdAndCustomerId(id, authentication.getName())
            .map(o -> ResponseEntity.ok(toSummary(o))).orElseGet(() -> ResponseEntity.notFound().build());
    }

    private OrderSummary toSummary(PurchaseOrder o) {
        return new OrderSummary(o.id,o.status,o.paymentStatus,o.totalAmount,o.createdAt,
            o.items.stream().map(i -> new OrderLineSummary(i.productId,i.productName,i.quantity,i.unitPrice,i.lineTotal)).toList());
    }
}

@RestController
class OrderHealthController {
    @GetMapping("/health") Map<String,String> health() { return Map.of("status","UP","service","order-service"); }
}

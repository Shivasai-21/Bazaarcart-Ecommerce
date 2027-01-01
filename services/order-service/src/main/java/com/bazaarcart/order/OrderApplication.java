
package com.bazaarcart.order;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;

import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

@SpringBootApplication
public class OrderApplication {

    public static void main(String[] args) {
        SpringApplication.run(OrderApplication.class, args);
    }

    // RabbitMQ exchange
    @Bean
    DirectExchange orderExchange() {
        return new DirectExchange(
            "bazaarcart.orders",
            true,
            false
        );
    }

    // RabbitMQ durable queue
    @Bean
    org.springframework.amqp.core.Queue orderQueue() {
        return QueueBuilder
            .durable("order.confirmed")
            .build();
    }

    // Bind queue to exchange
    @Bean
    Binding orderBinding(
        org.springframework.amqp.core.Queue orderQueue,
        DirectExchange orderExchange
    ) {
        return BindingBuilder
            .bind(orderQueue)
            .to(orderExchange)
            .with("order.confirmed");
    }

    // Inventory service REST client
    @Bean
    RestClient inventoryClient(
        @Value("${inventory.url}") String url
    ) {
        return RestClient.builder()
            .baseUrl(url)
            .build();
    }
}

// ==========================================
// ORDER ENTITY
// ==========================================

@Entity
@Table(name = "orders")
class PurchaseOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public String productId;

    @Column(nullable = false)
    public Integer quantity;

    @Column(nullable = false)
    public String status;

    @Column(nullable = false)
    public Instant createdAt;

    protected PurchaseOrder() {
    }

    PurchaseOrder(String productId, int quantity) {
        this.productId = productId;
        this.quantity = quantity;
        this.status = "CONFIRMED";
        this.createdAt = Instant.now();
    }
}

// ==========================================
// ORDER REPOSITORY
// ==========================================

interface OrderRepository
    extends JpaRepository<PurchaseOrder, Long> {
}

// ==========================================
// ORDER REQUEST DTO
// ==========================================

record PlaceOrder(
    @NotBlank String productId,
    @Min(1) @Max(20) int quantity
) {
}

// ==========================================
// ORDER REST CONTROLLER
// ==========================================

@RestController
@RequestMapping("/api/v1/orders")
@CrossOrigin(origins = "*")
class OrderController {

    private final OrderRepository repository;
    private final RestClient inventory;
    private final RabbitTemplate rabbit;

    OrderController(
        OrderRepository repository,
        RestClient inventory,
        RabbitTemplate rabbit
    ) {
        this.repository = repository;
        this.inventory = inventory;
        this.rabbit = rabbit;
    }

    // Place a new order
    @PostMapping
    ResponseEntity<?> place(
        @Valid @RequestBody PlaceOrder request
    ) {

        try {

            // Reserve inventory
            Map<?, ?> reservation = inventory.post()
                .uri("/api/v1/inventory/reservations")
                .contentType(MediaType.APPLICATION_JSON)
                .body(
                    Map.of(
                        "product_id", request.productId(),
                        "quantity", request.quantity()
                    )
                )
                .retrieve()
                .body(Map.class);

            // Save order
            PurchaseOrder order = repository.save(
                new PurchaseOrder(
                    request.productId(),
                    request.quantity()
                )
            );

            // Create order event
            Map<String, Object> event = Map.of(
                "eventType", "ORDER_CONFIRMED",
                "orderId", order.id,
                "productId", order.productId,
                "quantity", order.quantity,
                "createdAt", order.createdAt.toString()
            );

            // Publish event to RabbitMQ
            rabbit.convertAndSend(
                "bazaarcart.orders",
                "order.confirmed",
                event
            );

            return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                    Map.of(
                        "orderId", order.id,
                        "status", order.status,
                        "reservation", reservation
                    )
                );

        } catch (Exception ex) {

            // Avoid returning internal exception details to clients.
            return ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(
                    Map.of(
                        "error",
                        "Unable to place order"
                    )
                );
        }
    }

    // Retrieve all orders
    @GetMapping
    List<PurchaseOrder> all() {
        return repository.findAll();
    }

    // Health endpoint
    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of(
            "status", "UP",
            "service", "order-service"
        );
    }
}

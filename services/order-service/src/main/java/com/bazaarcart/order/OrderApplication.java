package com.bazaarcart.order;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.*;

@SpringBootApplication
public class OrderApplication {
  public static void main(String[] args) { SpringApplication.run(OrderApplication.class,args); }
  @Bean DirectExchange orderExchange(){ return new DirectExchange("bazaarcart.orders",true,false); }
  @Bean Queue orderQueue(){ return QueueBuilder.durable("order.confirmed").build(); }
  @Bean Binding orderBinding(Queue orderQueue, DirectExchange orderExchange){ return BindingBuilder.bind(orderQueue).to(orderExchange).with("order.confirmed"); }
  @Bean RestClient inventoryClient(@Value("${inventory.url}") String url){ return RestClient.builder().baseUrl(url).build(); }
}

@Entity
@Table(name="orders")
class PurchaseOrder {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  @Column(nullable=false) public String productId;
  @Column(nullable=false) public Integer quantity;
  @Column(nullable=false) public String status;
  @Column(nullable=false) public Instant createdAt;
  protected PurchaseOrder(){}
  PurchaseOrder(String productId,int quantity){this.productId=productId;this.quantity=quantity;this.status="CONFIRMED";this.createdAt=Instant.now();}
}
interface OrderRepository extends JpaRepository<PurchaseOrder,Long>{}
record PlaceOrder(@NotBlank String productId,@Min(1) @Max(20) int quantity){}
@RestController
@RequestMapping("/api/v1/orders")
@CrossOrigin(origins="*")
class OrderController {
  private final OrderRepository repository;
  private final RestClient inventory;
  private final RabbitTemplate rabbit;
  OrderController(OrderRepository repository, RestClient inventory, RabbitTemplate rabbit){this.repository=repository;this.inventory=inventory;this.rabbit=rabbit;}

  @PostMapping
  ResponseEntity<?> place(@Valid @RequestBody PlaceOrder request){
    try {
      Map<?,?> reservation=inventory.post().uri("/api/v1/inventory/reservations")
        .contentType(MediaType.APPLICATION_JSON).body(Map.of("product_id",request.productId(),"quantity",request.quantity()))
        .retrieve().body(Map.class);
      PurchaseOrder order=repository.save(new PurchaseOrder(request.productId(),request.quantity()));
      Map<String,Object> event=Map.of("eventType","ORDER_CONFIRMED","orderId",order.id,"productId",order.productId,"quantity",order.quantity,"createdAt",order.createdAt.toString());
      rabbit.convertAndSend("bazaarcart.orders","order.confirmed",event);
      return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("orderId",order.id,"status",order.status,"reservation",reservation));
    } catch(Exception ex) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error","Unable to place order","detail",ex.getMessage()));
    }
  }
  @GetMapping
  List<PurchaseOrder> all(){return repository.findAll();}
  @GetMapping("/health")
  Map<String,String> health(){return Map.of("status","UP","service","order-service");}
}

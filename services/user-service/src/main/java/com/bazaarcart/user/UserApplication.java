package com.bazaarcart.user;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.*;

@SpringBootApplication
public class UserApplication {
  public static void main(String[] args) { SpringApplication.run(UserApplication.class, args); }
}

@Entity
@Table(name="customers")
class Customer {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  @Column(nullable=false, unique=true) public String email;
  @Column(nullable=false) public String fullName;
  protected Customer() {}
  Customer(String email, String fullName) { this.email=email; this.fullName=fullName; }
}
interface CustomerRepository extends JpaRepository<Customer,Long> {
  Optional<Customer> findByEmail(String email);
}
record CreateCustomer(@Email @NotBlank String email, @NotBlank String fullName) {}
@RestController
@RequestMapping("/api/v1/users")
@CrossOrigin(origins="*")
class CustomerController {
  private final CustomerRepository repository;
  CustomerController(CustomerRepository repository) { this.repository=repository; }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  Map<String,Object> create(@Valid @RequestBody CreateCustomer request) {
    if (repository.findByEmail(request.email()).isPresent())
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
    Customer customer=repository.save(new Customer(request.email(), request.fullName()));
    return Map.of("id",customer.id,"email",customer.email,"fullName",customer.fullName);
  }

  @GetMapping("/{id}")
  Map<String,Object> get(@PathVariable Long id) {
    Customer c=repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    return Map.of("id",c.id,"email",c.email,"fullName",c.fullName);
  }

  @GetMapping("/health")
  Map<String,String> health() { return Map.of("status","UP","service","user-service"); }
}

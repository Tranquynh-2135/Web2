package com.example.BE.controller;

import com.example.BE.model.Order;
import com.example.BE.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {
    private final OrderService orderService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public Order create(@RequestBody Order order, Authentication authentication) {
        var principal = (org.springframework.security.core.userdetails.User) authentication.getPrincipal();
        String userId = principal.getUsername(); // thường là email hoặc username
        return orderService.create(order, userId);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Order> getAll() {
        return orderService.getAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Order> getById(@PathVariable String id) {
        return orderService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Order updateStatus(@PathVariable String id, @RequestBody String status) {
        return orderService.updateStatus(id, status);
    }

    @GetMapping("/reports/daily-customers")
    @PreAuthorize("hasRole('ADMIN')")
    public long getDailyCustomers(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return orderService.getDailyCustomers(date);
    }

    @GetMapping("/reports/daily-revenue")
    @PreAuthorize("hasRole('ADMIN')")
    public double getDailyRevenue(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return orderService.getDailyRevenue(date);
    }

    @PutMapping("/{id}/pay")
    @PreAuthorize("hasRole('USER')")
    public Order payOrder(@PathVariable String id, Authentication authentication) {
        String userId = authentication.getName();
        return orderService.payOrder(id, userId);
    }

    @GetMapping("/table/{tableId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Order> getOrderByTable(@PathVariable String tableId) {
        return orderService.getByTableId(tableId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

}

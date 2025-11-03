package com.example.BE.repository;

import com.example.BE.model.Order;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;

public interface OrderRepository extends MongoRepository<Order, String> {
    List<Order> findByCreatedAtBetween(LocalDate start, LocalDate end);
}
package com.example.BE.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Document(collection = "orders")
public class Order {
    @Id
    private String id;
    private String userId; // ID người đặt (username hoặc email)
    private String userName; // Tên người đặt (hiển thị trong Admin)
    private String userEmail; // Email người đặt (nếu có)
    private String tableId;
    private List<OrderItem> items;
    private double totalAmount;
    private LocalDateTime createdAt;
    private String status; // "PENDING", "PAID"
    private LocalDateTime paymentDate; // Thời gian thanh toán
}

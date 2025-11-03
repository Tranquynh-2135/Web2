package com.example.BE.model;

import lombok.Data;

@Data
public class OrderItem {
    private String productId;
    private String productName; // thêm tên sản phẩm
    private int quantity;
    private double price;
}

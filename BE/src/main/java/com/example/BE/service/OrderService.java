package com.example.BE.service;

import com.example.BE.model.Order;
import com.example.BE.model.OrderItem;
import com.example.BE.model.Product;
import com.example.BE.model.Table;
import com.example.BE.repository.OrderRepository;
import com.example.BE.repository.ProductRepository;
import com.example.BE.repository.TableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final TableRepository tableRepository;
    private final ProductRepository productRepository;

    public Order create(Order order, String userId) {
        Optional<Table> tableOpt = tableRepository.findById(order.getTableId());
        if (tableOpt.isEmpty() || !"EMPTY".equalsIgnoreCase(tableOpt.get().getStatus())) {
            throw new RuntimeException("Bàn không khả dụng hoặc đang được sử dụng.");
        }

        double total = 0;
        for (OrderItem item : order.getItems()) {
            Optional<Product> product = productRepository.findById(item.getProductId());
            if (product.isPresent()) {
                Product p = product.get();
                item.setPrice(p.getPrice());
                item.setProductName(p.getName()); // ✅ Lưu tên sản phẩm
                total += item.getPrice() * item.getQuantity();
            } else {
                throw new RuntimeException("Sản phẩm không tồn tại.");
            }
        }

        order.setTotalAmount(total);
        order.setUserId(userId);
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus("PENDING");

        // ✅ Thêm thông tin người dùng
        order.setUserEmail(userId);
        order.setUserName(userId.contains("@") ? userId.split("@")[0] : userId);

        Table table = tableOpt.get();
        table.setStatus("OCCUPIED");
        tableRepository.save(table);

        return orderRepository.save(order);
    }

    public List<Order> getAll() {
        return orderRepository.findAll();
    }

    public Optional<Order> getById(String id) {
        return orderRepository.findById(id);
    }

    public Order updateStatus(String id, String status) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(status);
            if ("PAID".equalsIgnoreCase(status)) {
                order.setPaymentDate(LocalDateTime.now());
                tableRepository.findById(order.getTableId()).ifPresent(table -> {
                    table.setStatus("PAID");
                    tableRepository.save(table);
                });
            }
            return orderRepository.save(order);
        }
        throw new RuntimeException("Không tìm thấy đơn hàng");
    }

    public Order payOrder(String id, String userId) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            if (!order.getUserId().equals(userId)) {
                throw new RuntimeException("Không phải đơn hàng của bạn.");
            }
            if (!"PENDING".equals(order.getStatus())) {
                throw new RuntimeException("Đơn hàng đã được thanh toán hoặc không hợp lệ.");
            }

            order.setStatus("PAID");
            order.setPaymentDate(LocalDateTime.now());

            tableRepository.findById(order.getTableId()).ifPresent(table -> {
                table.setStatus("PAID");
                tableRepository.save(table);
            });

            return orderRepository.save(order);
        }
        throw new RuntimeException("Không tìm thấy đơn hàng");
    }

    public long getDailyCustomers(LocalDate date) {
        LocalDate nextDay = date.plusDays(1);
        return orderRepository.findByCreatedAtBetween(date, nextDay).stream()
                .filter(o -> "PAID".equals(o.getStatus()))
                .count();
    }

    public double getDailyRevenue(LocalDate date) {
        LocalDate nextDay = date.plusDays(1);
        return orderRepository.findByCreatedAtBetween(date, nextDay).stream()
                .filter(o -> "PAID".equals(o.getStatus()))
                .mapToDouble(Order::getTotalAmount)
                .sum();
    }

    public Optional<Order> getByTableId(String tableId) {
        return orderRepository.findAll().stream()
                .filter(o -> tableId.equals(o.getTableId()) && "PENDING".equals(o.getStatus()))
                .findFirst();
    }
}

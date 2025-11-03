package com.example.BE.controller;

import com.example.BE.model.User;
import com.example.BE.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> getAll() {
        // Thêm method getAll() vào UserService nếu chưa có: return
        // userRepository.findAll();
        return userService.getAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<User> getById(@PathVariable String id) {
        // Thêm method getById() vào UserService nếu cần: return
        // userRepository.findById(id);
        return userService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public User update(@PathVariable String id, @RequestBody User user) {
        // Thêm method update() vào UserService tương tự như các service khác
        return userService.update(id, user);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        // Thêm method delete() vào UserService: userRepository.deleteById(id);
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
package com.example.BE.service;

import com.example.BE.model.User;
import com.example.BE.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Lazy;

import jakarta.annotation.PostConstruct;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    @Lazy
    private final PasswordEncoder passwordEncoder;

    @PostConstruct
    public void initRootUser() {
        if (userRepository.findByUsername("root").isEmpty()) {
            User root = new User();
            root.setUsername("root");
            root.setPassword(passwordEncoder.encode("rootpassword")); // Change this to a secure password
            root.setRole("ADMIN");
            userRepository.save(root);
        }
    }

    public User register(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("USER");
        return userRepository.save(user);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    // Additional methods for full user management (e.g., if using UserController)
    public List<User> getAll() {
        return userRepository.findAll();
    }

    public Optional<User> getById(String id) {
        return userRepository.findById(id);
    }

    public User update(String id, User user) {
        user.setId(id);
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        } else {
            Optional<User> existing = getById(id);
            existing.ifPresent(u -> user.setPassword(u.getPassword()));
        }
        return userRepository.save(user);
    }

    public void delete(String id) {
        userRepository.deleteById(id);
    }
}
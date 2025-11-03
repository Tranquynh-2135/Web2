package com.example.BE.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:3000") // Frontend origin
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD") // Methods, thêm HEAD nếu cần
                .allowedHeaders("*") // Tất cả headers
                .exposedHeaders("Authorization") // Expose header Authorization cho frontend
                .allowCredentials(true) // Cho phép token
                .maxAge(3600); // Cache preflight 1 giờ
    }
}
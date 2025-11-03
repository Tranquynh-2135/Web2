package com.example.BE.controller;

import com.example.BE.model.Table;
import com.example.BE.service.TableService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tables")
@RequiredArgsConstructor
public class TableController {
    private final TableService tableService;

    @GetMapping
    public List<Table> getAll() {
        return tableService.getAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Table> getById(@PathVariable String id) {
        return tableService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Table create(@RequestBody Table table) {
        return tableService.create(table);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Table update(@PathVariable String id, @RequestBody String newStatus) { // Body là String status
        return tableService.update(id, newStatus);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        tableService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
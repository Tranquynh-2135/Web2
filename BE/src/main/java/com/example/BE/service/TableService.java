package com.example.BE.service;

import com.example.BE.model.Table;
import com.example.BE.repository.TableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TableService {
    private final TableRepository tableRepository;

    public List<Table> getAll() {
        return tableRepository.findAll();
    }

    public Optional<Table> getById(String id) {
        return tableRepository.findById(id);
    }

    public Table create(Table table) {
        table.setStatus("EMPTY");
        return tableRepository.save(table);
    }

    public Table update(String id, String newStatus) {
        Optional<Table> existingOpt = tableRepository.findById(id);
        if (existingOpt.isPresent()) {
            Table existing = existingOpt.get();
            // Fix: Loại dấu ngoặc kép đầu/cuối, trim space, upper case
            String cleanStatus = newStatus.trim().replaceAll("^\"|\"$", "").toUpperCase();
            existing.setStatus(cleanStatus);
            System.out.println("Updated table " + existing.getNumber() + " to status: " + cleanStatus); // Log debug
            return tableRepository.save(existing);
        }
        throw new RuntimeException("Table not found");
    }

    public void delete(String id) {
        tableRepository.deleteById(id);
    }
}
package com.smartwardrobe.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/api/hello")
    public String hello() {
        return "Hello Smart Wardrobe!";
    }

    @GetMapping("/api/status")
    public String status() {
        return "Backend is running";
    }
}
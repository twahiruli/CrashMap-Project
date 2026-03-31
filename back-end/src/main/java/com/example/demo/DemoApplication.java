package com.example.demo;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {

    public static void main(String[] args) {
        // Starts the Spring Boot backend and scans the com.example.demo package tree.
        SpringApplication.run(DemoApplication.class, args);
    }
}

package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class Databaseinit {

    @Bean
    CommandLineRunner initDatabase() {
        return args -> {
            System.out.println("Database initialized with accessibility routes and foot traffic data from data.sql");
        };
    }
}

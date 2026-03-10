package com.crashmap.back_end.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.crashmap.back_end.model.UserAccount;
import com.crashmap.back_end.repo.UserAccountRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class AuthController {

    @Autowired
    private UserAccountRepository userRepo;

    // POST - Register a new user
    @PostMapping("/register")
    public String register(@RequestBody UserAccount user) {

        if (userRepo.existsByEmail(user.getEmail())) {
            return "Email already exists";
        }

        userRepo.save(user);

        return "User registered successfully";
    }

    // POST - Login user
    @PostMapping("/login")
    public String login(@RequestBody UserAccount loginRequest) {

        Optional<UserAccount> existingUser = userRepo.findByEmail(loginRequest.getEmail());

        if (existingUser.isEmpty()) {
            return "User not found";
        }

        UserAccount user = existingUser.get();

        if (!user.getPasswordHash().equals(loginRequest.getPasswordHash())) {
            return "Incorrect password";
        }

        return "Login successful";
    }

    // GET - Retrieve all users
    @GetMapping("/users")
    public List<UserAccount> getAllUsers() {
        return userRepo.findAll();
    }

    // GET - Retrieve user by ID
    @GetMapping("/users/{id}")
    public Optional<UserAccount> getUserById(@PathVariable Long id) {
        return userRepo.findById(id);
    }

    // GET - Retrieve user by email
    @GetMapping("/users/findByEmail")
    public Optional<UserAccount> getUserByEmail(@RequestParam String email) {
        return userRepo.findByEmail(email);
    }

    // DELETE - Delete user by ID
    @DeleteMapping("/users/{id}")
    public String deleteUser(@PathVariable Long id) {

        if (!userRepo.existsById(id)) {
            return "User not found";
        }

        userRepo.deleteById(id);
        return "User deleted successfully";
    }
}
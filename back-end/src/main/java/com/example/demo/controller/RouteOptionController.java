package com.example.demo.controller;

import com.example.demo.model.Location;
import com.example.demo.model.RouteOption;
import com.example.demo.service.RouteService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = "http://localhost:5173")
public class RouteOptionController {

    // The controller passes frontend requests into the service layer.
    private final RouteService routeService;

    public RouteOptionController(RouteService routeService) {
        this.routeService = routeService;
    }

    // Returns all borough/location options for the frontend dropdowns.
    @GetMapping("/locations")
    public List<Location> getLocations() {
        return routeService.getAllLocations();
    }

    // Returns route options between two selected places, with an optional mode filter.
    @GetMapping
    public List<RouteOption> getRoutes(
            @RequestParam String from,
            @RequestParam String to,
            // Mode is optional so the frontend can either show all routes or just one type.
            @RequestParam(required = false) String mode
    ) {
        return routeService.getRoutes(from, to, mode);
    }
}

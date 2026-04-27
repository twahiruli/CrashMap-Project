package com.crashmap.back_end.controller;

import com.crashmap.back_end.model.Route;
import com.crashmap.back_end.repo.RouteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student-routes")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class RouteController {

    private final RouteRepository routeRepository;

    public RouteController(RouteRepository routeRepository) {
        this.routeRepository = routeRepository;
    }

    @GetMapping
    public List<Route> getAllRoutes() {
        return routeRepository.findAll();
    }

    @GetMapping("/{id}")
    public Route getRouteById(@PathVariable Long id) {
        return routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Route createRoute(@RequestBody Route route) {
        return routeRepository.save(route);
    }

    @PutMapping("/{id}")
    public Route updateRoute(@PathVariable Long id, @RequestBody Route updatedRoute) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));
        route.setStartLocation(updatedRoute.getStartLocation());
        route.setDestination(updatedRoute.getDestination());
        route.setPath(updatedRoute.getPath());
        route.setCost(updatedRoute.getCost());
        route.setDistance(updatedRoute.getDistance());
        route.setDuration(updatedRoute.getDuration());
        route.setDescription(updatedRoute.getDescription());
        return routeRepository.save(route);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoute(@PathVariable Long id) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));
        routeRepository.delete(route);
    }
}
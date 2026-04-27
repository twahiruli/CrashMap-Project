package com.crashmap.back_end.controller;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.crashmap.back_end.model.Location;
import com.crashmap.back_end.model.RouteOption;
import com.crashmap.back_end.services.RouteService;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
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
    public ResponseEntity<List<RouteOption>> getRoutes(
            @RequestParam String from,
            @RequestParam String to,
            // Mode is optional so the frontend can either show all routes or just one type.
            @RequestParam(required = false) String mode
    ) {
        validateRouteRequest(from, to);
        return ResponseEntity.ok(routeService.getRoutes(from.trim(), to.trim(), mode));
    }

    private void validateRouteRequest(String from, String to) {
        if (!StringUtils.hasText(from) || !StringUtils.hasText(to)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "from and to parameters are required"
            );
        }

        if (!routeService.locationsExist(from.trim(), to.trim())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid start or destination location"
            );
        }
    }
}


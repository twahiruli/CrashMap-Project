package com.crashmap.back_end.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crashmap.back_end.model.LocationStatus;
import com.crashmap.back_end.model.TouristLocation;
import com.crashmap.back_end.repo.TouristLocationRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class TouristLocationController {

    @Autowired
    private TouristLocationRepository locationRepo;

    @GetMapping("/locations")
    public ResponseEntity<List<TouristLocation>> getApprovedLocations() {
        List<TouristLocation> locations = locationRepo.findByStatus(LocationStatus.APPROVED);
        return ResponseEntity.ok(locations);
    }

    @PostMapping("/locations/suggest")
    public ResponseEntity<?> suggestLocation(@RequestBody TouristLocation location) {

        if (location.getName() == null || location.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Location name is required.");
        }

        if (location.getLatitude() == null || location.getLongitude() == null) {
            return ResponseEntity.badRequest().body("Latitude and longitude are required.");
        }

        boolean exists = locationRepo.existsByNameAndLatitudeAndLongitude(
                location.getName(),
                location.getLatitude(),
                location.getLongitude()
        );

        if (exists) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Location already exists.");
        }

        location.setStatus(LocationStatus.PENDING);
        location.setSourceType("USER_SUBMITTED");

        TouristLocation savedLocation = locationRepo.save(location);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedLocation);
    }

    @GetMapping("/locations/pending")
    public ResponseEntity<List<TouristLocation>> getPendingLocations() {
        List<TouristLocation> pendingLocations = locationRepo.findByStatus(LocationStatus.PENDING);
        return ResponseEntity.ok(pendingLocations);
    }

    @PutMapping("/locations/approve/{id}")
    public ResponseEntity<?> approveLocation(@PathVariable Long id) {
        Optional<TouristLocation> optionalLocation = locationRepo.findById(id);

        if (optionalLocation.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Location not found.");
        }

        TouristLocation location = optionalLocation.get();
        location.setStatus(LocationStatus.APPROVED);

        TouristLocation updatedLocation = locationRepo.save(location);
        return ResponseEntity.ok(updatedLocation);
    }

    @DeleteMapping("/locations/{id}")
    public ResponseEntity<String> deleteLocation(@PathVariable Long id) {
        if (!locationRepo.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Location not found.");
        }

        locationRepo.deleteById(id);
        return ResponseEntity.ok("Location deleted successfully.");
    }
}
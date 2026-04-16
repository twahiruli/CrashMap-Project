package com.crashmap.back_end.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crashmap.back_end.model.TouristLocation;
import com.crashmap.back_end.repo.TouristLocationRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class TouristLocationController {

    @Autowired
    private TouristLocationRepository locationRepo;

    // Get all approved locations to show on map
    @GetMapping("/locations")
    public List<TouristLocation> getApprovedLocations() {
        return locationRepo.findByStatus("APPROVED");
    }

    // User suggests a new tourist location
    @PostMapping("/locations/suggest")
    public Object suggestLocation(@RequestBody TouristLocation location) {

    boolean exists = locationRepo.existsByNameAndLatitudeAndLongitude(
        location.getName(),
        location.getLatitude(),
        location.getLongitude()
    );

    if (exists) {
        return "Location already exists.";
    }

    location.setStatus("PENDING");
    location.setSourceType("USER_SUBMITTED");

    return locationRepo.save(location);
}

    // Admin view pending submissions
    @GetMapping("/locations/pending")
    public List<TouristLocation> getPendingLocations() {
        return locationRepo.findByStatus("PENDING");
    }

    // Admin approves a location
    @PutMapping("/locations/approve/{id}")
    public TouristLocation approveLocation(@PathVariable Long id) {

        TouristLocation location = locationRepo.findById(id).orElseThrow();

        location.setStatus("APPROVED");

        return locationRepo.save(location);
    }

    // Admin deletes a location
    @DeleteMapping("/locations/{id}")
    public void deleteLocation(@PathVariable Long id) {
        locationRepo.deleteById(id);
    }
}
//GET http://localhost:8080/api/locations
//POST http://localhost:8080/api/locations/suggest
//GET http://localhost:8080/api/locations/pending
/*{
  "name": "Demo Location",
  "description": "Test submission for backend demo",
  "category": "Landmark",
  "latitude": 51.5101,
  "longitude": -0.1300
}*/
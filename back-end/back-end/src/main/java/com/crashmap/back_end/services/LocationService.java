package com.crashmap.back_end.services;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.crashmap.back_end.model.Location;
import com.crashmap.back_end.repo.LocationRepository;

@Service
public class LocationService {

    private final LocationRepository locationRepository;

    public LocationService(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    public List<Location> getAllLocations() {
        return locationRepository.findAll();
    }

    public Location getLocation(Long id) {
        return locationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found"));
    }

    public Location createLocation(Location location) {
        if (locationRepository.existsById(location.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Location id already exists");
        }

        return locationRepository.save(location);
    }

    public Location updateLocation(Long id, Location location) {
        if (!locationRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found");
        }

        location.setId(id);
        return locationRepository.save(location);
    }

    public void deleteLocation(Long id) {
        if (!locationRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Location not found");
        }

        locationRepository.deleteById(id);
    }
}


package com.crashmap.back_end.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.TouristLocation;

public interface TouristLocationRepository extends JpaRepository<TouristLocation, Long> {

    List<TouristLocation> findByStatus(String status);

    boolean existsByNameAndLatitudeAndLongitude(
        String name,
        Double latitude,
        Double longitude
    );
}
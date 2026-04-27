package com.crashmap.back_end.repo;


import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.Location;

public interface LocationRepository extends JpaRepository<Location, Long> {
    Optional<Location> findByNameIgnoreCase(String name);
}


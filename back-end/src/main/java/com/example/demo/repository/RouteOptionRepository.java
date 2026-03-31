package com.example.demo.repository;

import com.example.demo.model.RouteOption;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RouteOptionRepository extends JpaRepository<RouteOption, Long> {

    void deleteByStartLocationIdAndEndLocationId(Long startLocationId, Long endLocationId);
}

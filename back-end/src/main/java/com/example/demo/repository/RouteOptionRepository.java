package com.example.demo.repository;

import com.example.demo.model.RouteOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

public interface RouteOptionRepository extends JpaRepository<RouteOption, Long> {

    @Transactional
    void deleteByStartLocationIdAndEndLocationId(Long startLocationId, Long endLocationId);
}

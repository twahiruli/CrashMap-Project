package com.crashmap.back_end.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.Route;

public interface RouteRepository extends JpaRepository<Route, Long> {
}

package com.crashmap.back_end.repo;



import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.crashmap.back_end.model.RouteOption;

public interface RouteOptionRepository extends JpaRepository<RouteOption, Long> {

    @Transactional
    void deleteByStartLocationIdAndEndLocationId(Long startLocationId, Long endLocationId);
}


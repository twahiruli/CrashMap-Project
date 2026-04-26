package com.crashmap.back_end.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.LocationReview;

public interface LocationReviewRepository extends JpaRepository<LocationReview, Long> {
    List<LocationReview> findByLocation_LocationId(Long locationId);
}
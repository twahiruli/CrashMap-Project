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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crashmap.back_end.model.LocationReview;
import com.crashmap.back_end.model.TouristLocation;
import com.crashmap.back_end.repo.LocationReviewRepository;
import com.crashmap.back_end.repo.TouristLocationRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class LocationReviewController {

    @Autowired
    private LocationReviewRepository reviewRepo;

    @Autowired
    private TouristLocationRepository locationRepo;

    // GET all reviews for a specific location
    @GetMapping("/locations/{locationId}/reviews")
    public ResponseEntity<?> getReviewsForLocation(@PathVariable Long locationId) {
        Optional<TouristLocation> location = locationRepo.findById(locationId);

        if (location.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("Location not found.");
        }

        List<LocationReview> reviews = reviewRepo
            .findByLocation_LocationId(locationId);
        return ResponseEntity.ok(reviews);
    }

    // POST a new review for a location
    @PostMapping("/locations/{locationId}/reviews")
    public ResponseEntity<?> addReview(
            @PathVariable Long locationId,
            @RequestBody LocationReview review) {

        Optional<TouristLocation> location = locationRepo.findById(locationId);

        if (location.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("Location not found.");
        }

        if (review.getReviewerName() == null || 
            review.getReviewerName().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                .body("Reviewer name is required.");
        }

        if (review.getComment() == null || 
            review.getComment().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                .body("Comment is required.");
        }

        if (review.getRating() == null || 
            review.getRating() < 1 || review.getRating() > 5) {
            return ResponseEntity.badRequest()
                .body("Rating must be between 1 and 5.");
        }

        review.setLocation(location.get());
        LocationReview saved = reviewRepo.save(review);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // DELETE a review by ID
    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<String> deleteReview(@PathVariable Long reviewId) {
        if (!reviewRepo.existsById(reviewId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("Review not found.");
        }

        reviewRepo.deleteById(reviewId);
        return ResponseEntity.ok("Review deleted successfully.");
    }
}
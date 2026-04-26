package com.crashmap.back_end.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "location_review")
public class LocationReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reviewId;

    @ManyToOne
    @JoinColumn(name = "location_id", nullable = false)
    private TouristLocation location;

    @Column(nullable = false)
    private String reviewerName;

    @Column(nullable = false)
    private String comment;

    @Column(nullable = false)
    private Integer rating; // 1–5

    public LocationReview() {}

    public Long getReviewId() { return reviewId; }
    public TouristLocation getLocation() { return location; }
    public String getReviewerName() { return reviewerName; }
    public String getComment() { return comment; }
    public Integer getRating() { return rating; }

    public void setLocation(TouristLocation location) { this.location = location; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }
    public void setComment(String comment) { this.comment = comment; }
    public void setRating(Integer rating) { this.rating = rating; }
}
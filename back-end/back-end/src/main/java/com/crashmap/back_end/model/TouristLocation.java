package com.crashmap.back_end.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "tourist_location")
public class TouristLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long locationId;

    @Column(nullable = false)
    private String name;

    private String description;

    private String category;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String sourceType; // ADMIN_SEEDED or USER_SUBMITTED

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LocationStatus status; // APPROVED, PENDING, REJECTED

    @ManyToOne
    @JoinColumn(name = "submitted_by_user_id")
    private UserAccount submittedBy;

    @ManyToOne
    @JoinColumn(name = "approved_by_admin_id")
    private UserAccount approvedBy;

    public TouristLocation() {}

    public Long getLocationId() { return locationId; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public String getSourceType() { return sourceType; }
    public LocationStatus getStatus() { return status; }
    public UserAccount getSubmittedBy() { return submittedBy; }
    public UserAccount getApprovedBy() { return approvedBy; }

    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setCategory(String category) { this.category = category; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }
    public void setStatus(LocationStatus status) { this.status = status; }
    public void setSubmittedBy(UserAccount submittedBy) { this.submittedBy = submittedBy; }
    public void setApprovedBy(UserAccount approvedBy) { this.approvedBy = approvedBy; }
}
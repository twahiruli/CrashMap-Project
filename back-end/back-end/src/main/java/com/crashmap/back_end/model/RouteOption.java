package com.crashmap.back_end.model;


import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "route_options")
public class RouteOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // These references link one route result back to the selected start and end boroughs.
    @ManyToOne
    @JoinColumn(name = "start_location_id")
    private Location startLocation;

    @ManyToOne
    @JoinColumn(name = "end_location_id")
    private Location endLocation;

    // Core route information shown to users in the results panel.
    private String mode;
    private String routeSummary;
    private int estimatedDurationMinutes;

    // Accessibility and crowding details used by the UI checkboxes and summary cards.
    private boolean stepFree;
    private boolean wheelchairAccessible;
    private int accessibilityScore;
    private String footTrafficLevel;
    private String notes;
    private String source;
    private boolean rampAvailable;
    private boolean staffAssistance;
    private boolean audioSupport;

    public RouteOption() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Location getStartLocation() {
        return startLocation;
    }

    public void setStartLocation(Location startLocation) {
        this.startLocation = startLocation;
    }

    public Location getEndLocation() {
        return endLocation;
    }

    public void setEndLocation(Location endLocation) {
        this.endLocation = endLocation;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }

    public String getRouteSummary() {
        return routeSummary;
    }

    public void setRouteSummary(String routeSummary) {
        this.routeSummary = routeSummary;
    }

    public int getEstimatedDurationMinutes() {
        return estimatedDurationMinutes;
    }

    public void setEstimatedDurationMinutes(int estimatedDurationMinutes) {
        this.estimatedDurationMinutes = estimatedDurationMinutes;
    }

    public boolean isStepFree() {
        return stepFree;
    }

    public void setStepFree(boolean stepFree) {
        this.stepFree = stepFree;
    }

    public boolean isWheelchairAccessible() {
        return wheelchairAccessible;
    }

    public void setWheelchairAccessible(boolean wheelchairAccessible) {
        this.wheelchairAccessible = wheelchairAccessible;
    }

    public int getAccessibilityScore() {
        return accessibilityScore;
    }

    public void setAccessibilityScore(int accessibilityScore) {
        this.accessibilityScore = accessibilityScore;
    }

    public String getFootTrafficLevel() {
        return footTrafficLevel;
    }

    public void setFootTrafficLevel(String footTrafficLevel) {
        this.footTrafficLevel = footTrafficLevel;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public boolean isRampAvailable() {
        return rampAvailable;
    }

    public void setRampAvailable(boolean rampAvailable) {
        this.rampAvailable = rampAvailable;
    }

    public boolean isStaffAssistance() {
        return staffAssistance;
    }

    public void setStaffAssistance(boolean staffAssistance) {
        this.staffAssistance = staffAssistance;
    }

    public boolean isAudioSupport() {
        return audioSupport;
    }

    public void setAudioSupport(boolean audioSupport) {
        this.audioSupport = audioSupport;
    }
}


package com.example.councilmap.Models;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "accidents")
public class Accident {

    @Id
    private String id;

    @ManyToOne
    @JoinColumn(name = "borough_id")
    private Borough borough;

    @Column(name = "accident_date", nullable = false)
    private LocalDate accidentDate;

    @Column(name = "accident_time")
    private LocalTime accidentTime;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(name = "number_of_vehicles")
    private Integer numberOfVehicles;

    @Column(name = "number_of_casualties")
    private Integer numberOfCasualties;

    public Accident() {}

    public String getId() {
        return id;
    }

    public Borough getBorough() {
        return borough;
    }

    public LocalDate getAccidentDate() {
        return accidentDate;
    }

    public LocalTime getAccidentTime() {
        return accidentTime;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public Integer getNumberOfVehicles() {
        return numberOfVehicles;
    }

    public Integer getNumberOfCasualties() {
        return numberOfCasualties;
    }

    public void setId(String id) {
        this.id = id;
    }

    public void setBorough(Borough borough) {
        this.borough = borough;
    }

    public void setAccidentDate(LocalDate accidentDate) {
        this.accidentDate = accidentDate;
    }

    public void setAccidentTime(LocalTime accidentTime) {
        this.accidentTime = accidentTime;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public void setNumberOfVehicles(Integer numberOfVehicles) {
        this.numberOfVehicles = numberOfVehicles;
    }

    public void setNumberOfCasualties(Integer numberOfCasualties) {
        this.numberOfCasualties = numberOfCasualties;
    }
}
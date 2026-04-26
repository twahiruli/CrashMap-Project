package com.crashmap.back_end.dto;


import java.time.LocalDate;
import java.time.LocalTime;

public class AccidentDTO {

    private String id;
    private String boroughName;    // link by borough name
    private LocalDate accidentDate;
    private LocalTime accidentTime;
    private Double latitude;
    private Double longitude;
    private Integer numberOfVehicles;
    private Integer numberOfCasualties;

    public AccidentDTO() {}

    public AccidentDTO(String id, String boroughName, LocalDate accidentDate, LocalTime accidentTime, Double latitude, Double longitude, Integer numberOfVehicles, Integer numberOfCasualties) {
        this.id = id;
        this.boroughName = boroughName;
        this.accidentDate = accidentDate;
        this.accidentTime = accidentTime;
        this.latitude = latitude;
        this.longitude = longitude;
        this.numberOfVehicles = numberOfVehicles;
        this.numberOfCasualties = numberOfCasualties;
    }

    // Getters
    public String getId() { return id; }
    public String getBoroughName() { return boroughName; }
    public LocalDate getAccidentDate() { return accidentDate; }
    public LocalTime getAccidentTime() { return accidentTime; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Integer getNumberOfVehicles() { return numberOfVehicles; }
    public Integer getNumberOfCasualties() { return numberOfCasualties; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setBoroughName(String boroughName) { this.boroughName = boroughName; }
    public void setAccidentDate(LocalDate accidentDate) { this.accidentDate = accidentDate; }
    public void setAccidentTime(LocalTime accidentTime) { this.accidentTime = accidentTime; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public void setNumberOfVehicles(Integer numberOfVehicles) { this.numberOfVehicles = numberOfVehicles; }
    public void setNumberOfCasualties(Integer numberOfCasualties) { this.numberOfCasualties = numberOfCasualties; }
}

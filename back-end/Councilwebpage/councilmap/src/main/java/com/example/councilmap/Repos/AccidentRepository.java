package com.example.councilmap.Repos;

import com.example.councilmap.Models.Accident;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AccidentRepository extends JpaRepository<Accident, String> {

    List<Accident> findByAccidentDate(LocalDate date);

    List<Accident> findByBorough_Id(Integer boroughId);

}
package com.crashmap.back_end.repo;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.Accident;

public interface AccidentRepository extends JpaRepository<Accident, String> {

    List<Accident> findByAccidentDate(LocalDate date);

    List<Accident> findByBorough_Id(Integer boroughId);

}

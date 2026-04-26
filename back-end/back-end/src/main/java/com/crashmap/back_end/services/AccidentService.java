package com.crashmap.back_end.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.crashmap.back_end.dto.AccidentDTO;
import com.crashmap.back_end.model.Accident;
import com.crashmap.back_end.model.Borough;
import com.crashmap.back_end.repo.AccidentRepository;
import com.crashmap.back_end.repo.BoroughRepository;

@Service
public class AccidentService {

    private final AccidentRepository accidentRepository;
    private final BoroughRepository boroughRepository;

    public AccidentService(AccidentRepository accidentRepository, BoroughRepository boroughRepository) {
        this.accidentRepository = accidentRepository;
        this.boroughRepository = boroughRepository;
    }

    public List<AccidentDTO> getAllAccidents() {
        return accidentRepository.findAll()
                .stream()
                .map(a -> new AccidentDTO(
                        a.getId(),
                        a.getBorough().getName(),
                        a.getAccidentDate(),
                        a.getAccidentTime(),
                        a.getLatitude(),
                        a.getLongitude(),
                        a.getNumberOfVehicles(),
                        a.getNumberOfCasualties()
                ))
                .collect(Collectors.toList());
    }

    public AccidentDTO createAccident(AccidentDTO dto) {
        Borough borough = boroughRepository.findByName(dto.getBoroughName())
                .orElseThrow(() -> new RuntimeException("Borough not found: " + dto.getBoroughName()));

        Accident accident = new Accident();
        accident.setId(dto.getId());
        accident.setBorough(borough);
        accident.setAccidentDate(dto.getAccidentDate());
        accident.setAccidentTime(dto.getAccidentTime());
        accident.setLatitude(dto.getLatitude());
        accident.setLongitude(dto.getLongitude());
        accident.setNumberOfVehicles(dto.getNumberOfVehicles());
        accident.setNumberOfCasualties(dto.getNumberOfCasualties());

        accidentRepository.save(accident);
        return dto;
    }
}


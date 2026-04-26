package com.crashmap.back_end.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crashmap.back_end.dto.AccidentDTO;
import com.crashmap.back_end.services.AccidentService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/accidents")
public class AccidentController {

    private final AccidentService accidentService;

    public AccidentController(AccidentService accidentService) {
        this.accidentService = accidentService;
    }

    @GetMapping
    public List<AccidentDTO> getAllAccidents() {
        return accidentService.getAllAccidents();
    }

    @PostMapping
    public AccidentDTO createAccident(@RequestBody AccidentDTO accidentDTO) {
        return accidentService.createAccident(accidentDTO);
    }
}
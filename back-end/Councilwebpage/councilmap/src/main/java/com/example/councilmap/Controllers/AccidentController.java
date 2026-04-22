package com.example.councilmap.Controllers;

import com.example.councilmap.DTO.AccidentDTO;
import com.example.councilmap.Services.AccidentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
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
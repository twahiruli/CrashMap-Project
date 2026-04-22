package com.example.councilmap.Controllers;

import com.example.councilmap.DTO.BoroughDTO;
import com.example.councilmap.Services.BoroughService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/boroughs")
public class BoroughController {

    private final BoroughService boroughService;

    public BoroughController(BoroughService boroughService) {
        this.boroughService = boroughService;
    }

    @GetMapping
    public List<BoroughDTO> getAllBoroughs() {
        return boroughService.getAllBoroughs();
    }

    @GetMapping("/{id}")
    public BoroughDTO getBoroughById(@PathVariable Integer id) {
        return boroughService.getBoroughById(id);
    }

    @PostMapping
    public BoroughDTO createBorough(@RequestBody BoroughDTO boroughDTO) {
        return boroughService.createBorough(boroughDTO);
    }
}
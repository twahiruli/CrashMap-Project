package com.crashmap.back_end.controller;

import com.crashmap.back_end.dto.BoroughDTO;
import com.crashmap.back_end.services.BoroughService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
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
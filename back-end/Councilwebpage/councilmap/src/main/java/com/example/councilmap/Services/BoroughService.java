package com.example.councilmap.Services;

import com.example.councilmap.DTO.BoroughDTO;
import com.example.councilmap.Models.Borough;
import com.example.councilmap.Repos.BoroughRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BoroughService {

    private final BoroughRepository boroughRepository;

    public BoroughService(BoroughRepository boroughRepository) {
        this.boroughRepository = boroughRepository;
    }

    public List<BoroughDTO> getAllBoroughs() {
        return boroughRepository.findAll()
                .stream()
                .map(b -> new BoroughDTO(b.getName(), b.isInnerLondon()))
                .collect(Collectors.toList());
    }

    public BoroughDTO getBoroughById(Integer id) {
        return boroughRepository.findById(id)
                .map(b -> new BoroughDTO(b.getName(), b.isInnerLondon()))
                .orElse(null);
    }

    public BoroughDTO createBorough(BoroughDTO boroughDTO) {
        if (boroughRepository.existsByName(boroughDTO.getName())) {
            throw new RuntimeException("Borough already exists: " + boroughDTO.getName());
        }
        Borough borough = new Borough(boroughDTO.getName(), boroughDTO.isInnerLondon());
        boroughRepository.save(borough);
        return boroughDTO;
    }
}

package com.crashmap.back_end.services;


import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.crashmap.back_end.dto.BoroughDTO;
import com.crashmap.back_end.model.Borough;
import com.crashmap.back_end.repo.BoroughRepository;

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


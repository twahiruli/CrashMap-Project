package com.example.councilmap.Repos;

import com.example.councilmap.Models.Borough;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BoroughRepository extends JpaRepository<Borough, Integer> {

    Optional<Borough> findByName(String name);
    boolean existsByName(String name);

}
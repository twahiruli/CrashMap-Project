package com.crashmap.back_end.repo;


import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.Borough;

public interface BoroughRepository extends JpaRepository<Borough, Integer> {

    Optional<Borough> findByName(String name);
    boolean existsByName(String name);

}

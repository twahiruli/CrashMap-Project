package com.crashmap.back_end.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.crashmap.back_end.model.UserAccount;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {

    Optional<UserAccount> findByEmail(String email);

    boolean existsByEmail(String email);
}
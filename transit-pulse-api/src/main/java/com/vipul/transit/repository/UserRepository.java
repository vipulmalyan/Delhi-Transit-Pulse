package com.vipul.transit.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.vipul.transit.model.UserEntity;

public interface UserRepository
        extends JpaRepository<UserEntity, UUID> {

    Optional<UserEntity>
    findByKeycloakId(String keycloakId);
}
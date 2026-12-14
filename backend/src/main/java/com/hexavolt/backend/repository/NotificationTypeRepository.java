
package com.hexavolt.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hexavolt.backend.entity.NotificationType;

public interface NotificationTypeRepository
        extends JpaRepository<NotificationType, Long> {

    Optional<NotificationType> findByLabel(String label);
}


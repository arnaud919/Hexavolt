package com.hexavolt.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hexavolt.backend.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

  long countByUserIdAndSeenFalse(Long userId);

  Optional<Notification> findByIdAndUserId(
      Long notificationId,
      Long userId);

  List<Notification> findByUserIdOrderByTimestampDesc(Long userId);

  List<Notification> findByUserIdAndSeenFalse(Long userId);
}

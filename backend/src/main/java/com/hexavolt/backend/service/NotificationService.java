
package com.hexavolt.backend.service;

import java.util.List;

import com.hexavolt.backend.dto.NotificationResponseDTO;
import com.hexavolt.backend.entity.User;

public interface NotificationService {

    void createNotification(
            User recipient,
            String typeLabel,
            String message);

    long countUnreadNotifications(User user);

    List<NotificationResponseDTO> getMyNotifications(Long userId);

    void markAsRead(Long notificationId, Long userId);

    void markAllAsRead(Long userId);

}

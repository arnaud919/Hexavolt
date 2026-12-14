
package com.hexavolt.backend.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hexavolt.backend.dto.NotificationResponseDTO;
import com.hexavolt.backend.entity.Notification;
import com.hexavolt.backend.entity.NotificationType;
import com.hexavolt.backend.entity.User;
import com.hexavolt.backend.exception.ResourceNotFoundException;
import com.hexavolt.backend.repository.NotificationRepository;
import com.hexavolt.backend.repository.NotificationTypeRepository;
import com.hexavolt.backend.service.NotificationService;
import com.hexavolt.backend.service.event.NotificationCreatedEvent;
import com.hexavolt.backend.service.event.NotificationReadEvent;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepo;
    private final NotificationTypeRepository notificationTypeRepo;
    private final ApplicationEventPublisher eventPublisher;

    public NotificationServiceImpl(
            NotificationRepository notificationRepo,
            NotificationTypeRepository notificationTypeRepo,
            ApplicationEventPublisher eventPublisher) {

        this.notificationRepo = notificationRepo;
        this.notificationTypeRepo = notificationTypeRepo;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public void createNotification(
            User recipient,
            String typeLabel,
            String message) {

        NotificationType type = notificationTypeRepo
                .findByLabel(typeLabel)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Type de notification introuvable : " + typeLabel));

        Notification notification = new Notification();

        notification.setMessage(message);
        notification.setSeen(false);
        notification.setTimestamp(LocalDateTime.now());
        notification.setUser(recipient);
        notification.setType(type);

        notificationRepo.save(notification);

        eventPublisher.publishEvent(
                new NotificationCreatedEvent(recipient.getId()));
    }

    @Override
    public long countUnreadNotifications(User user) {
        return notificationRepo.countByUserIdAndSeenFalse(user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponseDTO> getMyNotifications(Long userId) {

        return notificationRepo
                .findByUserIdOrderByTimestampDesc(userId)
                .stream()
                .map(notification -> new NotificationResponseDTO(
                        notification.getId(),
                        notification.getMessage(),
                        notification.getSeen(),
                        notification.getTimestamp(),
                        notification.getType().getLabel()))
                .toList();
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId, Long userId) {

        Notification notification = notificationRepo
                .findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Notification introuvable."));

        if (Boolean.FALSE.equals(notification.getSeen())) {
            notification.setSeen(true);

            eventPublisher.publishEvent(
                    new NotificationReadEvent(userId));
        }
    }

    @Override
    @Transactional
    public void markAllAsRead(Long userId) {

        List<Notification> notifications = notificationRepo
                .findByUserIdAndSeenFalse(userId);

        if (notifications.isEmpty()) {
            return;
        }

        for (Notification notification : notifications) {
            notification.setSeen(true);
        }

        eventPublisher.publishEvent(
                new NotificationReadEvent(userId));
    }

}

package com.hexavolt.backend.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.hexavolt.backend.dto.NotificationResponseDTO;
import com.hexavolt.backend.entity.User;
import com.hexavolt.backend.exception.ResourceNotFoundException;
import com.hexavolt.backend.repository.UserRepository;
import com.hexavolt.backend.service.NotificationService;
import com.hexavolt.backend.service.NotificationSseService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final NotificationSseService notificationSseService;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository,
            NotificationSseService notificationSseService) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.notificationSseService = notificationSseService;
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(Principal principal) {

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Utilisateur introuvable."));

        long count = notificationService.countUnreadNotifications(user);

        return Map.of("count", count);
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(Principal principal) {

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Utilisateur introuvable."));

        return notificationSseService.subscribe(user.getId());
    }

    @GetMapping
    public List<NotificationResponseDTO> getMyNotifications(
            Principal principal) {

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Utilisateur introuvable."));

        return notificationService.getMyNotifications(user.getId());
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable Long id,
            Principal principal) {

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Utilisateur introuvable."));

        notificationService.markAsRead(id, user.getId());

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(
            Principal principal) {

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Utilisateur introuvable."));

        notificationService.markAllAsRead(user.getId());

        return ResponseEntity.noContent().build();
    }

}

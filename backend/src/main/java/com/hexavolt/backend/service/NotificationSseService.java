
package com.hexavolt.backend.service;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.hexavolt.backend.service.event.NotificationCreatedEvent;
import com.hexavolt.backend.service.event.NotificationReadEvent;

@Service
public class NotificationSseService {

    private final ConcurrentHashMap<Long, CopyOnWriteArrayList<SseEmitter>> emitters = new ConcurrentHashMap<>();

    public SseEmitter subscribe(Long userId) {
        SseEmitter emitter = new SseEmitter(0L);

        emitters.computeIfAbsent(
                userId,
                id -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeEmitter(userId, emitter));
        emitter.onTimeout(() -> removeEmitter(userId, emitter));
        emitter.onError(error -> removeEmitter(userId, emitter));

        try {
            emitter.send(
                    SseEmitter.event()
                            .name("connected")
                            .data("ready"));
        } catch (IOException | IllegalStateException exception) {
            removeEmitter(userId, emitter);
            emitter.complete();
        }

        return emitter;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onNotificationCreated(NotificationCreatedEvent event) {
        notifyUser(event.userId());
    }

    private void notifyUser(Long userId) {
        var userEmitters = emitters.get(userId);

        System.out.println(
                "Connexions SSE pour utilisateur " + userId + " : "
                        + (userEmitters == null ? 0 : userEmitters.size()));

        if (userEmitters == null) {
            return;
        }

        for (SseEmitter emitter : userEmitters) {
            try {
                emitter.send(
                        SseEmitter.event()
                                .name("notification")
                                .data("updated"));
            } catch (IOException | IllegalStateException exception) {
                removeEmitter(userId, emitter);
                emitter.complete();
            }
        }
    }

    private void removeEmitter(Long userId, SseEmitter emitter) {
        emitters.computeIfPresent(userId, (id, userEmitters) -> {
            userEmitters.remove(emitter);
            return userEmitters.isEmpty() ? null : userEmitters;
        });
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onNotificationRead(NotificationReadEvent event) {
        notifyUser(event.userId());
    }

}

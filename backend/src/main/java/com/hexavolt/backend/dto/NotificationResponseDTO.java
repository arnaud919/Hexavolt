
package com.hexavolt.backend.dto;

import java.time.LocalDateTime;

public record NotificationResponseDTO(
        Long id,
        String message,
        boolean seen,
        LocalDateTime timestamp,
        String type
) {
}


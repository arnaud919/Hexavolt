
package com.hexavolt.backend.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.hexavolt.backend.dto.MyReservationResponseDTO;
import com.hexavolt.backend.dto.OwnerReservationResponseDTO;
import com.hexavolt.backend.dto.ReservationCreateDTO;
import com.hexavolt.backend.entity.User;
import com.hexavolt.backend.exception.ResourceNotFoundException;
import com.hexavolt.backend.repository.UserRepository;
import com.hexavolt.backend.service.ReservationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

        private final ReservationService reservationService;
        private final UserRepository userRepository;

        public ReservationController(
                        ReservationService reservationService,
                        UserRepository userRepository) {
                this.reservationService = reservationService;
                this.userRepository = userRepository;
        }

        @PostMapping
        public ResponseEntity<Void> createReservation(
                        @Valid @RequestBody ReservationCreateDTO dto) {

                reservationService.createReservation(dto);
                return ResponseEntity.status(HttpStatus.CREATED).build();
        }

        @GetMapping("/owner/pending")
        public List<OwnerReservationResponseDTO> getReservationsToProcess(
                        Principal principal) {

                return reservationService.getReservationsToProcess(
                                getCurrentUser(principal));
        }

        @PatchMapping("/{id}/confirm")
        public ResponseEntity<Void> confirmReservation(
                        @PathVariable Long id,
                        Principal principal) {

                reservationService.confirmReservation(
                                id, getCurrentUser(principal));

                return ResponseEntity.noContent().build();
        }

        @PatchMapping("/{id}/reject")
        public ResponseEntity<Void> rejectReservation(
                        @PathVariable Long id,
                        Principal principal) {

                reservationService.rejectReservation(
                                id, getCurrentUser(principal));

                return ResponseEntity.noContent().build();
        }

        private User getCurrentUser(Principal principal) {
                return userRepository.findByEmail(principal.getName())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Utilisateur introuvable."));
        }

        @PatchMapping("/{id}/cancel")
        public ResponseEntity<Void> cancelReservation(
                        @PathVariable Long id,
                        Principal principal) {

                User user = userRepository.findByEmail(principal.getName())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Utilisateur introuvable."));

                reservationService.cancelReservation(id, user);

                return ResponseEntity.noContent().build();
        }

        @GetMapping("/me")
        public List<MyReservationResponseDTO> getMyReservations(
                        Principal principal) {

                return reservationService.getMyReservations(
                                getCurrentUser(principal));
        }

        @GetMapping("/owner/processed")
        public List<OwnerReservationResponseDTO> getProcessedReservations(
                        Principal principal) {

                return reservationService.getProcessedReservations(
                                getCurrentUser(principal));
        }

}

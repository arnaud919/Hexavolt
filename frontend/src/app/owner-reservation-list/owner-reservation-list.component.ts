
import { Component, Input, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';

import { OwnerReservation } from '../models/owner-reservation';
import { ReservationService } from '../services/reservation.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-owner-reservation-list',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './owner-reservation-list.component.html',
  styleUrl: './owner-reservation-list.component.css'
})
export class OwnerReservationListComponent implements OnInit {

  reservations: OwnerReservation[] = [];

  isLoading = true;
  processingReservationId: number | null = null;

  errorMessage = '';
  successMessage = '';
  @Input() preview = false;

  constructor(
    private readonly reservationService: ReservationService
  ) { }

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.reservationService.getReservationsToProcess().subscribe({
      next: reservations => {
        this.reservations = reservations;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage =
          'Impossible de charger les demandes de réservation.';
        this.isLoading = false;
      }
    });
  }

  confirmReservation(reservationId: number): void {
    if (this.processingReservationId !== null) {
      return;
    }

    this.processingReservationId = reservationId;
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService.confirmReservation(reservationId).subscribe({
      next: () => {
        this.removeReservation(reservationId);
        this.successMessage = 'La réservation a été confirmée.';
        this.processingReservationId = null;
      },
      error: () => {
        this.errorMessage =
          'Impossible de confirmer cette réservation.';
        this.processingReservationId = null;
      }
    });
  }

  rejectReservation(reservationId: number): void {
    if (this.processingReservationId !== null) {
      return;
    }

    this.processingReservationId = reservationId;
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService.rejectReservation(reservationId).subscribe({
      next: () => {
        this.removeReservation(reservationId);
        this.successMessage = 'La réservation a été refusée.';
        this.processingReservationId = null;
      },
      error: () => {
        this.errorMessage =
          'Impossible de refuser cette réservation.';
        this.processingReservationId = null;
      }
    });
  }

  private removeReservation(reservationId: number): void {
    this.reservations = this.reservations.filter(
      reservation => reservation.reservationId !== reservationId
    );
  }

  get displayedReservations(): OwnerReservation[] {
    return this.preview
      ? this.reservations.slice(0, 3)
      : this.reservations;
  }
}

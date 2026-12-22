
import { Component, Input, OnInit } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';

import { OwnerReservation } from '../models/owner-reservation';
import { ReservationService } from '../services/reservation.service';
import { ProfileLayoutComponent } from '../layout/profile-layout/profile-layout.component';

@Component({
  selector: 'app-owner-processed-reservation-list',
  standalone: true,
  imports: [DatePipe, NgTemplateOutlet, ProfileLayoutComponent],
  templateUrl: './owner-processed-reservation-list.component.html',
  styleUrl: './owner-processed-reservation-list.component.css'
})
export class OwnerProcessedReservationListComponent implements OnInit {

  @Input() preview = false;

  reservations: OwnerReservation[] = [];

  isLoading = true;
  cancellingReservationId: number | null = null;

  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.reservationService.getProcessedReservations().subscribe({
      next: reservations => {
        this.reservations = reservations;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage =
          'Impossible de charger les demandes traitées.';
        this.isLoading = false;
      }
    });
  }

  get displayedReservations(): OwnerReservation[] {
    return this.preview
      ? this.reservations.slice(0, 3)
      : this.reservations;
  }

  canCancel(reservation: OwnerReservation): boolean {
    const startDate = new Date(reservation.startDateTime);

    return reservation.status === 'CONFIRMEE'
      && !Number.isNaN(startDate.getTime())
      && startDate.getTime() > Date.now();
  }

  cancelReservation(reservation: OwnerReservation): void {
    if (
      !this.canCancel(reservation) ||
      this.cancellingReservationId !== null
    ) {
      return;
    }

    const confirmed = window.confirm(
      'Voulez-vous vraiment annuler cette réservation ?'
    );

    if (!confirmed) {
      return;
    }

    this.cancellingReservationId = reservation.reservationId;
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService
      .cancelReservation(reservation.reservationId)
      .subscribe({
        next: () => {
          this.reservations = this.reservations.map(item =>
            item.reservationId === reservation.reservationId
              ? { ...item, status: 'ANNULEE' }
              : item
          );

          this.successMessage =
            'La réservation a bien été annulée.';

          this.cancellingReservationId = null;
        },
        error: () => {
          this.errorMessage =
            "Impossible d'annuler cette réservation.";

          this.cancellingReservationId = null;
        }
      });
  }
}



import { Component, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { MyReservation } from '../models/my-reservation';
import { ReservationService } from '../services/reservation.service';

@Component({
  selector: 'app-my-reservation-detail',
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './my-reservation-detail.component.html',
  styleUrl: './my-reservation-detail.component.css'
})
export class MyReservationDetailComponent implements OnInit {

  reservation: MyReservation | null = null;

  isLoading = true;
  isCancelling = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadReservation();
  }

  loadReservation(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(id) || id <= 0) {
      this.errorMessage = 'Identifiant de réservation invalide.';
      this.isLoading = false;
      return;
    }

    this.reservationService.getMyReservations().subscribe({
      next: reservations => {
        this.reservation = reservations.find(
          reservation => reservation.reservationId === id
        ) ?? null;

        if (!this.reservation) {
          this.errorMessage = 'Réservation introuvable.';
        }

        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger la réservation.';
        this.isLoading = false;
      }
    });
  }

  get canCancel(): boolean {
    if (!this.reservation) {
      return false;
    }

    const validStatus =
      this.reservation.status === 'EN_ATTENTE' ||
      this.reservation.status === 'CONFIRMEE';

    const startDate = new Date(this.reservation.startDateTime);

    return validStatus &&
      !Number.isNaN(startDate.getTime()) &&
      startDate.getTime() > Date.now();
  }

  cancelReservation(): void {
    if (!this.reservation || !this.canCancel || this.isCancelling) {
      return;
    }

    const confirmed = window.confirm(
      'Voulez-vous vraiment annuler cette réservation ?'
    );

    if (!confirmed) {
      return;
    }

    this.isCancelling = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.reservationService
      .cancelReservation(this.reservation.reservationId)
      .subscribe({
        next: () => {
          if (this.reservation) {
            this.reservation = {
              ...this.reservation,
              status: 'ANNULEE'
            };
          }

          this.successMessage = 'La réservation a bien été annulée.';
          this.isCancelling = false;
        },
        error: () => {
          this.errorMessage =
            "Impossible d'annuler cette réservation.";
          this.isCancelling = false;
        }
      });
  }
}

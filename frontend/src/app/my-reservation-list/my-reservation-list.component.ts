
import { Component, Input, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ReservationService } from '../services/reservation.service';
import { MyReservation } from '../models/my-reservation';

@Component({
  selector: 'app-my-reservation-list',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './my-reservation-list.component.html',
  styleUrl: './my-reservation-list.component.css'
})
export class MyReservationListComponent implements OnInit {

  @Input() preview = false;
  @Input() showPast = false;

  reservations: MyReservation[] = [];

  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.reservationService.getMyReservations().subscribe({
      next: reservations => {
        this.reservations = reservations;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage =
          'Impossible de récupérer vos réservations.';
        this.isLoading = false;
      }
    });
  }

  get displayedReservations(): MyReservation[] {
    const now = Date.now();

    const filteredReservations = this.reservations.filter(
      reservation => {
        const endTime =
          new Date(reservation.endDateTime).getTime();

        const isCurrent =
          ['EN_ATTENTE', 'CONFIRMEE'].includes(
            reservation.status
          ) && endTime > now;

        return this.showPast ? !isCurrent : isCurrent;
      }
    );

    return this.preview
      ? filteredReservations.slice(0, 3)
      : filteredReservations;
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'EN_ATTENTE':
        return 'En attente';
      case 'CONFIRMEE':
        return 'Confirmée';
      case 'ANNULEE':
        return 'Annulée';
      case 'REFUSEE':
        return 'Refusée';
      case 'TERMINEE':
        return 'Terminée';
      case 'EXPIREE':
        return 'Expirée';
      case 'ABSENCE':
        return 'Absence';
      default:
        return status;
    }
  }
}

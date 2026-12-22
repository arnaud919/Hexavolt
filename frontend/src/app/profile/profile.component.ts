
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../services/auth.service';
import { LocationService } from '../services/location.service';
import { ChargingStationService } from '../services/charging-station.service';
import { ReservationService } from '../services/reservation.service';

import { ChargingStation } from '../models/charging-station';
import { OwnerReservation } from '../models/owner-reservation';

import { OwnerProcessedReservationListComponent } from '../owner-processed-reservation-list/owner-processed-reservation-list.component';
import { MyReservationListComponent } from '../my-reservation-list/my-reservation-list.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, CommonModule, OwnerProcessedReservationListComponent, MyReservationListComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  readonly profile;

  readonly locations = signal<any[] | null>(null);
  readonly stationsPreview = signal<ChargingStation[] | null>(null);
  readonly reservationsToProcessPreview =
    signal<OwnerReservation[] | null>(null);

  readonly processingReservationId = signal<number | null>(null);

  reservationError = '';
  reservationSuccess = '';

  constructor(
    private readonly authService: AuthService,
    private readonly locationService: LocationService,
    private readonly stationService: ChargingStationService,
    private readonly reservationService: ReservationService
  ) {
    this.profile = this.authService.currentUser;
  }

  ngOnInit(): void {
    this.loadLocations();
    this.loadStationsPreview();
    this.loadReservationsToProcessPreview();
  }

  private loadLocations(): void {
    this.locationService.getMyLocations().subscribe({
      next: locations => {
        this.locations.set(locations);
      },
      error: err => {
        console.error('Erreur chargement lieux', err);
        this.locations.set([]);
      }
    });
  }

  private loadStationsPreview(): void {
    this.stationService.getMyStations().subscribe({
      next: chargingStations => {
        this.stationsPreview.set(chargingStations.slice(0, 3));
      },
      error: err => {
        console.error('Erreur chargement bornes', err);
        this.stationsPreview.set([]);
      }
    });
  }

  private loadReservationsToProcessPreview(): void {
    this.reservationService.getReservationsToProcess().subscribe({
      next: reservations => {
        this.reservationsToProcessPreview.set(reservations.slice(0, 3));
      },
      error: err => {
        console.error('Erreur chargement demandes', err);
        this.reservationsToProcessPreview.set([]);
        this.reservationError =
          'Impossible de charger les demandes de réservation.';
      }
    });
  }

  confirmReservation(reservationId: number): void {
    this.processReservation(reservationId, true);
  }

  rejectReservation(reservationId: number): void {
    this.processReservation(reservationId, false);
  }

  private processReservation(
    reservationId: number,
    confirm: boolean
  ): void {
    if (this.processingReservationId() !== null) {
      return;
    }

    this.processingReservationId.set(reservationId);
    this.reservationError = '';
    this.reservationSuccess = '';

    const request = confirm
      ? this.reservationService.confirmReservation(reservationId)
      : this.reservationService.rejectReservation(reservationId);

    request.subscribe({
      next: () => {
        this.reservationSuccess = confirm
          ? 'La réservation a été confirmée.'
          : 'La réservation a été refusée.';

        this.processingReservationId.set(null);
        this.loadReservationsToProcessPreview();
      },
      error: () => {
        this.reservationError =
          'Impossible de traiter cette réservation.';
        this.processingReservationId.set(null);
      }
    });
  }
}

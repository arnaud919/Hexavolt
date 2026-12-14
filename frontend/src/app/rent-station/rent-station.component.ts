
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AvailabilityCalendarComponent } from './availability-calendar/availability-calendar.component';
import { ReservationSlotSelection } from '../models/reservation-slot-selection';
import { ChargingStationPublicDetail } from '../models/charging-station-public-detail';
import { ChargingStationService } from '../services/charging-station.service';
import { CurrencyPipe } from '@angular/common';
import { ReservationService } from '../services/reservation.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-rent-station',
  standalone: true,
  imports: [RouterLink, AvailabilityCalendarComponent, CurrencyPipe],
  templateUrl: './rent-station.component.html',
  styleUrl: './rent-station.component.css'
})
export class RentStationComponent implements OnInit {

  @ViewChild(AvailabilityCalendarComponent)
  calendarComponent?: AvailabilityCalendarComponent;

  stationId = 0;
  selectedSlot: ReservationSlotSelection | null = null;
  chargingStation: ChargingStationPublicDetail | null = null;
  stationError = '';
  isSubmitting = false;
  reservationSuccess = '';
  reservationError = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly chargingStationService: ChargingStationService,
    private readonly reservationService: ReservationService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('borneId')
      ?? this.route.snapshot.paramMap.get('id');

    this.stationId = id !== null ? Number(id) : 0;

    if (!Number.isInteger(this.stationId) || this.stationId <= 0) {
      return;
    }

    this.chargingStationService
      .getPublicChargingStationById(this.stationId)
      .subscribe({
        next: station => {
          this.chargingStation = station;
        },
        error: () => {
          this.stationError =
            'Impossible de récupérer les informations de la borne.';
        }
      });
  }

  onSlotSelected(
    slot: ReservationSlotSelection | null
  ): void {
    this.selectedSlot = slot;
    this.reservationSuccess = '';
    this.reservationError = '';
  }

  clearSelection(): void {
    this.calendarComponent?.clearSelection();
  }

  getSelectedDuration(): string {
    if (!this.selectedSlot) {
      return '';
    }

    const start = new Date(this.selectedSlot.startDateTime);
    const end = new Date(this.selectedSlot.endDateTime);

    const minutes =
      (end.getTime() - start.getTime()) / 60000;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours} h ${String(remainingMinutes).padStart(2, '0')}`;
  }

  getSelectedDate(): string {
    if (!this.selectedSlot) {
      return '';
    }

    const date = new Date(this.selectedSlot.startDateTime);

    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  getSelectedHours(): string {
    if (!this.selectedSlot) {
      return '';
    }

    const start = this.selectedSlot.startDateTime.slice(11, 16);
    const end = this.selectedSlot.endDateTime.slice(11, 16);

    return `${start} – ${end}`;
  }

  getEstimatedAmount(): number {
    if (!this.selectedSlot || !this.chargingStation) {
      return 0;
    }

    const start = new Date(this.selectedSlot.startDateTime);
    const end = new Date(this.selectedSlot.endDateTime);

    const durationHours =
      (end.getTime() - start.getTime()) / 3600000;

    return Math.round(
      durationHours * this.chargingStation.hourlyRate * 100
    ) / 100;
  }


  confirmReservation(): void {
    if (
      !this.selectedSlot ||
      !this.chargingStation ||
      this.isSubmitting ||
      this.reservationSuccess
    ) {
      return;
    }

    this.reservationError = '';
    this.isSubmitting = true;

    const payload = {
      chargingStationId: this.chargingStation.id,
      startDateTime: this.selectedSlot.startDateTime,
      endDateTime: this.selectedSlot.endDateTime
    };

    this.reservationService.createReservation(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.reservationSuccess =
          'Votre demande de réservation a bien été envoyée. '
          + 'Elle est en attente de confirmation du propriétaire.';
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.reservationError =
          typeof error.error?.message === 'string'
            ? error.error.message
            : "Impossible d'enregistrer votre réservation.";
      }
    });
  }

}

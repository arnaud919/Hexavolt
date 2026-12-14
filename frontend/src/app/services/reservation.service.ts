
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { MyReservation } from '../models/my-reservation';
import { AvailableSlot } from '../models/available-slot';
import { ReservationCreate } from '../models/reservation-create';
import { OwnerReservation } from '../models/owner-reservation';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  constructor(private readonly http: HttpClient) { }

  private readonly apiUrl = '/api/reservations';

  getMyReservations(): Observable<MyReservation[]> {
    return this.http.get<MyReservation[]>(
      `${this.apiUrl}/me`,
      { withCredentials: true }
    );
  }

  getAvailableSlots(
    stationId: number,
    date: string
  ): Observable<AvailableSlot[]> {
    const params = new HttpParams().set('date', date);

    return this.http.get<AvailableSlot[]>(
      `/api/public/stations/${stationId}/availability`,
      { params }
    );
  }

  createReservation(payload: ReservationCreate): Observable<void> {
    return this.http.post<void>(
      this.apiUrl,
      payload,
      { withCredentials: true }
    );
  }


  getReservationsToProcess(): Observable<OwnerReservation[]> {
    return this.http.get<OwnerReservation[]>(
      '/api/reservations/owner/pending',
      { withCredentials: true }
    );
  }

  confirmReservation(reservationId: number): Observable<void> {
    return this.http.patch<void>(
      `/api/reservations/${reservationId}/confirm`,
      {},
      { withCredentials: true }
    );
  }

  rejectReservation(reservationId: number): Observable<void> {
    return this.http.patch<void>(
      `/api/reservations/${reservationId}/reject`,
      {},
      { withCredentials: true }
    );
  }


cancelReservation(reservationId: number): Observable<void> {
  return this.http.patch<void>(
    `/api/reservations/${reservationId}/cancel`,
    {},
    { withCredentials: true }
  );
}


}


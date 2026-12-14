
export interface OwnerReservation {
  reservationId: number;
  startDateTime: string;
  endDateTime: string;
  status: string;
  chargingStationId: number;
  chargingStationName: string;
  reservingUserId: number;
  reservingUserEmail: string;
}


import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ProfileLayoutComponent } from '../layout/profile-layout/profile-layout.component';
import { MyReservationListComponent } from '../my-reservation-list/my-reservation-list.component';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [
    ProfileLayoutComponent,
    MyReservationListComponent
  ],
  templateUrl: './my-reservations.component.html',
  styleUrl: './my-reservations.component.css'
})
export class MyReservationsComponent {

  constructor(
    private readonly route: ActivatedRoute
  ) {}

  get showPastReservations(): boolean {
    return this.route.snapshot.data['showPast'] === true;
  }
}

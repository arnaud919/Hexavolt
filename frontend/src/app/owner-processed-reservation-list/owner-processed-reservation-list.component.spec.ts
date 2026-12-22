import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerProcessedReservationListComponent } from './owner-processed-reservation-list.component';

describe('OwnerProcessedReservationListComponent', () => {
  let component: OwnerProcessedReservationListComponent;
  let fixture: ComponentFixture<OwnerProcessedReservationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerProcessedReservationListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OwnerProcessedReservationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

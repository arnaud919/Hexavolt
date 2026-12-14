import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyNotificationListComponent } from './my-notification-list.component';

describe('MyNotificationListComponent', () => {
  let component: MyNotificationListComponent;
  let fixture: ComponentFixture<MyNotificationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyNotificationListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyNotificationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

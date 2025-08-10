import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetBookingsDetailsComponent } from './get-bookings-details.component';

describe('GetBookingsDetailsComponent', () => {
  let component: GetBookingsDetailsComponent;
  let fixture: ComponentFixture<GetBookingsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GetBookingsDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetBookingsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

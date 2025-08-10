import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailsBookingsComponent } from './details-bookings.component';

describe('DetailsBookingsComponent', () => {
  let component: DetailsBookingsComponent;
  let fixture: ComponentFixture<DetailsBookingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailsBookingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailsBookingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

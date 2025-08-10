import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSidebarUserComponent } from './admin-sidebar-user.component';

describe('AdminSidebarUserComponent', () => {
  let component: AdminSidebarUserComponent;
  let fixture: ComponentFixture<AdminSidebarUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSidebarUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSidebarUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

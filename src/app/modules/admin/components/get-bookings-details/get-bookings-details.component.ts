import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-get-bookings-details',
  templateUrl: './get-bookings-details.component.html',
  styleUrl: './get-bookings-details.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
  ]
})
export class GetBookingsDetailsComponent implements OnInit {

  bookingId!: number;
  booking: any;
  car: any; // để lưu thông tin chi tiết của xe


  constructor(
    private route: ActivatedRoute,
    private adminService: AdminService
  ) {}

  ngOnInit() {
    this.bookingId = Number(this.route.snapshot.paramMap.get('bookingId'));
    this.getBookingDetail();
    
  }

getBookingDetail() {
  this.adminService.getBookingById(this.bookingId).subscribe({
    next: (res) => {
      this.booking = res;
      console.log("bookingdata", res)
      // ✅ Sau khi có đơn booking, gọi tiếp API để lấy chi tiết xe
      if (res.carId) {
        this.adminService.getCarById(res.carId).subscribe({
          next: (carRes) => {
            this.car = carRes;
          },
          error: (err) => {
            console.error("Lỗi khi lấy thông tin xe:", err);
          }
        });
      }
    },
    error: (err) => {
      console.error("Lỗi khi lấy thông tin đơn đặt:", err);
    }
  });
}


  approveCancel() {
    this.adminService.approveCancelBooking(this.bookingId).subscribe({
      next: () => {
        alert('Duyệt hủy thành công!');
      },
      error: (err) => {
        console.error("Duyệt hủy thất bại:", err);
      }
    });
  }

}

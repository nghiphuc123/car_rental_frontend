import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { CommonModule, Location } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-details-bookings',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule
  ],
  templateUrl: './details-bookings.component.html',
  styleUrls: ['./details-bookings.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DetailsBookingsComponent {

  booking: any;
  carDetails: any;  // Thêm biến để lưu thông tin xe
  isLoading = true;
  bookingId!: number;
  carImage: string | undefined;  // Biến để lưu hình ảnh chuyển đổi thành Base64
    isSpinning = true;

  constructor(
    private route: ActivatedRoute,
    private service: CustomerService,
    private location: Location
  ) {}

  ngOnInit(): void {
    const bookingId = this.route.snapshot.paramMap.get('id');
    if (bookingId && !isNaN(Number(bookingId))) {
      this.bookingId = Number(bookingId); // Convert string to number
      console.log(this.bookingId); // Kiểm tra bookingId
      this.getBookingDetails(this.bookingId); // Gọi hàm với bookingId là kiểu number
    } else {
      console.error('Invalid booking ID');
    }
  }

  getBookingDetails(bookingId: number): void {
    this.service.getBookingsByUserId().subscribe(
      (res: any[]) => {
        const foundBooking = res.find(b => b.id === bookingId || b.bookingId === bookingId);
        if (foundBooking) {
          this.booking = foundBooking;
          // Sau khi lấy booking, gọi API lấy thông tin xe
          this.getCarDetails(foundBooking.carId); 
        } else {
          console.error('Không tìm thấy booking với ID:', bookingId);
        }
        this.isLoading = false;
      },
      (err) => {
        console.error('Lỗi khi gọi API getBookingsByUserId:', err);
        this.isLoading = false;
      }
    );
  }

  // Hàm lấy thông tin xe
  getCarDetails(carId: number): void {
    this.service.getCarById(carId).subscribe(
      (res) => {
        console.log('hinh anh', res);
        this.carDetails = res;
        if (res.returnedImage) {
          this.carImage = 'data:image/jpeg;base64,' + res.returnedImage;
        }
      },
      (err) => {
        console.error('Lỗi khi gọi API getCarById:', err);
      }
    );
  }

    goBack(): void {
    this.location.back();
  }

  arrayBufferToBase64(buffer: Uint8Array): string {
    const binary = String.fromCharCode.apply(null, Array.from(buffer));  // Chuyển Uint8Array thành mảng number[]
    return window.btoa(binary);
  }

  cancelBooking(bookingId: number) {
    if (confirm('Bạn có chắc muốn hủy đơn đặt xe này không?')) {
      this.isSpinning = true;

      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const userId = user?.id;
      const email = user?.email || 'nghipro1417@gmail.com'; // hoặc lấy từ booking.customerEmail nếu có

      this.service.cancelBooking(bookingId, userId).subscribe({
        next: (res) => {
          this.isSpinning = false;
          alert('Hủy đơn thành công!');

          // ✅ Gửi mail xác nhận hủy đơn
          const subject = `Xác nhận yêu cầu hủy đơn đặt xe #${bookingId}`;
          const content = `
            Xin chào ${user?.name || 'khách hàng'},<br><br>
            Yêu cầu hủy đơn đặt xe mã <strong>${bookingId}</strong> đã được ghi nhận.<br>
            Chúng tôi sẽ xử lý yêu cầu và thông báo sau khi có kết quả duyệt.<br><br>
            Thông tin xe: <strong>${this.carDetails?.name || 'N/A'}</strong><br>
            Thời gian thuê: <strong>${this.booking?.fromDate}</strong> đến <strong>${this.booking?.toDate}</strong><br><br>
            Trân trọng,<br>
            Hệ thống thuê xe
          `;

          this.service.sendMailContact(email, subject, content).subscribe({
            next: () => console.log('Email hủy đơn đã được gửi tới:', email),
            error: (err) => console.error('Gửi email thất bại:', err)
          });

          this.getBookingDetails(this.bookingId); // Load lại chi tiết
        },
        error: (err) => {
          this.isSpinning = false;
          alert('Hủy thất bại: ' + (err?.error?.message || 'Vui lòng thử lại!'));
        }
      });
    }
  }


  
}




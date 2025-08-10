import { Component } from '@angular/core';
import { CustomerService } from '../../services/customer.service';
import { CommonModule } from '@angular/common';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [
    CommonModule,
    NzSpinModule,
    NzTableModule,
    RouterModule,
    FormsModule
  ],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.css'
})
export class MyBookingsComponent {
  bookings: any[] = [];
  filteredBookings: any[] = [];
  isSpinning = true;

  filter = {
    fromDate: '',
    toDate: '',
    days: '',
    status: '',
    quantity: '',
  };

  constructor(
    private service: CustomerService,
    private route: ActivatedRoute
  ) {
    this.getMyBooking();
  }

  ngOnInit() {
    const bookingId = this.route.snapshot.paramMap.get('id');
    this.getDetailsBooking();
  }

  getDetailsBooking() {
    this.service.getBookingsByUserId().subscribe({
      next: (res) => {
        this.bookings = res;
        console.log('ress', res);
      }
    });
  }

  applyFilters() {
    this.filteredBookings = this.bookings.filter((booking: any) => {
      const from = this.filter.fromDate ? new Date(booking.fromDate) >= new Date(this.filter.fromDate) : true;
      const to = this.filter.toDate ? new Date(booking.toDate) <= new Date(this.filter.toDate) : true;
      const dayMatch = this.filter.days ? booking.days == this.filter.days : true;
      const statusMatch = this.filter.status ? booking.bookCarStatus === this.filter.status : true;
      const quantityMatch = this.filter.quantity ? booking.quantity == this.filter.quantity : true;

      return from && to && dayMatch && statusMatch && quantityMatch;
    });
  }


  getStatusText(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'Chờ xác nhận';
      case 'APPROVED':
        return 'Đã chấp nhận';
      case 'REJECTED':
        return 'Đã từ chối';
      case 'CANCELLED_BY_USER':
        return 'Bạn đã hủy';
      case 'WAITING_FOR_CANCEL_APPROVAL':
        return 'Chờ duyệt yêu cầu hủy';
      case 'CANCELLED_BY_ADMIN':
        return 'Quản trị viên đã duyệt hủy';
      default:
        return status;
    }
  }


  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'status-pending';
      case 'APPROVED':
        return 'status-approved';
      case 'REJECTED':
        return 'status-rejected';
      default:
        return '';
    }
  }


  // ✅ Gửi mail khi đơn được đặt thành công (PENDING)
  sendBookingConfirmationEmail(booking: any) {
    const email = booking.email || 'tonthuan12@gmail.com';
    const subject = 'Xác nhận đơn đặt xe của bạn';
    const content = `
      Xin chào ${booking.name || 'khách hàng'},<br><br>
      Bạn đã đặt xe từ <strong>${booking.fromDate}</strong> đến <strong>${booking.toDate}</strong> thành công.<br>
      Đơn đặt xe đang chờ xác nhận từ chúng tôi.<br><br>
      Chúng tôi sẽ gửi mail thông báo khi đơn của bạn được <strong>chấp nhận hoặc từ chối</strong>.<br><br>
      Trân trọng,<br>
      Hệ thống thuê xe
    `;

    this.service.sendMailContact(email, subject, content).subscribe({
      next: () => console.log('📩 Đã gửi mail xác nhận đặt xe tới:', email),
      error: (err) => console.error('Gửi mail thất bại:', err)
    });
  }

  // ✅ Gửi mail khi được APPROVED/REJECTED
  sendStatusEmail(booking: any, status: 'APPROVED' | 'REJECTED') {
    const email = booking.email || 'tonthuan12@gmail.com';
    const subject =
      status === 'APPROVED'
        ? 'Đơn đặt xe của bạn đã được chấp nhận - Vui lòng thanh toán'
        : 'Đơn đặt xe của bạn đã bị từ chối';

    const content =
      status === 'APPROVED'
        ? `
      Xin chào ${booking.name || 'khách hàng'},<br><br>
      Đơn đặt xe của bạn từ <strong>${booking.fromDate}</strong> đến <strong>${booking.toDate}</strong> đã được <strong style="color:green;">CHẤP NHẬN</strong>.<br><br>
      👉 Vui lòng tiến hành <strong>thanh toán</strong> để hoàn tất thủ tục đặt xe.<br>
      <em>(Thông tin thanh toán sẽ được cung cấp trong hệ thống hoặc liên hệ nhân viên hỗ trợ)</em><br><br>
      Trân trọng,<br>
      Hệ thống thuê xe
    `
        : `
      Xin chào ${booking.name || 'khách hàng'},<br><br>
      Rất tiếc! Đơn đặt xe từ <strong>${booking.fromDate}</strong> đến <strong>${booking.toDate}</strong> đã bị <strong style="color:red;">TỪ CHỐI</strong>.<br><br>
      Vui lòng thử lại với thời gian hoặc xe khác.<br><br>
      Trân trọng,<br>
      Hệ thống thuê xe
    `;

    this.service.sendMailContact(email, subject, content).subscribe({
      next: () => console.log(`📧 Gửi mail trạng thái ${status} tới:`, email),
      error: (err) => console.error('Gửi mail thất bại:', err)
    });
  }

  // ✅ Hàm chính
  getMyBooking() {
    this.isSpinning = true;

    this.service.getBookingsByUserId().subscribe((res) => {
      this.isSpinning = false;
      this.bookings = res;
      this.filteredBookings = [...this.bookings]; 
      this.applyFilters(); 

      this.bookings.forEach((booking: any) => {
        // Gửi mail khi đặt thành công (PENDING)
        if (booking.bookCarStatus === 'PENDING' && !booking.mailSent) {
          this.sendBookingConfirmationEmail(booking);
          booking.mailSent = true;
        }

        // Gửi mail khi được duyệt
        if (booking.bookCarStatus === 'APPROVED' && !booking.mailSent) {
          this.sendStatusEmail(booking, 'APPROVED');
          booking.mailSent = true;
        }

        // Gửi mail khi bị từ chối
        if (booking.bookCarStatus === 'REJECTED' && !booking.mailSent) {
          this.sendStatusEmail(booking, 'REJECTED');
          booking.mailSent = true;
        }
      }); 
    });
  }

  resetFilters() {
    this.filter = { fromDate: '', toDate: '', days: '', status: '', quantity: '' };
    this.applyFilters();
  }


    cancelBooking(bookingId: number) {
      if (confirm('Bạn có chắc muốn hủy đơn đặt xe này không?')) {
        this.isSpinning = true;

        const user = JSON.parse(localStorage.getItem('user') || '{}'); // 👈 Lấy userId
        const userId = user?.id;

        this.service.cancelBooking(bookingId, userId).subscribe({
          next: () => {
            alert('Hủy đơn thành công!');
            this.getMyBooking(); // Load lại danh sách
          },
          error: (err) => {
            console.error('Hủy thất bại:', err);
            alert('Hủy thất bại. Vui lòng thử lại!');
            this.isSpinning = false;
          }
        });
      }
    }


}

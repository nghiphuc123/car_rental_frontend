import { Component } from '@angular/core';
import { AdminService } from '../../services/admin.service';
import { CommonModule } from '@angular/common';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzMessageService } from 'ng-zorro-antd/message';
import { error } from 'console';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-get-bookings',
  standalone: true,
  imports: [
    CommonModule,
    NzSpinModule,
    NzTableModule,
    AdminSidebarComponent,
    NzPaginationModule,
    FormsModule,
    RouterModule,
  ],
  templateUrl: './get-bookings.component.html',
  styleUrl: './get-bookings.component.css'
})

export class GetBookingsComponent {

  displayedBookings: any[] = [];
  car: any

  bookings: any
  isSpinning = false
  currentPage = 1;
  pageSize = 7;

  searchDate: string = ''; 
  searchFromDate: string = '';
  searchToDate: string = '';
  searchStatus: string = '';


  searchDays: number | null = null;


  searchKeyword: string = '';
  filteredBookings: any[] = [];


  constructor(
    private adminService: AdminService,
    private message: NzMessageService,
  ) {
    this.getBookings()
   }

   ngOnInit(){
    this.getBookings()
   }

   

  getBookings(){
    this.isSpinning = true
    this.adminService.getCarBookings().subscribe((res) => {
      this.isSpinning = false
      console.log(res)
      this.bookings = res
      this.updateDisplayedBookings()
    })
  }


changeBookingStatus(bookingId: number, status: string) {
  this.isSpinning = true;

  // Tìm đơn booking theo ID để lấy thông tin người dùng
  const booking = this.bookings.find((b: any) => b.id === bookingId);
  const email = booking.email;
  const name = booking.username;
  const fromDate = booking.fromDate;
  const toDate = booking.toDate;

  this.adminService.changeBookingStatus(bookingId, status).subscribe({
    next: () => {
      this.isSpinning = false;
      this.getBookings();
      this.message.success('Đã chập nhận đơn đặt xe', {
        nzDuration: 5000,
      });

      // Soạn nội dung mail
      let subject = '';
      let content = '';

      if (status === 'Approve') {
        subject = 'Đơn đặt xe của bạn đã được chấp nhận - Vui lòng thanh toán';
        content = `
          Xin chào ${name || 'khách hàng'},<br><br>
          Đơn đặt xe của bạn từ <strong>${fromDate}</strong> đến <strong>${toDate}</strong> đã được <strong style="color:green;">CHẤP NHẬN</strong>.<br><br>
          👉 Vui lòng tiến hành <strong>thanh toán</strong> để hoàn tất thủ tục đặt xe.<br>
          <em>(Thông tin thanh toán sẽ được cung cấp trong hệ thống hoặc liên hệ nhân viên hỗ trợ)</em><br><br>
          Trân trọng,<br>
          Hệ thống thuê xe
        `;
      } else if (status === 'Reject') {
        subject = 'Đơn đặt xe của bạn đã bị từ chối';
        content = `
          Xin chào ${name || 'khách hàng'},<br><br>
          Rất tiếc! Đơn đặt xe từ <strong>${fromDate}</strong> đến <strong>${toDate}</strong> đã bị <strong style="color:red;">TỪ CHỐI</strong>.<br><br>
          Vui lòng thử lại với thời gian hoặc xe khác.<br><br>
          Trân trọng,<br>
          Hệ thống thuê xe
        `;
      }

      // Gửi email
      this.adminService.sendMailContact(email, subject, content).subscribe({
        next: () => {
          console.log(`📧 Email trạng thái ${status} đã gửi tới:`, email);
        },
        error: (err) => {
          console.error('Gửi mail thất bại:', err);
          // this.message.warning('Không gửi được mail thông báo!');
        }
      });
    },
    error: () => {
      this.isSpinning = false;
      this.message.error('Đã xảy ra lỗi!', { nzDuration: 5000 });
    },
  });
}

  isUrgent(fromDate: string): boolean {
    const now = new Date();
    const from = new Date(fromDate);
    const diffInMs = from.getTime() - now.getTime();
    const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
    return diffInDays <= 3; // ví dụ đơn sắp thuê trong 3 ngày tới
  }



  updateDisplayedBookings() {
    const list = this.filteredBookings.length > 0 || this.searchKeyword
      ? this.filteredBookings
      : this.bookings;

    if (!list || list.length === 0) {
      this.displayedBookings = [];
      return;
    }

    const sortedBookings = list.slice().sort((a: any, b: any) => {
      const priority = (status: string) => {
        switch (status) {
          case 'PENDING': return 0;                          // Ưu tiên cao nhất
          case 'WAITING_FOR_CANCEL_APPROVAL': return 1;
          default: return 2;
        }
      };

      const priorityA = priority(a.bookCarStatus);
      const priorityB = priority(b.bookCarStatus);

      if (priorityA !== priorityB) return priorityA - priorityB;

      // Nếu cùng mức ưu tiên → sắp theo thời điểm tạo đơn (ai tạo trước lên trước)
      return new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime();
    });

    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedBookings = sortedBookings.slice(startIndex, endIndex);
  }




  onSearchBooking() {
    const keyword = this.searchKeyword.trim().toLowerCase();
    const fromDateFilter = this.searchFromDate;
    const toDateFilter = this.searchToDate;
    const daysFilter = this.searchDays;
    const statusFilter = this.searchStatus;

    this.filteredBookings = this.bookings.filter((booking: any) => {
      const matchKeyword =
        !keyword ||
        booking.username?.toLowerCase().includes(keyword) ||
        booking.email?.toLowerCase().includes(keyword) ||
        booking.bookCarStatus?.toLowerCase().includes(keyword);

      const fromDate = new Date(booking.fromDate);
      const matchFromDate = !fromDateFilter || fromDate >= new Date(fromDateFilter);
      const matchToDate = !toDateFilter || fromDate <= new Date(toDateFilter);
      const matchDays = !daysFilter || booking.days === daysFilter;
      const matchStatus = !statusFilter || booking.bookCarStatus === statusFilter;

      return matchKeyword && matchFromDate && matchToDate && matchDays && matchStatus;
    });

    this.currentPage = 1;
    this.updateDisplayedBookings();
  }

  translateStatus(status: string): string {
  switch (status) {
    case 'PENDING': return 'Đang chờ';
    case 'APPROVED': return 'Chấp nhận';
    case 'REJECTED': return 'Từ chối';
    case 'WAITING_FOR_CANCEL_APPROVAL': return 'Chờ duyệt hủy';
    case 'CANCELLED_BY_USER': return 'Người dùng hủy';
    case 'CANCELLED_BY_ADMIN': return 'Admin đã hủy';
    case 'COMPLETED': return 'Hoàn thành';
    default: return 'Không xác định';
  }
}


  onSearchStatusChange(value: string) {
    const validStatuses = [
      '', 'PENDING', 'APPROVED', 'REJECTED',
      'WAITING_FOR_CANCEL_APPROVAL', 'CANCELLED_BY_USER', 'CANCELLED_BY_ADMIN'
    ];

    if (!validStatuses.includes(value)) {
      this.message.warning('Trạng thái không hợp lệ được chọn!');
      this.searchStatus = '';
      return;
    }

    this.searchStatus = value;
    this.onSearchBooking();
  }

  canDeleteBooking(status: string): boolean {
    return ['REJECTED', 'CANCELLED_BY_USER', 'CANCELLED_BY_ADMIN'].includes(status);
  }

  deleteBooking(bookingId: number) {
    if (!confirm('Bạn có chắc chắn muốn xóa đơn đặt xe này không?')) return;

    this.isSpinning = true;

    this.adminService.deleteBooking(bookingId).subscribe({
      next: () => {
        this.message.success('Xóa đơn đặt xe thành công!');
        this.getBookings(); // cập nhật danh sách
      },
      error: (err) => {
        this.isSpinning = false;
        console.error('Lỗi xóa:', err);
        const errorMessage = err?.error || 'Xóa thất bại!';
        this.message.error(errorMessage);
      }
    });
  }

  triggerAutoReturn() {
    this.isSpinning = true;

    this.adminService.triggerAutoReturn().subscribe({
      next: (res) => {
        this.message.success('Đã kiểm tra và hoàn trả xe nếu cần');
        this.getBookings(); // Cập nhật lại danh sách booking
        this.isSpinning = false;
      },
      error: (err) => {
        this.isSpinning = false;
        console.error('Gọi triggerAutoReturn thất bại:', err);
        this.message.error('Không thể gọi triggerAutoReturn');
      }
    });
  }


  // Sự kiện đổi trang
  onPageChange(page: number) {
    this.currentPage = page;
    this.updateDisplayedBookings();
  }

    approveCancelBooking(bookingId: number) {
      this.isSpinning = true;

      this.adminService.approveCancelBooking(bookingId).subscribe({
        next: () => {
          this.isSpinning = false;
          this.getBookings();
          this.message.success('Đã duyệt yêu cầu hủy thành công!', { nzDuration: 5000 });
        },
        error: (err) => {
          this.isSpinning = false;
          console.error('Lỗi duyệt hủy:', err);
          this.message.error('Không thể duyệt yêu cầu hủy!', { nzDuration: 5000 });
        }
      });
    }

}

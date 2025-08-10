import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StorageService } from '../../../../auth/services/storage/storage.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent {
  bookingId!: number;
  booking: any;
  carDetails: any;
  carImage: string | undefined;
  userInfo: any;
  isLoading = true;

  selectedPaymentType: string = 'full';


  selectedPaymentMethod: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private service: CustomerService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && !isNaN(Number(id))) {
      this.bookingId = Number(id);
      this.loadBooking(this.bookingId);
      this.loadUser();
    } else {
      console.error('Booking ID không hợp lệ');
    }
  }

  loadBooking(id: number): void {
    this.service.getBookingsByUserId().subscribe(
      (res: any[]) => {
        const booking = res.find(b => Number(b.id) === id || Number(b.bookingId) === id);
        if (booking) {
          this.booking = booking;
          this.loadCar(booking.carId);
        } else {
          console.error('Không tìm thấy đơn đặt xe');
        }
        this.isLoading = false;
      },
      (err) => {
        console.error('Lỗi API getBookingsByUserId', err);
        this.isLoading = false;
      }
    );
  }

  loadCar(carId: number): void {
    this.service.getCarById(carId).subscribe(
      (res) => {
        this.carDetails = res;
        if (res.returnedImage) {
          this.carImage = 'data:image/jpeg;base64,' + res.returnedImage;
        }
      },
      (err) => {
        console.error('Lỗi API getCarById', err);
      }
    );
  }

  loadUser(): void {
    const user = StorageService.getUser();
    if (user && user.id) {
      this.service.getUserById(user.id).subscribe(
        (res) => {
          this.userInfo = res;
        },
        (err) => {
          console.error('Lỗi khi lấy thông tin người dùng:', err);
        }
      );
    } else {
      console.error('Không tìm thấy thông tin người dùng trong localStorage');
    }
  }


  onPay(): void {
    if (!this.selectedPaymentMethod) {
      alert('Vui lòng chọn hình thức thanh toán');
      return;
    }

    if (this.selectedPaymentMethod === 'momo') {
      const totalAmount = this.carDetails.price * this.booking.days;
      console.log('Tổng tiền thực tế:', totalAmount);

      const paymentAmount = totalAmount;

      const paymentData = {
        orderId: 'ORDER_' + this.bookingId + '_' + new Date().getTime(),
        amount: paymentAmount, // gửi nguyên tổng tiền
        orderInfo: `Thanh toán ${this.selectedPaymentType === 'deposit' ? '50%' : '100%'} cho đơn ${this.bookingId}`,
        redirectUrl: 'http://localhost:4200/customer/dashboard',
        ipnUrl: 'http://localhost:8080/api/momo/notify',
        paymentType: this.selectedPaymentType
      };

      this.service.createMomoPayment(paymentData).subscribe(
        (res) => {
          if (res && res.payUrl) {
            window.location.href = res.payUrl;
          } else {
            alert("Không tạo được liên kết thanh toán Momo.");
          }
        },
        (err) => {
          console.error('Lỗi khi tạo thanh toán Momo:', err);
          alert('Lỗi khi gọi API thanh toán');
        }
      );
    } else if (this.selectedPaymentMethod === 'vnpay') {
      this.service.createVNPayPayment(this.booking.price).subscribe({
        next: (paymentUrl: string) => {
          window.location.href = paymentUrl;
          console.log('Giá trị gửi đi:', this.booking.price);
        },
        error: (err) => {
          console.error("Lỗi khi tạo thanh toán VNPay:", err);
          alert('Không thể tạo liên kết VNPay.');
        }
      });
    } else {
      alert('Hình thức thanh toán này chưa được hỗ trợ!');
    }
  }


}

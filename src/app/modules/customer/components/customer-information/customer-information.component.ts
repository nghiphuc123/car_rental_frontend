import { Component, OnInit } from '@angular/core';
import { CustomerService } from '../../services/customer.service';
import { StorageService } from '../../../../auth/services/storage/storage.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-customer-information',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-information.component.html',
  styleUrls: ['./customer-information.component.css']
})
export class CustomerInformationComponent implements OnInit {
  user: any = null;
  editUser: any = {};
  errorMessage: string = '';
  isEditModalOpen = false;  // biến điều khiển modal

  constructor(private service: CustomerService) {}

  ngOnInit(): void {
    const userId = StorageService.getUserId();

    if (userId) {
      this.service.getUserById(Number(userId)).subscribe({
        next: (res) => {
          this.user = res;
        },
        error: (err) => {
          console.error('Lỗi lấy thông tin người dùng:', err);
        }
      });
    }
  }

  openEditModal(): void {
    this.editUser = { ...this.user };
    this.errorMessage = '';
    this.isEditModalOpen = true;
  }

  closeEditModal(): void {
    this.isEditModalOpen = false;
  }

    onFileChange(event: any, type: 'driverLicense' | 'identityCard') {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      if (type === 'driverLicense') {
        this.editUser.driverLicenseImage = base64;
      } else {
        this.editUser.identityCardImage = base64;
      }
    };
    if (file) reader.readAsDataURL(file);
  }

  removeImage(type: 'identityCard' | 'driverLicense'): void {
    if (type === 'identityCard') {
      this.editUser.identityCardImage = '';
    } else {
      this.editUser.driverLicenseImage = '';
    }
  }


  updateUserInfo(): void {
    const userId = StorageService.getUserId();
    if (!userId) return;
    console.log('Payload gửi đi:', this.editUser);
    this.service.updateUser(Number(userId), this.editUser).subscribe({
      next: (updated) => {
        this.user = updated;
        this.errorMessage = '';
        this.closeEditModal();
      },
      error: (err) => {
        console.error('Lỗi cập nhật:', err);

        // Giả sử backend trả về lỗi như: err.error.message = "Email đã tồn tại"
        if (err.status === 302 && err.error?.message?.toLowerCase().includes('email')) {
          this.errorMessage = 'Email này đã được sử dụng. Vui lòng chọn email khác.';
        } else {
          this.errorMessage = err.error?.message || 'Cập nhật thất bại. Vui lòng thử lại.';
        }
      }
    });
  }

}

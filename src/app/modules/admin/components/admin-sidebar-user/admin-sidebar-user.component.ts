import { Component } from '@angular/core';
import { AdminService } from '../../services/admin.service';
import { CommonModule } from '@angular/common';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';

@Component({
  selector: 'app-admin-sidebar-user',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AdminSidebarComponent,
    NzPaginationModule
  ],
  templateUrl: './admin-sidebar-user.component.html',
  styleUrl: './admin-sidebar-user.component.css'
})
export class AdminSidebarUserComponent {

  users: any[] = [];

  pagedUsers: any[] = [];

  searchKeyword: string = '';
  filteredUsers: any[] = [];

  editUserForm: FormGroup;
  isEditModalOpen = false;
  editingUserId: number | null = null;

  // Biến phân trang
  currentPage = 1;
  pageSize = 11; // Số item mỗi trang

  constructor(private adminservice: AdminService, private fb: FormBuilder) {
      this.editUserForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      address: [''],
      userRole: ['', Validators.required],
      driverLicenseImage: [''],
      identityCardImage: [''] 
    });
  }

  ngOnInit() {
    this.getAllUsers()
  }

  getAllUsers() {
    this.adminservice.getAllUsers().subscribe({
      next: (res) => {
        console.log('Danh sách User:', res)
        this.users = res;
        this.filteredUsers = [...this.users];
        this.updatePagedUsers(); // 👈 Thêm dòng này để cập nhật trang hiển thị
      },
      error: (err) => {
        console.log('Lỗi khi tải danh sách user:', err)
      }
    })
  }

  onSearchChange() {
    const keyword = this.searchKeyword.trim().toLowerCase();

    if (!keyword) {
      this.filteredUsers = [...this.users];
    } else {
      this.filteredUsers = this.users.filter(user =>
        user.name.toLowerCase().includes(keyword) ||
        user.email.toLowerCase().includes(keyword) ||
        user.userRole.toLowerCase().includes(keyword)
      );
    }

    // Reset lại trang về 1 khi tìm kiếm
    this.currentPage = 1;
    this.updatePagedUsers();
  }


    openEditModal(userId: number) {
    this.editingUserId = userId;
    this.isEditModalOpen = true;

    this.adminservice.getUserById(userId).subscribe({
      next: (user) => {
        this.editUserForm.patchValue({
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          userRole: user.userRole,
          driverLicenseImage: user.driverLicenseImage,
          identityCardImage: user.identityCardImage  
        });
      },
      error: (err) => {
        console.error("Lỗi khi lấy user:", err);
      }
    });
  }

  submitEditForm() {
    if (!this.editUserForm.valid || this.editingUserId === null) {
      console.warn("Form không hợp lệ hoặc chưa có ID để sửa");
      return;
    }

    const updatedData = this.editUserForm.value;

    this.adminservice.updateUser(this.editingUserId, updatedData).subscribe({
      next: (res) => {
        console.log("Cập nhật thành công:", res);
        alert("Cập nhật người dùng thành công!");
        this.closeEditModal();     // đóng modal và reset form
        this.getAllUsers();        // refresh lại danh sách
      },
      error: (err) => {
        console.error("Lỗi khi cập nhật người dùng:", err);
        alert("Cập nhật người dùng thất bại!");
      }
    });
  }



  closeEditModal() {
    this.isEditModalOpen = false;
    this.editUserForm.reset();
    this.editingUserId = null;
  }

  
  deleteUser(userId: number) {
    if (confirm("Bạn có chắc chắn muốn xóa người dùng này không?")) {
      this.adminservice.deleteUser(userId).subscribe({
        next: () => {
          console.log(`Đã xoá user có id = ${userId}`);
          // Xoá thành công thì cập nhật lại danh sách
          this.getAllUsers();
        },
        error: (err) => {
          console.error("Lỗi khi xoá user:", err);
        }
      });
    }
  }
  

  // Cập nhật danh sách users đang hiển thị dựa vào trang hiện tại
  updatePagedUsers() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }


  // Hàm xử lý khi chuyển trang
  onPageChange(page: number) {
    this.currentPage = page;
    this.updatePagedUsers();
  }

}

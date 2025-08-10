import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    AdminSidebarComponent,
    FormsModule
  ],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent {

  contacts: any[] = []

  selectedContact: any = null;
  emailSubject: string = '';
  emailContent: string = '';

  searchDate: string = ''; 

  searchKeyword: string = '';
  filteredContacts: any[] = [];


  sending: boolean = false;

  constructor(private http: HttpClient,
    private service: AdminService
  ) {

  }

  ngOnInit() {
    this.getAllContacts()
  }

  getAllContacts() {
    this.service.getAllContacts().subscribe({
      next: (res) => {
        console.log('contacts', res)
        this.contacts = res
        this.filteredContacts = [...this.contacts];
      },
      error: (err) => {
        console.log('Lỗi khi lấy danh sách contact: ', err)
      }
    })
  }

  onSearchContact() {
    const keyword = this.searchKeyword.trim().toLowerCase();
    const dateFilter = this.searchDate;

    this.filteredContacts = this.contacts.filter(contact => {
      const matchKeyword =
        !keyword ||
        contact.name?.toLowerCase().includes(keyword) ||
        contact.email?.toLowerCase().includes(keyword) ||
        contact.noidung?.toLowerCase().includes(keyword);

      // Convert ngày từ createdAt về dạng yyyy-MM-dd để so sánh
      const contactDate = new Date(contact.createdAt).toISOString().slice(0, 10); // ví dụ: '2025-06-30'
      const matchDate = !dateFilter || contactDate === dateFilter;

      return matchKeyword && matchDate;
    });
  }




  openEmailForm(contact: any) {
    this.selectedContact = contact;
    this.emailSubject = 'Phản hồi từ hệ thống'; // Mặc định
    this.emailContent = '';
  }

  cancelEmail() {
    this.selectedContact = null;
    this.emailSubject = '';
    this.emailContent = '';
  }

  sendEmail() {
    if (!this.emailSubject || !this.emailContent) {
      alert("Vui lòng nhập đủ tiêu đề và nội dung.");
      return;
    }

    this.sending = true; // bắt đầu gửi

    const to = this.selectedContact.email;

    this.service.sendMailContact(to, this.emailSubject, this.emailContent).subscribe({
      next: (res) => {
        alert("Yêu cầu gửi email đã được tiếp nhận."); // thông báo nhẹ nhàng
        this.cancelEmail();
        this.sending = false;
      },
      error: (err) => {
        console.error("Lỗi khi gửi email:", err);

        // Nếu backend trả về lỗi 403 hoặc timeout, có thể do bảo mật hoặc timeout server, 
        // bạn có thể tùy chọn thông báo khác hoặc bỏ qua lỗi nhỏ này
        alert("Có lỗi khi gửi email. Nhưng có thể email đã được gửi hoặc đang xử lý.");
        
        this.sending = false;
      }
    });
  }


  deleteContact(id: number) {
    if (!confirm("Bạn có chắc chắn muốn xóa liên hệ này không?")) return;

    this.service.deleteContact(id).subscribe({
      next: () => {
        // Cập nhật danh sách gốc
        this.contacts = this.contacts.filter(c => c.id !== id);

        // Gọi lại hàm lọc để cập nhật danh sách hiển thị
        this.onSearchContact();

        alert("Đã xóa liên hệ thành công.");
      },
      error: (err) => {
        console.error("Lỗi khi xóa liên hệ:", err);
        alert("Không thể xóa liên hệ. Vui lòng thử lại.");
      }
    });
  }

}

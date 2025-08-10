import { Component } from '@angular/core';
import { FormBuilder, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { NzMessageService } from 'ng-zorro-antd/message';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tour',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    AdminSidebarComponent,
  ],
  templateUrl: './tour.component.html',
  styleUrls: ['./tour.component.css']
})
export class TourComponent {

  tours: any[] = []

  isModalOpen = false;

  previewImages: string[] = [];
  selectedImages: File[] = [];

  newTour: any = {
    ten: '',
    mota: '',
    gia: 0,
    songay: 0,
    diadiemkhoihanh: '',
    ngaykhoihanh: ''
  };

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.resetForm();  // Reset form khi đóng modal
  }

  constructor(
    private service: AdminService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.getTours();
  }

  getTours() {
    this.service.getAllTours().subscribe({
      next: (data) => {
        this.tours = data;
      },
      error: (err) => {
        console.error("Lỗi lấy dữ liệu tour:", err);
      }
    });
  }

  deleteTourById(id: number) {
    if (confirm('Bạn có chắc muốn xóa tour này không?')) {
      this.service.deleteTour(id).subscribe({
        next: () => {
          this.tours = this.tours.filter(tour => tour.id !== id);
          this.message.success('Xóa tour thành công!', { nzDuration: 3000 });
        },
        error: (err) => {
          console.error("Lỗi khi xóa tour:", err);
          this.message.error('Xóa tour thất bại!', { nzDuration: 3000 });
        }
      });
    }
  }

  // Hàm xử lý khi chọn hình ảnh
  onImageSelected(event: any) {
    const files: FileList = event.target.files;
    this.previewImages = [];
    this.selectedImages = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      this.selectedImages.push(file);

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewImages.push(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  // Hàm gửi dữ liệu tour lên backend
  onSubmit() {
    const formData = new FormData();
    formData.append('ten', this.newTour.ten);
    formData.append('mota', this.newTour.mota);
    formData.append('gia', this.newTour.gia.toString());
    formData.append('songay', this.newTour.songay.toString());
    formData.append('diadiemkhoihanh', this.newTour.diadiemkhoihanh);
    formData.append('ngaykhoihanh', this.newTour.ngaykhoihanh);

    // Append hình ảnh vào FormData
    for (let i = 0; i < this.selectedImages.length; i++) {
      formData.append('images', this.selectedImages[i]);
    }

    // Gửi dữ liệu đến backend
    this.service.createTour(formData).subscribe({
      next: (res) => {
        this.message.success('Thêm tour thành công!');
        this.getTours();  // Cập nhật lại danh sách tour sau khi tạo thành công
        this.resetForm();  // Reset form sau khi tạo tour thành công
        this.closeModal();  // Đóng modal
      },
      error: (err) => {
        console.error('Lỗi khi thêm tour:', err);
        this.message.error('Thêm tour thất bại!');
      }
    });
  }

  // Hàm reset form
  resetForm() {
    this.newTour = {
      ten: '',
      mota: '',
      gia: 0,
      songay: 0,
      diadiemkhoihanh: '',
      ngaykhoihanh: ''
    };
    this.selectedImages = [];
    this.previewImages = [];
  }
}

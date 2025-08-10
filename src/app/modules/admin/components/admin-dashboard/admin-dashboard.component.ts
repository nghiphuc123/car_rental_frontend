import { ChangeDetectorRef, Component } from '@angular/core';
import { AdminService } from '../../services/admin.service';
import { CommonModule } from '@angular/common';
import { NzMessageService } from 'ng-zorro-antd/message';
import { RouterModule } from '@angular/router';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';

interface Car {
  id: number;
  brand: string;
  name: string;
  type: string;
  color: string;
  year: number;
  transmission: string;
  description: string;
  price: number;
  seats: number;
  quantity: number;
  returnedImages: string[]; // <- sửa chỗ này
  processedImgs?: string[]; // <- ảnh đã xử lý
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AdminSidebarComponent,
    NzPaginationModule,
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {
  cars: Car[] = [];
  displayedCars: Car[] = [];

  currentPage = 1;
  pageSize = 3;

  selectedCarIds: number[] = [];

  constructor(
    private adminService: AdminService,
    private message: NzMessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.getAllCars();
  }

  getAllCars() {
    this.adminService.getAllCars().subscribe((res: Car[]) => {
      console.log('Dữ liệu từ API:', res);
      this.cars = res.map((car: Car) => ({
        ...car,
        processedImgs: (car.returnedImages || []).map(img =>
          img?.trim() ? `data:image/jpeg;base64,${img}` : ''
        )
      }));

      this.updateDisplayedCars();
      this.cdr.detectChanges();
    }, error => {
      console.error("Error fetching cars:", error);
    });
  }

      updateDisplayedCars() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      this.displayedCars = this.cars.slice(start, end);
    }


    // Kiểm tra tất cả xe hiển thị có được chọn không
isAllSelected(): boolean {
  return this.displayedCars.every(car => this.selectedCarIds.includes(car.id));
}

  // Chuyển trạng thái chọn/bỏ tất cả
  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      // Bỏ chọn tất cả
      this.displayedCars.forEach(car => {
        const index = this.selectedCarIds.indexOf(car.id);
        if (index !== -1) this.selectedCarIds.splice(index, 1);
      });
    } else {
      // Chọn tất cả xe đang hiển thị
      this.displayedCars.forEach(car => {
        if (!this.selectedCarIds.includes(car.id)) {
          this.selectedCarIds.push(car.id);
        }
      });
    }
  }


  toggleSelection(carId: number) {
    const index = this.selectedCarIds.indexOf(carId);
    if (index >= 0) {
      this.selectedCarIds.splice(index, 1);
    } else {
      this.selectedCarIds.push(carId);
    }
  }

  deleteSelectedCars(): void {
    if (this.selectedCarIds.length === 0) {
      this.message.warning('Vui lòng chọn ít nhất một xe để xóa');
      return;
    }

    if (!confirm('Bạn có chắc chắn muốn xóa các xe đã chọn không?')) return;

    this.adminService.deleteManyCars(this.selectedCarIds).subscribe({
      next: (_) => {
        this.message.success('Đã xóa các xe được chọn!');
        this.currentPage = 1;
        this.getAllCars();
        this.selectedCarIds = [];
      },
      error: (err) => {
        console.error('Lỗi khi xóa nhiều xe:', err);
        this.message.error('Xóa nhiều xe không thành công');
      }
    });
  }





  deleteCar(id: number) {
    this.adminService.deleteCar(id).subscribe(() => {
      this.message.success("Car deleted successfully", { nzDuration: 5000 });
      this.getAllCars();
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.updateDisplayedCars();
  }
}


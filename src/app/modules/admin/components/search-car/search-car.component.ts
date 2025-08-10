import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-search-car',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzUploadModule,
    NzDatePickerModule,
    NzIconModule,
    AdminSidebarComponent,
    RouterModule
  ],
  templateUrl: './search-car.component.html',
  styleUrl: './search-car.component.css'
})
export class SearchCarComponent implements OnInit {

  searchCarForm!: FormGroup;
  isSpinning = false;

  listOfBrands: string[] = [];
  listOfType = ["Petrol", "Hybird", "Diesel", "Electric", "CNG"];
  listOfColor = ["Đỏ", "Trắng", "Xanh", "Đen", "Cam", "Nâu", "Bạc"];
  listOfTransmission = ["Manual", "Automatic"];

  cars: any[] = [];

  constructor(
    private fb: FormBuilder,
    private service: AdminService
  ) {
    this.searchCarForm = this.fb.group({
      name: [null],
      brand: [null],
      type: [null],
      transmission: [null],
      color: [null],
      seats: [null],
      available: [null],
      minPrice: [null],
      maxPrice: [null]
    });
  }

  ngOnInit(): void {
    this.getBrand();
  }

  getBrand(): void {
    this.service.getAllBrands().subscribe({
      next: (res) => {
        this.listOfBrands = res.map((brand: any) => brand.name);
      },
      error: (err) => {
        console.error("Lỗi khi lấy danh sách thương hiệu:", err);
      }
    });
  }

  searchCar(): void {
    if (!this.searchCarForm.valid) return;

    this.isSpinning = true;
    const payload = { ...this.searchCarForm.value };

    // Loại bỏ khoảng trắng đầu/cuối và filter rỗng nếu cần
    if (payload.name) payload.name = payload.name.trim();

    this.service.searchCar(payload).subscribe({
      next: (res) => {
        this.cars = res.carDtoList.map((car: any) => {
          const firstImageBase64 = car.returnedImages?.[0] || null;

          const isWebp = firstImageBase64?.startsWith("UklG");
          const imgPrefix = isWebp ? "data:image/webp;base64," : "data:image/jpeg;base64,";

          return {
            ...car,
            processImg: firstImageBase64
              ? imgPrefix + firstImageBase64
              : 'assets/default-car.jpg'
          };
        });
        this.isSpinning = false;
      },
      error: (err) => {
        console.error("Lỗi khi tìm kiếm xe:", err);
        this.isSpinning = false;
      }
    });
  }
}

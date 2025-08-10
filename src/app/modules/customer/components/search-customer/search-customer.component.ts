import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { Router } from '@angular/router';
import { StorageService } from '../../../../auth/services/storage/storage.service';


@Component({
  selector: 'app-search-customer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzCardModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
  ],
  templateUrl: './search-customer.component.html',
  styleUrl: './search-customer.component.css'
})
export class SearchCustomerComponent implements OnInit {
  searchCarForm!: FormGroup;
  cars: any[] = [];

  listOfBrands: string[] = []; // Khởi tạo rỗng để đổ dữ liệu từ API
  listOfType = ["Petrol", "Hybird", "Diesel", "Electric", "CNG"];
  listOfColor = ["Đỏ", "Trắng", "Xanh", "Đen", "Cam", "Xám", "Bạc", "Khác"];
  listOfTransmission = ["Manual", "Automatic"];

  constructor(private fb: FormBuilder, private service: CustomerService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.searchCarForm = this.fb.group({
      name: [''],
      brand: [''],
      type: [''],
      color: [''],
      transmission: [''],
      seats: [''],
      available: [''],
      minPrice: [''],
      maxPrice: ['']
    });

       this.loadBrands();
  }

  loadBrands(): void {
    this.service.getAllBrands().subscribe({
      next: (res) => {
        // API trả về mảng object {id, name}, lấy ra tên
        this.listOfBrands = res.map((b: any) => b.name);
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách thương hiệu:', err);
      }
    });
  }

  onSearch(): void {
    const searchValues = this.searchCarForm.value;

    // Ép kiểu available về boolean hoặc null nếu không chọn
    if (searchValues.available === 'true') {
      searchValues.available = true;
    } else if (searchValues.available === 'false') {
      searchValues.available = false;
    } else {
      searchValues.available = null;
    }
     console.log('Search values:', searchValues);

    this.service.searchCar(searchValues).subscribe({
      next: (res) => {
        this.cars = res.carDtoList || [];
      },
      error: (err) => {
        console.error('Search failed:', err);
      }
    });
  }


  onBookCar(carId: number): void {
    const token = StorageService.getToken();

    if (!token) {
      // Chưa đăng nhập → chuyển đến trang login
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/customer/book/${carId}` }
      });
    } else {
      // Đã đăng nhập → chuyển đến đặt xe
      this.router.navigate(['/customer/book', carId]);
    }
  }


}


import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router, NavigationEnd, RouterModule, RouterOutlet, ActivatedRoute } from '@angular/router';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { AppRoutingModule } from './app.routes';
import { StorageService } from './auth/services/storage/storage.service';
import { CommonModule } from '@angular/common';
import { CustomerService } from './modules/customer/services/customer.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzLayoutModule,
    NzGridModule,
    NzButtonModule,
    NzSelectModule,
    NzDropDownModule,
    NzIconModule,
    NzMenuModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppComponent {
  title = 'car_rental_angular';

  listOfBrands: {id: number, name: string}[] = [];


  listOfAllBrands: {id: number, name: string}[] = [];

  isCustomerLoggedIn: boolean = StorageService.isCustomerLoggedIn();
  isAdminLoggedIn: boolean = StorageService.isAdminLoggedIn();
  selectedBrand: string | null = null;

  brandId!: number;
  brandDetails: any;

  constructor(
    private router: Router,
    private service: CustomerService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.isAdminLoggedIn = StorageService.isAdminLoggedIn();
        this.isCustomerLoggedIn = StorageService.isCustomerLoggedIn();

        this.getBrandsFromServer();  // Lấy lại brands khi chuyển route
      }
    });

    // Lấy brands lần đầu khi component khởi tạo
    this.getBrandsFromServer();

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadBrandDetails(+id);
      }
    });
  }

  getAllBrandsFromServer(): void {
    this.service.getAllBrands().subscribe({
      next: (res) => {
        this.listOfAllBrands = res;
      },
      error: (err) => {
        console.error("❌ Lỗi khi lấy tất cả thương hiệu", err);
      }
    });
  }



  getBrandsFromServer(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const brandId = +id;
      this.service.getBrandById(brandId).subscribe({
        next: (res) => {
          this.listOfBrands = [res];
        },
        error: (err) => {
          console.error("❌ Lỗi khi lấy thương hiệu theo ID", err);
        }
      });
    } else {
      // Nếu không có id, lấy tất cả thương hiệu
      this.getAllBrandsFromServer();
    }
  }



  loadBrandDetails(id: number): void {
    this.service.getBrandById(id).subscribe({
      next: (data) => {
        this.brandDetails = data;
        console.log('Brand details:', data);
      },
      error: (err) => {
        console.error('Failed to load brand details', err);
      }
    });
  }

  onBrandChange(brand: string | null): void {
  console.log('Selected brand:', brand);
  if (brand) {
    // Ví dụ: chuyển trang tìm kiếm theo hãng được chọn
    this.router.navigate(['/customer/search'], { queryParams: { brand } });
  } else {
    // Nếu bỏ chọn, có thể quay về trang search mặc định hoặc giữ nguyên
    this.router.navigate(['/customer/search']);
  }
}

  onBrandSelected(brand: {id: number, name: string}): void {
    console.log('Chọn thương hiệu:', brand);
    // Điều hướng với param id, không dùng queryParams
    this.router.navigate(['/brand-details', brand.id]);
  }


  logout() {
    StorageService.logout();
    this.router.navigateByUrl("/login");
  }
}

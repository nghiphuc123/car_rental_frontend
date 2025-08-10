import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CustomerService } from '../../services/customer.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';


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
  available: number;
  quantity: number;
  returnedImage: string;
  processedImgs?: string[];
  images: string[];
}

interface Tour {
  id: number;
  ten: string;
  mota: string;
  gia: number;
  songay: number;
  ngaykhoihanh: string;
  diadiemkhoihanh: string;
  images: string[];
}

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzPaginationModule,
    FormsModule
  ],
  templateUrl: './customer-dashboard.component.html',
  styleUrl: './customer-dashboard.component.css'
})


export class CustomerDashboardComponent implements OnInit, OnDestroy {

  constructor(private service: CustomerService,
    private router: Router,
    private http: HttpClient,
    private sanitizer: DomSanitizer
  ) { }


  cars: Car[] = [];

  pagedCars: Car[] = [];

  tours: Tour[] = [];

  imageIndexes: { [tourId: number]: number } = {};

  sanitizedTourImages: { [tourId: number]: SafeUrl[] } = {};

  imagesPreview: string[] = [];

  filterAvailability: 'all' | 'available' | 'unavailable' = 'all';


   @ViewChild('brandSlider', { static: false }) brandSlider!: ElementRef;


   private intervalIds: NodeJS.Timeout[] = [];

  currentPage = 1;  
  pageSize = 6;

  brands: any[] = [];

  contact = {
    name: '',
    email: '',
    noidung: ''
  };
  
  contactSuccess = '';

  currentScrollIndex = 0;
  logosPerPage = 5;

  autoScrollIntervalId: any;


  listOfBrands = ["BMW", "AUDI", "FERRARI", "TESLA", "VOLVO", "TOYOTA", "HONDA", "FORD", "NISSAN", "HYUNDAI", "LEXUS", "KIA", "CADILLAC","MERCEDES"]

  ngOnInit(){
    this.getAllCars()
    this.getAllBrands()
    this.getAllTours()
  }

  ngOnDestroy() {
    // Dọn dẹp các interval khi component bị hủy
    this.intervalIds.forEach(id => clearInterval(id));
  }

    sanitizeImage(base64: string): SafeResourceUrl {
    if (!base64 || base64.trim() === '') return 'assets/images/no-image.png'; // fallback ảnh mặc định
    return this.sanitizer.bypassSecurityTrustResourceUrl('data:image/jpeg;base64,' + base64);
  }


    scrollBrands(direction: 'left' | 'right') {
      const slider = this.brandSlider.nativeElement;
      const cardWidth = 140; // width + gap
      const visibleCount = this.logosPerPage;

      if (direction === 'left') {
        this.currentScrollIndex = Math.max(this.currentScrollIndex - visibleCount, 0);
      } else {
        const maxIndex = Math.ceil(this.brands.length / visibleCount) - 1;
        this.currentScrollIndex = Math.min(this.currentScrollIndex + 1, maxIndex);
      }

      slider.scrollTo({
        left: this.currentScrollIndex * cardWidth * visibleCount,
        behavior: 'smooth'
      });
    }

    autoScrollBrands() {
      const visibleCount = this.logosPerPage;
      const cardWidth = 140; // width + gap
      const maxIndex = Math.ceil(this.brands.length / visibleCount);

      this.autoScrollIntervalId = setInterval(() => {
        this.currentScrollIndex = (this.currentScrollIndex + 1) % maxIndex;

        const slider = this.brandSlider.nativeElement;
        slider.scrollTo({
          left: this.currentScrollIndex * cardWidth * visibleCount,
          behavior: 'smooth'
        });
      }, 4000); // 4 giây mỗi lần chuyển
    }

  getAllCars() {
    this.service.getAllCars().subscribe((res: Car[]) => {
      console.log(res);
  
    this.cars = res.map((element: any) => ({
      ...element,
      processedImgs: (element.returnedImages || []).map((img: string) =>
        img.startsWith('data:image') ? img : `data:image/jpeg;base64,${img}`
      )
    }));

  
      // Cập nhật danh sách hiển thị ngay sau khi load dữ liệu
      this.updatePagedCars();
    }, error => {
      console.error("Error fetching cars:", error);
    });
  }
  

  updatePagedCars(): void {
    let filteredCars = this.cars;

    if (this.filterAvailability === 'available') {
      filteredCars = this.cars.filter(car => car.available);
    } else if (this.filterAvailability === 'unavailable') {
      filteredCars = this.cars.filter(car => !car.available);
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedCars = filteredCars.slice(startIndex, endIndex);
  }

  
  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagedCars();
  }


  handleBook(carId: number): void {
    const car = this.cars.find(c => c.id === carId);

    if (!car) {
      alert('Không tìm thấy xe!');
      return;
    }

    if (!car.available) {
      alert('Xe này hiện đã hết. Vui lòng chọn xe khác!');
      return;
    }

    const user = localStorage.getItem('user');

    if (user) {
      this.router.navigate(['/customer/book', carId]);
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/customer/book/' + carId } });
    }
  }



  getAllBrands() {
    this.service.getAllBrands().subscribe(
      (res: any) => {
        console.log('Dữ liệu API trả về:', res);
  
        this.brands = (res || []).map((brand: any) => ({
          id: brand.id,
          name: brand.name,
          processedImg: brand.image.startsWith('data:image') 
            ? brand.image 
            : 'data:image/jpeg;base64,' + brand.image
        }));
  
        console.log('Danh sách brand:', this.brands);
      },
      (error: any) => {
        console.error('Lỗi lấy danh sách brand:', error);
      }
    );
  }

  goToBrandDetail(id: number): void {
    this.router.navigate(['/customer/brand-details', id]);
  }

  submitContact(): void {
    this.service.sendContact(this.contact).subscribe({
      next: (response: any) => {
        if (typeof response === 'string' && response.toLowerCase().includes('thành công')) {
          this.contactSuccess = 'Gửi liên hệ thành công!';
          this.contact = { name: '', email: '', noidung: '' };
        } else {
          this.contactSuccess = 'Gửi thất bại. Vui lòng thử lại.';
        }
      },
      error: (error) => {
        console.error('Error:', error);
        this.contactSuccess = 'Gửi thất bại. Vui lòng thử lại.';
      }
    });
  }

  
  
  // Hàm convert mảng byte -> Base64
  arrayBufferToBase64(buffer: number[]): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

getAllTours() {
  this.service.getAllTours().subscribe((res: any) => {
    this.tours = res.map((tour: any) => ({
      ...tour,
      images: Array.isArray(tour.images)
        ? tour.images.map((img: string) => {
            // Nếu đã là đường dẫn URL thì giữ nguyên
            if (img.startsWith('http')) return img;
            // Nếu chưa, thì ghép với đường dẫn uploads
            return `http://localhost:8080/uploads/${img}`;
          })
        : []
    }));

    // Auto chuyển ảnh nếu có nhiều hơn 1
    this.tours.forEach(tour => {
      this.imageIndexes[tour.id] = 0;
      if (tour.images.length > 1) {
        const intervalId = setInterval(() => {
          this.imageIndexes[tour.id] = (this.imageIndexes[tour.id] + 1) % tour.images.length;
        }, 3000);
        this.intervalIds.push(intervalId);
      }
    });
  });
}


}

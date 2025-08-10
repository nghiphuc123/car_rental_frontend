import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../../../auth/services/storage/storage.service';


@Component({
  selector: 'app-brand-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './brand-details.component.html',
  styleUrl: './brand-details.component.css'
})
export class BrandDetailsComponent implements OnInit {

  brand: any
  cars: any[] = []

  constructor(
    private customerService: CustomerService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const brandId = this.route.snapshot.paramMap.get('id');
    if (brandId !== null) {
      this.loadBrandDetails(+brandId);
      this.loadCarsByBrand(+brandId)
    }    

        this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadBrandDetails(+id);
      }
    });
  }

  

  loadBrandDetails(brandId: number): void {
    this.customerService.getBrandById(brandId).subscribe(
      (data: any) => {
        // Nếu image chưa có prefix thì thêm vào
        if (data.image && !data.image.startsWith('data:image')) {
          data.image = 'data:image/png;base64,' + data.image;
        }
  
        this.brand = data;
        console.log(this.brand);
      },
      (error: any) => {
        console.error('Error fetching brand details:', error);
      }
    );
  }

  loadCarsByBrand(brandId: number): void {
    this.customerService.getCarsByBrandId(brandId).subscribe(
      (data: any[]) => {
        this.cars = data.map(car => {
          // Gắn ảnh đại diện là ảnh đầu tiên từ returnedImages
          if (car.returnedImages && car.returnedImages.length > 0) {
            const firstImage = car.returnedImages[0];
            if (!firstImage.startsWith('data:image')) {
              car.returnedImage = 'data:image/png;base64,' + firstImage;
            } else {
              car.returnedImage = firstImage;
            }
          }
          return car;
        });
      },
      (error) => console.error('Error fetching cars:', error)
    );
  }

  onBookCar(carId: number): void {
    const token = StorageService.getToken(); // hoặc StorageService.getToken() nếu class static

    if (!token) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/customer/book/${carId}` }
      });
    } else {
      this.router.navigate(['/customer/book', carId]);
    }
  }

  
}

import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzUploadChangeParam, NzUploadModule } from 'ng-zorro-antd/upload';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { CommonModule } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { FormBuilder } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { error } from 'console';
import { Router } from '@angular/router';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';

@Component({
  selector: 'app-post-car',
  standalone: true,
  imports: [CommonModule,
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
  ],
  templateUrl: './post-car.component.html',
  styleUrl: './post-car.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class PostCarComponent implements OnInit{
  postCarForm: FormGroup


  isSpinning: boolean = false;
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];

  listOfOption: Array<{label: string, value: string}> = [];
  listOfBrands: Array<{ id: number; name: string }> = [];
  listOfType = ["Petrol", "Hybird", "Diesel", "Electric", "CNG"]
  listOfColor = ["Đỏ", "Trắng", "Xanh", "Đen", "Cam", "Nâu", "Bạc", "Xanh lá", "Tím"]
  listOfTransmission = ["Manual", "Automatic"]

  constructor(private fb: FormBuilder, 
    private adminService: AdminService,
    private message: NzMessageService,
    private router: Router
  ) 
  
  {
    this.postCarForm = this.fb.group({
      name: [null, Validators.required],
      brand: [null, Validators.required],
      type: [null, Validators.required],
      color: [null, Validators.required],
      transmission: [null, Validators.required],
      price: [null, Validators.required],
      description: [null, Validators.required],
      year: [null, Validators.required],
      quantity: [null, Validators.required],
      seats: [null, [Validators.required, Validators.min(1), Validators.max(20)]], // số chỗ ngồi từ 1 đến 20
      available: [true, Validators.required]
      // image: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.getBrandsFromServer()
  }

  beforeUpload = (): boolean => {
    return false; // Ngăn không cho upload ngay lập tức
  };


  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFiles = Array.from(input.files);
      this.previewImages();
    }
  }

  previewImages() {
    this.imagePreviews = [];
    this.selectedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviews.push(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  


  postCar() {
    if (this.postCarForm.valid) {
      const formData = new FormData();

      this.selectedFiles.forEach(file => {
        formData.append('images', file); 
      });

      // Thêm các trường còn lại
      formData.append("brandId", this.postCarForm.get("brand")?.value);
      formData.append("name", this.postCarForm.get("name")?.value);
      formData.append("type", this.postCarForm.get("type")?.value);
      formData.append("color", this.postCarForm.get("color")?.value);
      formData.append("year", this.postCarForm.get("year")?.value.toISOString().split('T')[0]);
      formData.append("transmission", this.postCarForm.get("transmission")?.value);
      formData.append("description", this.postCarForm.get("description")?.value);
      formData.append("price", this.postCarForm.get("price")?.value);
      formData.append("seats", this.postCarForm.get("seats")?.value);
      formData.append("quantity", this.postCarForm.get("quantity")?.value);
      formData.append("available", this.postCarForm.get("available")?.value);

      this.isSpinning = true;

      this.adminService.postCar(formData).subscribe({
        next: () => {
          this.message.success("Thêm xe thành công");
          this.router.navigateByUrl("/admin/dashboard");
        },
        error: (err) => {
          this.isSpinning = false;
          if (err.status === 400 && err.error?.message) {
            this.message.error(err.error.message); // Hiển thị "Xe đã tồn tại trong thương hiệu này."
          } else {
            this.message.error("Xe đã tồn tại, vui lòng thử lại.");
          }
        }
      });
    } else {
      console.log("Form is invalid!");
    }
  }


  getBrandsFromServer() {
    this.adminService.getAllBrands().subscribe({
      next: (res) => {
        this.listOfBrands = res
      },
      error: (err) => {
        console.error("Failed to fetch brands", err);
        this.message.error("Unable to fetch brand list", { nzDuration: 3000 });
      }
    });
  }
  
  

  // submitForm(): void {
  //   if (this.postCarForm.valid) {
  //     console.log('Form Data:', this.postCarForm.value);
  //   } else {
  //     console.log('Form is invalid!');
  //   }
  // }

  

}

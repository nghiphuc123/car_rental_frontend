  import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
  import { AdminService } from '../../services/admin.service';
  import { ActivatedRoute, Router } from '@angular/router';
  import { CommonModule } from '@angular/common';
  import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
  import { NzButtonModule } from 'ng-zorro-antd/button';
  import { NzFormModule } from 'ng-zorro-antd/form';
  import { NzInputModule } from 'ng-zorro-antd/input';
  import { NzSelectModule } from 'ng-zorro-antd/select';
  import { NzUploadModule } from 'ng-zorro-antd/upload';
  import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
  import { NzIconModule } from 'ng-zorro-antd/icon';
  import { NzMessageService } from 'ng-zorro-antd/message';

  @Component({
    selector: 'app-update-car',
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
      NzIconModule
    ],
    templateUrl: './update-car.component.html',
    styleUrl: './update-car.component.css',
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
  })
  export class UpdateCarComponent {
    
    isSpinning: boolean = false;
    imgChanged: boolean = false;

   brands: Array<{ id: number, name: string }> = [];

    selectedFiles: File[] = [];
    imagePreviews: (string | ArrayBuffer | null)[] = [];

    selectedFile: any
    imagePreview: string | ArrayBuffer | null = null
    existingImage: string | null = null
    updateForm! : FormGroup
    carId!: number;

    listOfOption: Array<{label: string, value: string}> = [];
    listOfBrands = ["BMW", "AUDI", "FERRARI", "TESLA", "VOLVO", "TOYOTA", "HONDA", "FORD", "NISSAN", "HYUNDAI", "LEXUS", "KIA", "CADILLAC","MERCEDES"]
    listOfType = ["Petrol", "Hybird", "Diesel", "Electric", "CNG"]
    listOfColor = ["Đỏ", "Trắng", "Xanh", "Đen", "Cam", "Nâu", "Bạc", "Xanh lá", "Tím"]
    listOfTransmission = ["Manual", "Automatic"]

    constructor(
      private adminService: AdminService,
      private activatedRoute: ActivatedRoute,
      private fb: FormBuilder,
      private message: NzMessageService,
      private router: Router
    ) {
      
    }

    
    ngOnInit() {
      this.carId = Number(this.activatedRoute.snapshot.params["id"]);
      this.updateForm = this.fb.group({
            name: [null, Validators.required],
            brand: [null, Validators.required],
            type: [null, Validators.required],
            color: [null, Validators.required],
            transmission: [null, Validators.required],
            price: [null, Validators.required],
            description: [null, Validators.required],
            year: [null, Validators.required],
            seats:[null, [Validators.required, Validators.min(1), Validators.max(60)]],
            quantity: [null, Validators.required],
            available: [false],
            // image: [null, Validators.required],
          });
          this.getCarById()
          this.getBrands()
    }

  getCarById() {
    this.adminService.getCarById(this.carId).subscribe((res) => {
      const carDto = res;
      this.updateForm.patchValue({
        ...res,
        brand: res.brandId 
      });

      // Hiển thị tất cả ảnh từ returnedImages
      if (res.returnedImages && res.returnedImages.length > 0) {
        this.imagePreviews = res.returnedImages.map((imgBase64: string) => {
          const isWebp = imgBase64.startsWith("UklG");
          const prefix = isWebp ? "data:image/webp;base64," : "data:image/jpeg;base64,";
          return prefix + imgBase64;
        });
      }
    });
  }


    onFilesSelected(event: any) {
      const files = event.target.files;
      if (files && files.length > 0) {
        this.selectedFiles = Array.from(files);
        this.imgChanged = true;
        this.imagePreviews = [];

        for (const file of this.selectedFiles) {
          const reader = new FileReader();
          reader.onload = () => {
            this.imagePreviews.push(reader.result);
          };
          reader.readAsDataURL(file);
        }

        this.existingImage = null; // Ẩn ảnh cũ
      }
    }


    updateCar() {
      this.isSpinning = true;
      if (this.updateForm.invalid) {
        this.isSpinning = false;
        this.message.error("Vui lòng nhập đúng và đầy đủ thông tin!", { nzDuration: 5000 });
        return;
      }
      const formData: FormData = new FormData();
      
      if (this.imgChanged && this.selectedFiles.length > 0) {
        this.selectedFiles.forEach(file => {
          formData.append("images", file); // nhiều ảnh dùng cùng key
        });
      }
    
      // Chỉ thêm các field vào formData nếu chúng đã được thay đổi
      const appendIfChanged = (key: string, formKey?: string) => {
        const value = this.updateForm.get(formKey || key)?.value;
        if (value !== null && value !== undefined && value !== '') {
          formData.append(key, value);
        }
      };
    
      appendIfChanged("brandId", "brand");
      appendIfChanged("name");
      appendIfChanged("type");
      appendIfChanged("color");
      appendIfChanged("transmission");
      appendIfChanged("description");
      appendIfChanged("price");
      appendIfChanged("quantity");
      appendIfChanged("seats");
      formData.append("available", this.updateForm.get("available")?.value ? "true" : "false");

      // Chỉ thêm `year` nếu nó thực sự được thay đổi
      const year = this.updateForm.get("year")?.value;
      if (year) {
        const formattedYear = new Date(year).toISOString().split('T')[0]; // "2022-01-01"
        formData.append("year", formattedYear);
      }

    
      console.log("FormData:", formData);
      this.adminService.updateCar(this.carId, formData).subscribe(
        (res) => {
          this.isSpinning = false;
          this.message.success("Cập nhật xe thành công", { nzDuration: 5000 });
          this.router.navigateByUrl("/admin/dashboard");
          console.log(res);
        },
        (error) => {
          this.isSpinning = false;
          this.message.error("Lỗi trong quá trình cập nhật", { nzDuration: 5000 });
        }
      );
    }
    
    
    getBrands() {
  this.adminService.getAllBrands().subscribe((res: any) => {
    this.brands = res;
  });
}

    previewImage(){
      const reader = new FileReader()
      reader.onload = () => {
        this.imagePreview = reader.result;
      }
      reader.readAsDataURL(this.selectedFile)
    }
    
  }


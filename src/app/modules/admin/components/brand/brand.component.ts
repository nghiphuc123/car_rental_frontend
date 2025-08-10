import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AdminService } from '../../services/admin.service';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';

@Component({
  selector: 'app-brand',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AdminSidebarComponent,
  ],
  templateUrl: './brand.component.html',
  styleUrl: './brand.component.css',
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BrandComponent {

    postBrandForm: FormGroup
    selectedFile: File | null = null;

    editBrandForm: FormGroup;
    isEditModalOpen = false;
    selectedEditFile: File | null = null;
    editingBrandId: number | null = null;

    searchKeyword: string = '';
    filteredBrands: any[] = [];

    editImagePreviewUrl: string | null = null;

    isModalOpen = false;
    brands: any[] = []; // Đây là danh sách brand bạn fetch từ API hoặc có sẵn

    constructor(private fb:FormBuilder,
      private http: HttpClient,
      private message: NzMessageService,
      private router: Router,
      private service: AdminService
    ) {
      this.postBrandForm = this.fb.group({
            name: [null, Validators.required],
            noidung: [null, Validators.required],
            image: [null]
          });

          this.editBrandForm = this.fb.group({
            name: [null, Validators.required],
            noidung: [null, Validators.required],
            image: [null]
          });
    }

    ngOnInit() {
      this.getBrands();
    }

    postBrand() {
      if (this.postBrandForm.valid && this.selectedFile) {
        const formData = new FormData();
        formData.append('name', this.postBrandForm.get('name')?.value);
        formData.append('noidung', this.postBrandForm.get('noidung')?.value);
        formData.append('image', this.selectedFile, this.selectedFile.name);
    
        this.service.postBrandFormData(formData).subscribe(
          (res: any) => {
            console.log('Thương hiệu đã được tạo:', res);
            this.message.success('Tạo thương hiệu thành công!');
            this.closeModal();
            this.getBrands(); // Fetch lại danh sách
            this.postBrandForm.reset(); // Reset form
            this.selectedFile = null;
          },
          (error: any) => {
            console.error('Lỗi tạo thương hiệu:', error);
            this.message.error('Tạo thương hiệu thất bại!');
          }
        );
      } else {
        console.error('Form không hợp lệ hoặc chưa chọn ảnh.');
      }
    }
    

    getBrands() {
      this.service.getAllBrands().subscribe(
        (res: any) => {
          console.log('Dữ liệu API trả về:', res);
    
          this.brands = (res.data || res || []).map((brand: any) => ({
            id: brand.id,
            name: brand.name,
            noidung: brand.noidung || '',
            processedImg: typeof brand.image === 'string' && brand.image.startsWith('data:image')
              ? brand.image  // Nếu ảnh đã là Base64, không cần thay đổi
              : 'data:image/jpeg;base64,' + brand.image  // Nếu không phải Base64, thêm tiền tố Base64
          }));
          this.filteredBrands = [...this.brands];
          console.log('Danh sách thương hiệu:', this.brands);
        },
        (error: any) => {
          console.error('Lỗi lấy danh sách thương hiệu:', error);
        }
      );
    }

    onSearchBrand() {
      const keyword = this.searchKeyword.trim().toLowerCase();

      if (!keyword) {
        this.filteredBrands = [...this.brands];
      } else {
        this.filteredBrands = this.brands.filter(brand =>
          brand.name.toLowerCase().includes(keyword) ||
          brand.noidung.toLowerCase().includes(keyword)
        );
      }
    }


    
    arrayBufferToBase64(buffer: number[]): string {
      let binary = '';
      const bytes = new Uint8Array(buffer);
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return window.btoa(binary);
    }
    
    
    deleteBrandById(id: number) {
      if (confirm('Bạn có chắc chắn muốn xóa thương hiệu này?')) {
        this.service.deleteBrand(id).subscribe({
          next: () => {
            this.message.success('Xóa thương hiệu thành công!');
            // Gọi lại API để lấy danh sách thương hiệu mới nhất
            this.getBrands(); // Tự động cập nhật danh sách sau khi xóa
          },
          error: (error) => {
            console.error('Lỗi khi xóa thương hiệu:', error);
            this.message.error('Xóa thương hiệu thất bại!');
          }
        });
      }
    }

    loadBrandList() {
      this.service.getAllBrands().subscribe((res) => {
        this.brands = res; // hoặc tùy biến theo dữ liệu của bạn
      });
    }


    openEditModal(brand: any) {
        this.isEditModalOpen = true;
        this.editingBrandId = brand.id;

        this.editBrandForm.patchValue({
          name: brand.name,
          noidung: brand.noidung || '',
          image: null
        });

         this.editImagePreviewUrl = brand.processedImg;
        this.selectedEditFile = null;
      }

      onEditImageChange(event: any) {
        const file = event.target.files[0];
        if (file) {
          this.selectedEditFile = file;

          // Tạo preview từ File
          const reader = new FileReader();
          reader.onload = () => {
            this.editImagePreviewUrl = reader.result as string;
          };
          reader.readAsDataURL(file);
        }
      }


    

    onImageChange(event: any) {
      this.selectedFile = event.target.files[0];
      // Không cố gắng gán reader.result vào form control 'image' nữa
    }


  submitEditForm() {
    if (!this.editBrandForm.valid || this.editingBrandId === null) return;

    const formData = new FormData();
    formData.append('name', this.editBrandForm.value.name);
    formData.append('noidung', this.editBrandForm.value.noidung || '');

    if (this.selectedEditFile) {
      formData.append('image', this.selectedEditFile);
    }

    this.service.updateBrand(this.editingBrandId, formData).subscribe({
      next: (res: any) => {
        console.log('Cập nhật thành công', res);
        this.message.success('Cập nhật thương hiệu thành công!');
        this.closeEditModal();
        this.getBrands();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Lỗi khi cập nhật thương hiệu', err);
        this.message.error('Cập nhật thương hiệu thất bại!');
      }
    });
  }


    openModal() {
      this.isModalOpen = true;
    }

    closeModal() {
      this.isModalOpen = false;
    }

    closeEditModal() {
      this.isEditModalOpen = false;
      this.editBrandForm.reset();
      this.editingBrandId = null;
      this.selectedEditFile = null;
    }

}

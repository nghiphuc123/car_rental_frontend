import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { AuthService } from '../../services/auth/auth.service';
import { ReactiveFormsModule } from '@angular/forms'; // Thêm dòng này
import { NzMessageService } from 'ng-zorro-antd/message';
import { Router } from '@angular/router';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    ReactiveFormsModule,
    FormsModule,
    NzRadioModule
  ],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;
  gplxImage!: File;
  cmndImage!: File;
  isSelfDrive: boolean = true;


  constructor(private fb: FormBuilder,
    private authService: AuthService,
    private message:NzMessageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm(); // Gọi phương thức khởi tạo form
  }

  private initForm() {
    this.signupForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      address: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^(0|\\+84)[0-9]{9}$')]],
      isSelfDrive: [true, Validators.required],
    });
  }

register() {
  const formData = new FormData();
  formData.append('email', this.signupForm.get('email')?.value);
  formData.append('password', this.signupForm.get('password')?.value);
  formData.append('name', this.signupForm.get('name')?.value);
  formData.append('address', this.signupForm.get('address')?.value);
  formData.append('phone', this.signupForm.get('phone')?.value);

  if (this.gplxImage) {
    formData.append('gplxImage', this.gplxImage);
  }
  if (this.cmndImage) {
    formData.append('cmndImage', this.cmndImage);
  }

  this.authService.register(formData).subscribe({
    next: (res) => {
      if (res.id != null) {
        this.message.success('Đăng ký thành công', { nzDuration: 5000 });
        this.router.navigateByUrl('login');
      } else {
        this.message.error('Có lỗi xảy ra, vui lòng thử lại', { nzDuration: 5000 });
      }
    },
    error: (err) => {
      const errorMsg = typeof err.error === 'string' ? err.error : 'Email đã tồn tại';
      this.message.error(errorMsg, { nzDuration: 5000 });
    }
  });
}





  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  onFileChange(event: any, type: 'gplx' | 'cmnd') {
    const file = event.target.files[0];
    if (file) {
      if (type === 'gplx') {
        this.gplxImage = file;
      } else {
        this.cmndImage = file;
      }
    }
  }

}

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { AuthService } from '../../services/auth/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { StorageService } from '../../services/storage/storage.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NzMessageService } from 'ng-zorro-antd/message';



@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    NzCardModule,
    NzInputModule,
    NzButtonModule,
    NzIconModule,
    NzFormModule,
    ReactiveFormsModule,
    RouterModule,
    NzIconModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  isSpinning: boolean = false;
  loginForm!: FormGroup;

  isPasswordVisible: boolean = false;


  constructor(private fb: FormBuilder, private authService: AuthService,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private router: Router,
  ) {}

ngOnInit() {
  this.loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  this.route.queryParamMap.subscribe(params => {
    const token = params.get('jwt');
    const userId = params.get('userId');
    const role = params.get('role');

    if (token && userId && role) {
      StorageService.saveToken(token);
      StorageService.saveUser({ id: userId, role: role });

      if (role === 'ADMIN') {
        this.router.navigate(['/admin/dashboard']);
      } else {
        this.router.navigate(['/customer/dashboard']);
      }
    }
  });
}


login() {
    if (this.loginForm.invalid) {
      this.message.warning('Please enter valid email and password');
      return;
    }
    this.isSpinning = true;
    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        this.isSpinning = false;
        if (res.userId && res.jwt && res.userRole) {
          const user = {
            id: res.userId,
            role: res.userRole
          };
          StorageService.saveUser(user);
          StorageService.saveToken(res.jwt);

          if (StorageService.isAdminLoggedIn()) {
            this.router.navigateByUrl("/admin/dashboard");
          } else if (StorageService.isCustomerLoggedIn()) {
            this.router.navigateByUrl("/customer/dashboard");
          } else {
            this.message.error("User role không hợp lệ");
          }
        } else {
          this.message.error("Đăng nhập thất bại: dữ liệu không hợp lệ");
        }
      },
      error: (err) => {
        this.isSpinning = false;
        this.message.error("Đăng nhập thất bại: email hoặc mật khẩu không đúng");
      }
    });
  }

  loginWithGoogle() {
    window.location.href = 'http://localhost:8080/oauth2/authorization/google';
  }

}

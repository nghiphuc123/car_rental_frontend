  import { Component } from '@angular/core';
  import { CustomerService } from '../../services/customer.service';
  import { ActivatedRoute, Router, RouterModule } from '@angular/router';
  import { CommonModule } from '@angular/common';
  import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
  import { StorageService } from '../../../../auth/services/storage/storage.service';
  import { NzMessageService } from 'ng-zorro-antd/message';
  import { error } from 'console';

  @Component({
    selector: 'app-book-car',
    standalone: true,
    imports: [
      CommonModule,
      RouterModule,
      FormsModule,
      ReactiveFormsModule
    ],
    templateUrl: './book-car.component.html',
    styleUrl: './book-car.component.css'
  })
  export class BookCarComponent {

    carId!: number;
    car: any
    processedImage: any
    validateForm!: FormGroup

    isSelfDriving: boolean = true;

    quantityExceeds = false;

    showFullDescription = false;

    toggleDescription() {
      this.showFullDescription = !this.showFullDescription;
    }


    processedImgs: string[] = [];
    currentImageIndex = 0;

    fromDate!: string;
    toDate!: string;
    dateFormat!: "DD-MM-YYYY"

    comments: any[] = [];
    commentForm!: FormGroup;

    isSubmitting = false;

    ratings: any[] = [];
    ratingForm!: FormGroup;
    averageStar: number = 0;

    showRatingModal = false;

    showTermsModal = false;
    userInfo: any;


    constructor(private service: CustomerService,
        private activatedRoute: ActivatedRoute,
        private fb: FormBuilder,
        private message: NzMessageService,
        private router: Router
      ) { }

      ngOnInit() {
    this.carId = Number(this.activatedRoute.snapshot.params["id"]);
    this.validateForm = this.fb.group({
      toDate: [null, Validators.required],
      fromDate: [null, Validators.required],
      agreed: [false, Validators.requiredTrue],
      quantity: [1, [Validators.required, Validators.min(1)]],
      isSelfDriving: [true, Validators.required]
    });
    this.getCarById();
    this.commentForm = this.fb.group({
      content: ['', Validators.required]
    });

    this.validateForm.get('quantity')?.valueChanges.subscribe((val) => {
      if (this.car && val <= this.car.quantity) {
        this.quantityExceeds = false;
      }
    });

    this.getComments();

    this.ratingForm = this.fb.group({
      star: [null, Validators.required],
      content: [null]
    });
    this.getRatings();

    // === THAY ĐỔI Ở ĐÂY ===
    const currentUserId = StorageService.getUserId();
    if (currentUserId) {
      this.service.getUserById(Number(currentUserId)).subscribe({
        next: (userFromApi) => {
          this.userInfo = userFromApi;
          console.log("UserInfo loaded from API:", this.userInfo);
        },
        error: (err) => {
          console.error("Lỗi khi tải thông tin người dùng từ API:", err);
          this.message.error("Không thể tải thông tin người dùng.");
        }
      });
    } else {
      console.warn("User ID not found in StorageService. User info will be empty.");
      this.userInfo = null; // Đảm bảo userInfo là null nếu không có userId
    }
    // ======================

      setInterval(() => {
        if (this.processedImgs.length > 1) {
          this.currentImageIndex = (this.currentImageIndex + 1) % this.processedImgs.length;
        }
      }, 3000);
  }

  

    getCarById() {
      this.service.getCarById(this.carId).subscribe((res) => {
        this.car = res;
        this.processedImgs = (res.returnedImages || []).map((img: string) =>
          img.startsWith('data:image') ? img : `data:image/jpeg;base64,${img}`
        );
      });
    }

    prevImage() {
      if (this.processedImgs.length > 0) {
        this.currentImageIndex = (this.currentImageIndex - 1 + this.processedImgs.length) % this.processedImgs.length;
      }
    }

    nextImage() {
      if (this.processedImgs.length > 0) {
        this.currentImageIndex = (this.currentImageIndex + 1) % this.processedImgs.length;
      }
    }

    


  bookACar(data: any) {
    if (this.isSubmitting) return; 
    if (this.validateForm.invalid) {
      this.message.warning("Vui lòng hoàn tất các trường và đồng ý điều khoản!");
      return;
    }

      const isSelfDriving = this.validateForm.value.isSelfDriving;

      if (!this.userInfo) {
        this.message.warning("Không tìm thấy thông tin người dùng.");
        return;
      }

      if (isSelfDriving) {
        // Nếu tự lái, cần GPLX + CMND + SĐT + Địa chỉ
        if (
          !this.userInfo.driverLicenseImage ||
          !this.userInfo.identityCardImage ||
          !this.userInfo.phone ||
          !this.userInfo.address
        ) {
          this.message.warning("Vui lòng cập nhật đầy đủ thông tin cá nhân (CMND, GPLX, SĐT, Địa chỉ) trước khi đặt xe tự lái.");
          return;
        }
      } else {
        // Nếu có tài xế, cần CMND + Họ tên + Email + SĐT + Địa chỉ
        if (
          !this.userInfo.identityCardImage ||
          !this.userInfo.name ||
          !this.userInfo.email ||
          !this.userInfo.phone ||
          !this.userInfo.address
        ) {
          this.message.warning("Vui lòng cập nhật đầy đủ CMND, Họ tên, Email, SĐT và Địa chỉ trước khi đặt xe có tài xế.");
          return;
        }
      }




    // Kiểm tra vượt quá số lượng xe
    // if (data.quantity > this.car.quantity) {
    //   this.quantityExceeds = true;
    //   return;
    // }

    if (new Date(data.fromDate) > new Date(data.toDate)) {
      this.message.warning("Ngày bắt đầu không được sau ngày kết thúc!");
      return;
    }


    this.quantityExceeds = false;

    const toIsoDate = (date: any): string => {
      if (typeof date === 'string') return date.split('T')[0];
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    };



    const now = new Date()
    const bookACarDto = {
      fromDate: toIsoDate(data.fromDate),
      toDate: toIsoDate(data.toDate),
      userId: StorageService.getUserId(),
      carId: this.carId,
      quantity: data.quantity,
      bookCarStatus: 'PENDING',
      createdDate: now.toISOString(),
      isSelfDriving: this.validateForm.value.isSelfDriving
    };
    

    this.service.bookACar(bookACarDto).subscribe({
      next: () => {
        console.log('bookACarDto', bookACarDto);
        this.message.success("Đặt xe thành công!");
        this.router.navigateByUrl("/customer/dashboard");
      },
        error: (err) => {
        if (err.status === 400) {
          this.message.error("Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.");
        } else if (err.status === 500) {
          this.message.error("Lỗi hệ thống. Vui lòng thử lại sau.");
        } else {
          this.message.error("Không thể đặt xe. Vui lòng thử lại.");
        }
      }
    });
  }


    getComments() {
    this.service.getCommentsByCarId(this.carId).subscribe({
      next: (res) => this.comments = res,
      error: (err) => console.error("Lỗi khi lấy comments:", err)
    });
  }

  submitComment() {
    if (this.commentForm.invalid) return;

    const userId = StorageService.getUserId();
    const content = this.commentForm.value.content;

    this.service.addComment(userId, this.carId, content).subscribe({
      next: (res) => {
        this.comments.push(res); // Cập nhật bình luận ngay lập tức
        this.commentForm.reset(); // Clear form
        this.message.success("Đã gửi bình luận!");
      },
      error: (err) => {
        console.error("Lỗi gửi comment:", err);
        this.message.error("Gửi bình luận thất bại.");
      }
    });
  }

openTerms() {
  const user = StorageService.getUserId(); // Đây là userId, không phải toàn bộ đối tượng user
  if (!user) {
    this.message.warning("Bạn cần đăng nhập để xem điều khoản chi tiết.");
    return;
  }
  // Dòng này gán userId vào userInfo, chứ không phải đối tượng user đầy đủ
  // this.userInfo = user; 
  // Dòng này cần phải là:
  // this.userInfo = this.user; // Nếu bạn muốn dùng biến `user` đã được lấy từ API trong ngOnInit
  // Hoặc:
  // this.userInfo = StorageService.getUser(); // Nếu bạn muốn dùng thông tin từ localStorage (ít đáng tin cậy hơn)
  // HOẶC TỐT NHẤT: Đảm bảo userInfo đã được gán từ cuộc gọi API trong ngOnInit
  // this.userInfo = this.userInfo; // (nó đã được gán rồi)
  this.showTermsModal = true;
}




  getRatings() {
    this.service.getRatingsByCarId(this.carId).subscribe({
      next: (ratings) => {
        this.ratings = ratings;
        console.log('ratings', ratings)
        this.calculateAverageStar(); // ✅ tính trung bình ngay sau khi lấy
      },
      error: (err) => {
        console.error("Không lấy được rating:", err);
      }
    });
  }

  calculateAverageStar() {
    if (this.ratings.length > 0) {
      const total = this.ratings.reduce((sum, r) => sum + r.score, 0);
      this.averageStar = parseFloat((total / this.ratings.length).toFixed(1));
    } else {
      this.averageStar = 0;
    }
  }


  submitRating() {
    if (this.ratingForm.invalid) return;

    const star = this.ratingForm.value.star;
    const content = this.ratingForm.value.content || '';
    const userId = StorageService.getUserId();

    this.service.addRating(userId, this.carId, star, content).subscribe({
      next: (res) => {
        this.ratings.push(res);
        this.ratingForm.reset();
        this.calculateAverageStar();
        this.message.success("Cảm ơn bạn đã đánh giá!");
        this.showRatingModal = false; // Đóng modal sau khi gửi thành công
      },
      error: (err) => {
        console.error("Lỗi gửi rating:", err);
        this.message.error("Gửi đánh giá thất bại.");
      }
    });
  }




  }

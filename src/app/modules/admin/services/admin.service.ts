import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { StorageService } from '../../../auth/services/storage/storage.service';

const BASE_URL = "http://localhost:8080";

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  constructor(private http: HttpClient) { }

  postCar(carDto: any): Observable<any> {
    return this.http.post(BASE_URL + "/api/admin/car", carDto, {
      headers: this.createAuthorizationHeader()
    });
  }

  getAllCars(): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/cars", {
      headers: this.createAuthorizationHeader()
    })
  }


  deleteCar(id: number): Observable<any> {
    return this.http.delete(BASE_URL + "/api/admin/car/" + id, {
      headers: this.createAuthorizationHeader()
    })
  }

  getCarById(id: number): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/car/" + id, {
      headers: this.createAuthorizationHeader()
    })
  }

  updateCar(carId: number, carDto: any): Observable<any> {
    return this.http.put(BASE_URL + "/api/admin/car/" + carId, carDto, {
      headers: this.createAuthorizationHeader()
    })
  }

  getCarBookings(): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/car/bookings", {
      headers: this.createAuthorizationHeader()
    })
  }

  changeBookingStatus(bookingId: number, status: string): Observable<any> {
    return this.http.get(BASE_URL + `/api/admin/car/booking/${bookingId}/${status}`, {
      headers: this.createAuthorizationHeader()
    })
  }

  searchCar(searchCarDto: any): Observable<any> {
    return this.http.post(BASE_URL + "/api/admin/car/search", searchCarDto, {
      headers: this.createAuthorizationHeader()
    });
  }

  // Hàm mới để gửi FormData cho việc tạo thương hiệu
  postBrandFormData(formData: FormData): Observable<any> {
    const headers = this.createAuthorizationHeader();
    return this.http.post(BASE_URL + "/api/admin/brands", formData, { headers });
  }

  getBookingsByUserId(userId: number): Observable<any> {
    return this.http.get(`${BASE_URL}/api/admin/car/bookings/${userId}`, {
      headers: this.createAuthorizationHeader()
    });
  }

  // CHUẨN: Trả về HttpResponse<any>
  deleteManyCars(ids: number[]): Observable<HttpResponse<any>> {
    return this.http.delete<HttpResponse<any>>(`${BASE_URL}/api/admin/cars/delete-many`, {
      headers: this.createAuthorizationHeader(),
      body: ids
    });
  }

  deleteBooking(bookingId: number): Observable<any> {
  return this.http.delete(`${BASE_URL}/api/admin/booking/${bookingId}`, {
    headers: this.createAuthorizationHeader(),
    responseType: 'text' // nếu backend trả về chuỗi thông báo
  });
}

  // Hàm cũ (có thể xóa nếu bạn chỉ muốn dùng postBrandFormData)
  // postBrand(brandDto: any): Observable<any>{
  //   return this.http.post(BASE_URL + "/api/admin/brands", brandDto, {
  //     headers: this.createAuthorizationHeader()
  //   });
  // }

  getAllBrands(): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/getAll", {
      headers: this.createAuthorizationHeader()
    })
  }

    getBrandById(id: number): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/brand/" + id, {
      headers: this.createAuthorizationHeader()
    })
  }

  deleteBrand(id: number): Observable<any> {
    return this.http.delete(BASE_URL + "/api/admin/brands/" + id, {
      headers: this.createAuthorizationHeader(),
      responseType: 'text'
    })
  }

    updateBrand(brandId: number, brandDto: any): Observable<any> {
    return this.http.put(BASE_URL + "/api/admin/brands/" + brandId, brandDto, {
      headers: this.createAuthorizationHeader()
    })
  }

  getAllUsers(): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/users", {
      headers: this.createAuthorizationHeader()
    })
  }

      getUserById(id: number): Observable<any> {
        return this.http.get(BASE_URL + "/api/admin/users/" + id, {
          headers: this.createAuthorizationHeader()
        })
      }

  updateUser(userId: number, userDto: any): Observable<any> {
    return this.http.put(BASE_URL + "/api/admin/users/" + userId, userDto, {
      headers: this.createAuthorizationHeader()
    })
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(BASE_URL + "/api/admin/users/" + id, {
      headers: this.createAuthorizationHeader()
    })
  }

    getAllTours(): Observable<any> {
    return this.http.get(BASE_URL + "/api/admin/tours", {
      headers: this.createAuthorizationHeader()
    })
  }

    deleteTour(id: number): Observable<any> {
    return this.http.delete(BASE_URL + "/api/admin/tour/" + id, {
      headers: this.createAuthorizationHeader(),
      // responseType: 'text'
    })
  }

    createTour(tourDto: any): Observable<any> {
      return this.http.post(BASE_URL + "/api/admin/tour", tourDto, {
        headers: this.createAuthorizationHeader()
      });
    }


      getAllContacts(): Observable<any> {
        return this.http.get(BASE_URL + "/api/admin/getAllContact", {
          headers: this.createAuthorizationHeader()
        })
      }

        deleteContact(id: number): Observable<any> {
          return this.http.delete(BASE_URL + "/api/admin/contact/" + id, {
            headers: this.createAuthorizationHeader(),
            responseType: 'text'
          })
        }

        getBookingById(bookingId: number): Observable<any> {
          return this.http.get(`${BASE_URL}/api/admin/booking/${bookingId}`, {
            headers: this.createAuthorizationHeader()
          });
        }

    sendMailContact(to: string, subject: string, content: string): Observable<any> {
      const body = { to, subject, content };
      return this.http.post(BASE_URL + "/api/email/send_contact", body, {
        headers: this.createAuthorizationHeader()
      });
    }


      approveCancelBooking(bookingId: number): Observable<any> {
        return this.http.put(
          `${BASE_URL}/api/admin/booking/${bookingId}/approve-cancel`,
          {},
          {
            headers: this.createAuthorizationHeader(),
            responseType: 'text' // Có thể trả về plain text từ backend
          }
        );
      }

      // Gọi hàm autoReturnCars trên backend để test thủ công
      triggerAutoReturn(): Observable<any> {
        return this.http.post(`${BASE_URL}/api/admin/bookings/auto-return`, {}, {
          headers: this.createAuthorizationHeader(),
          responseType: 'text' // nếu backend trả về chuỗi
        });
      }


  createAuthorizationHeader(): HttpHeaders {
    const token = StorageService.getToken();

    if (!token) {
      console.error("Token không tồn tại! Hãy kiểm tra đăng nhập.");
      return new HttpHeaders(); // Trả về header trống để tránh lỗi request
    }

    return new HttpHeaders({
      'Authorization': `Bearer ${token}`, // ✅ Thêm khoảng trắng đúng chuẩn
    });
  }

}
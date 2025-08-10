import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StorageService } from '../../../auth/services/storage/storage.service';

const CUSTOMER_URL = "http://localhost:8080";

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  constructor(private http: HttpClient) { }

  getAllCars(): Observable<any> {
    return this.http.get(CUSTOMER_URL + "/api/customer/cars", {
        headers: this.createAuthorizationHeader()
    })
  }

  getCarById(carId: number): Observable<any> {
    return this.http.get(CUSTOMER_URL + "/api/customer/car/" + carId, {
        headers: this.createAuthorizationHeader()
    })
  }

  bookACar(bookACarDto: any): Observable<any> {
    return this.http.post(CUSTOMER_URL + "/api/customer/car/book", bookACarDto, {
        headers: this.createAuthorizationHeader()
    })
  }

  getBookingsByUserId(): Observable<any> {
    const userId = StorageService.getUserId();
    if (!userId) {
      // console.error("Không tìm thấy userId! Có thể chưa đăng nhập.");
      return new Observable(); // Tránh gọi API sai
    }

    
    const url = `${CUSTOMER_URL}/api/customer/car/bookings/${userId}`;
    // console.log("Đang gọi API:", url); // Kiểm tra URL trước khi request
    
    return this.http.get(url, { 
      headers: this.createAuthorizationHeader() 
    });
  }

    getAllBrands(): Observable<any> {
      return this.http.get(CUSTOMER_URL + "/api/customer/brands", {
        headers: this.createAuthorizationHeaderIfLoggedIn()
      })
    }

    getBrandById(brandId: number): Observable<any> {
      return this.http.get(CUSTOMER_URL + "/api/customer/brand/" + brandId, {
          headers: this.createAuthorizationHeader()
      })
    }
  
    searchCar(searchCarDto: any): Observable<any> {
      return this.http.post(CUSTOMER_URL + "/api/customer/car/search", searchCarDto, {
        headers: this.createAuthorizationHeaderIfLoggedIn()
      });
    }  

    getUserById(userId: number): Observable<any> {
      return this.http.get(CUSTOMER_URL + "/api/customer/users/" + userId, {
        headers: this.createAuthorizationHeader()
      });
    }
    
    getCurrentUser(): Observable<any> {
      const userId = Number(localStorage.getItem('userId'));
      return this.getUserById(userId);
    }

    getCarsByBrandId(brandId: number): Observable<any[]> {
      return this.http.get<any[]>(`${CUSTOMER_URL}/api/customer/brand/${brandId}/cars`, {
        headers: this.createAuthorizationHeader()
      });
    }

    sendContact(contactData: any): Observable<any> {
      return this.http.post(CUSTOMER_URL + "/api/customer/contact", contactData, {
        headers: this.createAuthorizationHeader(),
        responseType: 'text'
      });
    }

    getAllTours(): Observable<any> {
      return this.http.get(CUSTOMER_URL + "/api/customer/tours", {
        headers: this.createAuthorizationHeader() 
      })
    }

      sendMailContact(to: string, subject: string, content: string): Observable<any> {
        const body = { to, subject, content };
        return this.http.post(CUSTOMER_URL + "/api/email/send_contact", body, {
          headers: this.createAuthorizationHeader()
        });
      }

      getCommentsByCarId(carId: number): Observable<any[]> {
        return this.http.get<any[]>(`${CUSTOMER_URL}/api/comments/car/${carId}`, {
          headers: this.createAuthorizationHeader()
        });
      }

      addComment(userId: string, carId: number, content: string): Observable<any> {
        return this.http.post(`${CUSTOMER_URL}/api/comments/car/${carId}/user/${userId}`, content, {
          headers: this.createAuthorizationHeader().set('Content-Type', 'text/plain')
        });
      }

      getRatingsByCarId(carId: number): Observable<any[]> {
        return this.http.get<any[]>(`${CUSTOMER_URL}/api/ratings/car/${carId}`, {
          headers: this.createAuthorizationHeader()
        });
      }


    addRating(userId: string, carId: number, star: number, content: string = ""): Observable<any> {
      const params = {
        score: star,
        content: content || ""  // Tránh null
      };

      return this.http.post(`${CUSTOMER_URL}/api/ratings/car/${carId}/user/${userId}`, null, {
        headers: this.createAuthorizationHeader(),
        params: params
      });
    }

    updateUser(userId: number, userData: any): Observable<any> {
      return this.http.put(`${CUSTOMER_URL}/api/customer/users/${userId}`, userData, {
        headers: this.createAuthorizationHeader()
      });
    }

    createMomoPayment(paymentData: any): Observable<any> {
      return this.http.post(`${CUSTOMER_URL}/api/momo/create-payment`, paymentData, {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      });
    }

    createVNPayPayment(amount: number): Observable<string> {
      return this.http.get(`${CUSTOMER_URL}/api/vnpay/create`, {
        headers: this.createAuthorizationHeader(),
        params: { amount: amount.toString() },
        responseType: 'text' // Vì backend trả về chuỗi URL thanh toán
      });
    }


    cancelBooking(bookingId: number, userId: number): Observable<any> {
      return this.http.delete(
        `${CUSTOMER_URL}/api/customer/car/bookings/${bookingId}?userId=${userId}`,
        {
          headers: this.createAuthorizationHeader()
        }
      );
    }





  createAuthorizationHeader(): HttpHeaders {
      const token = StorageService.getToken();
    
      if (!token) {
        console.error("⚠️ Token không tồn tại! Hãy kiểm tra đăng nhập.");
        return new HttpHeaders(); // Trả về header trống để tránh lỗi request
      }
    
      return new HttpHeaders({
        'Authorization': `Bearer ${token}`, // Thêm khoảng trắng đúng chuẩn
      });
    }

    createAuthorizationHeaderIfLoggedIn(): HttpHeaders {
      const token = StorageService.getToken();
      if (token) {
        return new HttpHeaders({
          'Authorization': `Bearer ${token}`
        });
      }
      return new HttpHeaders(); // Trả về trống nếu chưa đăng nhập
    }

}

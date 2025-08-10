import { Injectable } from '@angular/core';

const TOKEN = 'token';
const USER = 'user';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private static get localStorage(): Storage | null {
    return typeof window !== 'undefined' ? window.localStorage : null;
  }

  static saveToken(token: string): void {
    this.localStorage?.setItem(TOKEN, token);
  }

  static saveUser(user: any): void {
    this.localStorage?.setItem(USER, JSON.stringify(user));
  }

  static getUserId(): string {
    const user = this.getUser();
    return user?.id ?? ''; // Nếu user hoặc user.id không tồn tại, trả về chuỗi rỗng
  }
  

  static getToken(): string | null {
    return this.localStorage?.getItem(TOKEN) || null;
  }

  static getUser(): any | null {
    const user = this.localStorage?.getItem(USER);
    return user ? JSON.parse(user) : null;
  }

  static getUserRole(): string {
    const user = this.getUser();
    return user ? user.role : '';
  }

  static isAdminLoggedIn(): boolean {
    return this.getToken() !== null && this.getUserRole() === 'ADMIN';
  }

  static isCustomerLoggedIn(): boolean {
    return this.getToken() !== null && this.getUserRole() === 'CUSTOMER';
  }

  static logout(): void{
    window.localStorage.removeItem(TOKEN)
    window.localStorage.removeItem(USER)
  }
}

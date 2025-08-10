import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerDashboardComponent } from './components/customer-dashboard/customer-dashboard.component';
import { BookCarComponent } from './components/book-car/book-car.component';
import { MyBookingsComponent } from './components/my-bookings/my-bookings.component';
import { DetailsBookingsComponent } from './components/details-bookings/details-bookings.component';
import { SearchCustomerComponent } from './components/search-customer/search-customer.component';
import { CustomerInformationComponent } from './components/customer-information/customer-information.component';
import { BrandDetailsComponent } from './components/brand-details/brand-details.component';
import { PaymentComponent } from './components/payment/payment.component';

const routes: Routes = [
  { path:'dashboard', component: CustomerDashboardComponent },
  { path: 'book/:id', component: BookCarComponent},
  {path: 'my-bookings', component: MyBookingsComponent},
  {path:'details/:id', component: DetailsBookingsComponent},
  {path:'search', component: SearchCustomerComponent},
  {path:'information', component: CustomerInformationComponent},
  {path:'brand-details/:id', component: BrandDetailsComponent},
  {path: 'payment/:id', component: PaymentComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CustomerRoutingModule { }

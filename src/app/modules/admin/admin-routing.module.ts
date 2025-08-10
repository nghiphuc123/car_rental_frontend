import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { PostCarComponent } from './components/post-car/post-car.component';
import { UpdateCarComponent } from './components/update-car/update-car.component';
import { GetBookingsComponent } from './components/get-bookings/get-bookings.component';
import { SearchCarComponent } from './components/search-car/search-car.component';
import { BrandComponent } from './components/brand/brand.component';
import { AdminSidebarUserComponent } from './components/admin-sidebar-user/admin-sidebar-user.component';
import { TourComponent } from './components/tour/tour.component';
import { ContactComponent } from './components/contact/contact.component';
import { GetBookingsDetailsComponent } from './components/get-bookings-details/get-bookings-details.component';

const routes: Routes = [
  {path:'dashboard', component: AdminDashboardComponent},
  {path:'car', component: PostCarComponent},
  {path:'car/:id', component: UpdateCarComponent},
  {path:'bookings', component: GetBookingsComponent},
  {path:'search', component: SearchCarComponent},
  {path:'brand', component: BrandComponent},
  {path:'user', component:AdminSidebarUserComponent},
  {path:'tour', component: TourComponent},
  {path:'contact', component: ContactComponent},
  { path: 'booking/:bookingId/details', component: GetBookingsDetailsComponent }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
 
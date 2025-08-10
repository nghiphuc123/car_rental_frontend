import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { SignupComponent } from './auth/components/signup/signup.component';
import { LoginComponent } from './auth/components/login/login.component';
import { CustomerDashboardComponent } from './modules/customer/components/customer-dashboard/customer-dashboard.component';
import { SearchCustomerComponent } from './modules/customer/components/search-customer/search-customer.component';
import { BrandDetailsComponent } from './modules/customer/components/brand-details/brand-details.component';

export const routes: Routes = [
    {path:'register', component:SignupComponent},
    {path:'login', component:LoginComponent},
    {path:'brand-details/:id', component: BrandDetailsComponent},

    { path: '', redirectTo: 'home', pathMatch: 'full' },
    {
        path: 'home',
        loadComponent: () =>
          import('./modules/customer/components/customer-dashboard/customer-dashboard.component')
            .then(m => m.CustomerDashboardComponent)
      },
    {path:'admin', loadChildren: () => import("./modules/admin/admin.module").then(m => m.AdminModule)},
    {path:'customer', loadChildren: () => import("./modules/customer/customer.module").then(m => m.CustomerModule)},
];  

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule]
})

export class AppRoutingModule { }

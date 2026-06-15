import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { SystemdComponent } from './components/systemd/systemd.component';
import { PowerComponent } from './components/power/power.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'services', component: SystemdComponent, canActivate: [AuthGuard] },
  { path: 'power', component: PowerComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '' }
];

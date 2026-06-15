import { Routes } from '@angular/router';

import { LoginComponent } from './features/auth/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { SystemdComponent } from './features/systemd/systemd.component';
import { PowerComponent } from './features/power/power.component';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'services', component: SystemdComponent, canActivate: [AuthGuard] },
  { path: 'power', component: PowerComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '' }
];

import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { ShellComponent } from './components/shell/shell.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { SystemdComponent } from './components/systemd/systemd.component';
import { FilesComponent } from './components/files/files.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: DashboardComponent },
      { path: 'services', component: SystemdComponent },
      { path: 'files', component: FilesComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];

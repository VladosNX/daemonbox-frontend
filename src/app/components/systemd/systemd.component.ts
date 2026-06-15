import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SystemdServiceApi } from '../../services/systemd.service';
import { SystemdService } from '../../models/api.types';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-systemd',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './systemd.component.html',
  styleUrls: ['./systemd.component.scss']
})
export class SystemdComponent {
  services: SystemdService[] = [];

  constructor(
    private api: SystemdServiceApi,
    private authService: AuthService,
    private router: Router
  ) {
    this.load();
  }

  load() {
    this.api.list().subscribe({
      next: data => this.services = data,
      error: err => console.error('Failed to load services', err)
    });
  }

  act(name: string, action: string) {
    this.api.action(name, action).subscribe({
      next: () => this.load(),
      error: err => console.error(`Failed to ${action} ${name}`, err)
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

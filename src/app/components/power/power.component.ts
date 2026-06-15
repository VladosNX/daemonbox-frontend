import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { PowerService } from '../../services/power.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-power',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './power.component.html',
  styleUrls: ['./power.component.scss']
})
export class PowerComponent {

  constructor(
    private power: PowerService,
    private authService: AuthService,
    private router: Router
  ) {}

  confirmShutdown() {
    if (confirm('Shutdown system?')) {
      this.power.shutdown().subscribe({
        error: err => console.error('Shutdown failed', err)
      });
    }
  }

  confirmReboot() {
    if (confirm('Reboot system?')) {
      this.power.reboot().subscribe({
        error: err => console.error('Reboot failed', err)
      });
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

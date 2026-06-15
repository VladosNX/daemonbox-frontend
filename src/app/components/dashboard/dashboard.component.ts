import { Component, signal, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MetricsService } from '../../services/metrics.service';
import { Metrics } from '../../models/api.types';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  private metricsService = inject(MetricsService);
  private authService = inject(AuthService);
  private router = inject(Router);

  metrics = signal<Metrics | null>(null);

  constructor() {
    effect((onCleanup) => {
      const id = setInterval(() => {
        this.metricsService.getMetrics().subscribe({
          next: (data) => this.metrics.set(data),
          error: (err) => console.error('Failed to load metrics', err)
        });
      }, 3000);

      onCleanup(() => clearInterval(id));
    });
  }

  bytesToGb(bytes: number) {
    return Number(bytes / 1024 / 1024 / 1024).toFixed(2);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

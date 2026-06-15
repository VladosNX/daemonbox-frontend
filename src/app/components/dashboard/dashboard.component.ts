import { Component, signal, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MetricsService } from '../../services/metrics.service';
import { PowerService } from '../../services/power.service';
import { Metrics } from '../../models/api.types';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, ConfirmDialogComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  private metricsService = inject(MetricsService);
  private powerService = inject(PowerService);
  private authService = inject(AuthService);
  private router = inject(Router);

  metrics = signal<Metrics | null>(null);

  readonly showShutdownDialog = signal(false);
  readonly showRebootDialog = signal(false);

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

  confirmShutdown() {
    this.showShutdownDialog.set(true);
  }

  onShutdownConfirm() {
    this.showShutdownDialog.set(false);
    this.powerService.shutdown().subscribe({
      next: () => console.log('Shutdown initiated'),
      error: (err) => console.error('Shutdown failed', err)
    });
  }

  confirmReboot() {
    this.showRebootDialog.set(true);
  }

  onRebootConfirm() {
    this.showRebootDialog.set(false);
    this.powerService.reboot().subscribe({
      next: () => console.log('Reboot initiated'),
      error: (err) => console.error('Reboot failed', err)
    });
  }
}

import { Component, signal, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MetricsService } from './metrics.service';
import { Metrics } from '../../shared/models';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="dashboard-layout">
      <aside class="sidebar">
        <div class="sidebar-header">
          <span class="logo">DaemonBox</span>
        </div>

        <nav class="nav">
          <a class="nav-item" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
            </svg>
            Dashboard
          </a>

          <a class="nav-item" routerLink="/services" routerLinkActive="active">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="16 18 22 12 16 6"/>
              <polyline points="8 6 2 12 8 18"/>
            </svg>
            Services
          </a>

          <a class="nav-item" routerLink="/power" routerLinkActive="active">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
              <line x1="12" y1="2" x2="12" y2="12"/>
            </svg>
            Power
          </a>
        </nav>

        <div class="sidebar-footer">
          <a class="nav-item logout" (click)="logout()" style="cursor:pointer">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Log out
          </a>
        </div>
      </aside>

      <main class="main-content">
        <h2>System Dashboard</h2>

        @if (!metrics()) {
          <div class="card">
            Loading metrics...
          </div>
        } @else {
          <div class="grid">

            <div class="card">
              <div>CPU</div>
              <div class="value">{{ metrics()!.cpu.usagePercent }}%</div>
              <div class="sub-value">Load: {{ metrics()!.cpu.loadAverage['1'] }} / {{ metrics()!.cpu.loadAverage['5'] }} / {{ metrics()!.cpu.loadAverage['15'] }}</div>
            </div>

            <div class="card">
              <div>RAM</div>
              <div class="value">{{ bytesToGb(metrics()!.memory.usedBytes) }} / {{ bytesToGb(metrics()!.memory.totalBytes) }} GB ({{ metrics()!.memory.usagePercent }}%)</div>
            </div>

            <div class="card">
              <div>Disk</div>
              <div class="value">{{ bytesToGb(metrics()!.disk.usedBytes) }} / {{ bytesToGb(metrics()!.disk.totalBytes) }} GB ({{ metrics()!.disk.usagePercent }}%)</div>
              <div class="sub-value">{{ metrics()!.disk.mountPoint }}</div>
            </div>

            <div class="card">
              <div>Temperature</div>
              <div class="value" [class.hot]="(metrics()!.temperature.celsius ?? 0) > 70">
                {{ metrics()!.temperature.celsius ?? 'N/A' }}°C
              </div>
              <div class="sub-value" *ngIf="metrics()!.temperature.source">Source: {{ metrics()!.temperature.source }}</div>
            </div>

          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
    }

    .card {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.08);
      padding: 14px;
      border-radius: 12px;
    }

    .value {
      font-size: 22px;
      font-weight: bold;
      margin-top: 6px;
    }

    .sub-value {
      font-size: 12px;
      color: #9ca3af;
      margin-top: 4px;
    }

    .hot {
      color: #ef4444;
    }
  `]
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

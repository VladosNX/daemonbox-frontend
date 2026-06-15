import { Component, signal, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MetricsService, Metrics } from './metrics.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="wrap">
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
          </div>

          <div class="card">
            <div>RAM</div>
            <div class="value">{{ bytesToGb(metrics()!.memory.usedBytes) }} / {{ bytesToGb(metrics()!.memory.totalBytes) }} GB ({{ metrics()!.memory.usagePercent }}%)</div>
          </div>

          <div class="card">
            <div>Disk</div>
            <div class="value">{{ bytesToGb(metrics()!.disk.usedBytes) }} / {{ bytesToGb(metrics()!.disk.totalBytes) }} GB ({{ metrics()!.disk.usagePercent }}%)</div>
          </div>

          <div class="card">
            <div>Temperature</div>
            <div class="value" [class.hot]="metrics()!.temperature > 70">
              {{ metrics()!.temperature.celsius }}°C
            </div>
          </div>

        </div>
      }
    </div>
  `,
  styles: [`
    .wrap {
      padding: 24px;
      background: #0b0f17;
      min-height: 100vh;
      color: #e5e7eb;
      font-family: system-ui;
    }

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

    .small {
      font-size: 12px;
      color: #9ca3af;
      margin-top: 6px;
    }

    .hot {
      color: #ef4444;
    }
  `]
})
export class DashboardComponent {
  private metricsService = inject(MetricsService);

  metrics = signal<Metrics | null>(null);

  constructor() {
    effect((onCleanup) => {
      const id = setInterval(() => {
        this.metricsService.getMetrics().subscribe({
          next: (data) => this.metrics.set(data)
        });
      }, 3000);

      onCleanup(() => clearInterval(id));
    });
  }

  bytesToGb(bytes: number) {
    return Number(bytes / 1024 / 1024 / 1024).toFixed(2);
  }
}
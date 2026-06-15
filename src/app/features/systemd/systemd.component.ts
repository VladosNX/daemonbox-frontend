import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SystemdServiceApi } from './systemd.service';
import { SystemdService } from '../../shared/models';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-systemd',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  styles: [`
    .service-grid {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .service-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .service-card {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.08);
      padding: 16px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .service-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .service-name {
      font-weight: 600;
      font-size: 15px;
    }

    .service-desc {
      font-size: 12px;
      color: #6b7280;
      max-width: 400px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
      flex-shrink: 0;
    }

    .status-dot.active {
      background: #10b981;
      box-shadow: 0 0 8px rgba(16,185,129,0.4);
    }

    .status-dot.inactive {
      background: #6b7280;
    }

    .status-dot.failed {
      background: #ef4444;
      box-shadow: 0 0 8px rgba(239,68,68,0.4);
    }

    .status-label {
      font-size: 13px;
      color: #9ca3af;
    }

    .service-actions {
      display: flex;
      gap: 6px;
    }

    .service-actions button {
      padding: 6px 14px;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      background: rgba(255,255,255,0.04);
      color: #d1d5db;
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
      transition: all 0.15s ease;
    }

    .service-actions button:hover {
      background: rgba(255,255,255,0.1);
      color: #f9fafb;
      border-color: rgba(255,255,255,0.2);
    }

    .service-actions button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .service-actions .btn-start { border-color: rgba(16,185,129,0.3); color: #34d399; }
    .service-actions .btn-start:hover:not(:disabled) { background: rgba(16,185,129,0.12); }
    .service-actions .btn-stop { border-color: rgba(239,68,68,0.3); color: #f87171; }
    .service-actions .btn-stop:hover:not(:disabled) { background: rgba(239,68,68,0.12); }
    .service-actions .btn-restart { border-color: rgba(251,191,36,0.3); color: #fbbf24; }
    .service-actions .btn-restart:hover:not(:disabled) { background: rgba(251,191,36,0.12); }
    .service-actions .btn-enable { border-color: rgba(52,211,153,0.3); color: #34d399; }
    .service-actions .btn-enable:hover:not(:disabled) { background: rgba(52,211,153,0.12); }
    .service-actions .btn-disable { border-color: rgba(248,113,113,0.3); color: #f87171; }
    .service-actions .btn-disable:hover:not(:disabled) { background: rgba(248,113,113,0.12); }

    .loading {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.08);
      padding: 14px;
      border-radius: 12px;
      color: #9ca3af;
    }
  `],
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
        <h2>Systemd Services</h2>

        <div class="service-grid" *ngIf="services.length > 0; else loading">
          <div class="service-card" *ngFor="let s of services">
            <div class="service-info">
              <span class="status-dot" [class.active]="s.active === 'active'" [class.inactive]="s.active === 'inactive'" [class.failed]="s.active === 'failed'"></span>
              <div>
                <div class="service-name">{{ s.name }}</div>
                <div class="service-desc">{{ s.description }}</div>
                <span class="status-label">{{ s.active }} / {{ s.sub }}</span>
              </div>
            </div>
            <div class="service-actions">
              <button class="btn-start" (click)="act(s.name, 'start')" [disabled]="s.active === 'active'">Start</button>
              <button class="btn-stop" (click)="act(s.name, 'stop')" [disabled]="s.active === 'inactive' || s.active === 'failed'">Stop</button>
              <button class="btn-restart" (click)="act(s.name, 'restart')">Restart</button>
              <button class="btn-enable" (click)="act(s.name, 'enable')">Enable</button>
              <button class="btn-disable" (click)="act(s.name, 'disable')">Disable</button>
            </div>
          </div>
        </div>

        <ng-template #loading>
          <div class="loading">Loading services...</div>
        </ng-template>
      </main>
    </div>
  `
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

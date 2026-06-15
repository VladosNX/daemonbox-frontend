import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { PowerService } from './power.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-power',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  styles: [`
    .power-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
    }

    .power-card {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.08);
      padding: 24px;
      border-radius: 12px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .power-card:hover {
      background: rgba(255,255,255,0.1);
      transform: translateY(-2px);
    }

    .power-card.shutdown:hover {
      border-color: rgba(239,68,68,0.3);
      background: rgba(239,68,68,0.06);
    }

    .power-card.reboot:hover {
      border-color: rgba(59,130,246,0.3);
      background: rgba(59,130,246,0.06);
    }

    .power-card .card-icon {
      width: 40px;
      height: 40px;
      margin-bottom: 12px;
    }

    .power-card .card-icon.shutdown-icon { color: #ef4444; }
    .power-card .card-icon.reboot-icon { color: #60a5fa; }

    .power-card .card-title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .power-card .card-desc {
      font-size: 13px;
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
        <h2>Power Control</h2>

        <div class="power-grid">
          <div class="power-card shutdown" (click)="confirmShutdown()">
            <svg class="card-icon shutdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
              <line x1="12" y1="2" x2="12" y2="12"/>
            </svg>
            <div class="card-title">Shutdown</div>
            <div class="card-desc">Power off the system</div>
          </div>

          <div class="power-card reboot" (click)="confirmReboot()">
            <svg class="card-icon reboot-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            <div class="card-title">Reboot</div>
            <div class="card-desc">Restart the system</div>
          </div>
        </div>
      </main>
    </div>
  `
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

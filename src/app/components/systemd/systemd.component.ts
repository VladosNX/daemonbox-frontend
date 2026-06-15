import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SystemdServiceApi } from '../../services/systemd.service';
import { SystemdService } from '../../models/api.types';
import { AuthService } from '../../services/auth.service';

interface ServiceState {
  data: SystemdService[];
  loading: boolean;
  error: string | null;
}

interface ActionState {
  [serviceName: string]: 'idle' | 'running';
}

interface Feedback {
  type: 'success' | 'error';
  message: string;
  serviceName: string;
}

@Component({
  selector: 'app-systemd',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './systemd.component.html',
  styleUrls: ['./systemd.component.scss'],
})
export class SystemdComponent {
  protected serviceState = signal<ServiceState>({
    data: [],
    loading: true,
    error: null,
  });

  protected actionStates = signal<ActionState>({});
  protected feedback = signal<Feedback | null>(null);
  protected searchQuery = signal('');

  protected filteredServices = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.serviceState().data;
    return this.serviceState().data.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.active.toLowerCase().includes(q) ||
        s.load.toLowerCase().includes(q),
    );
  });
  private feedbackTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private api: SystemdServiceApi,
    private authService: AuthService,
    private router: Router,
  ) {
    this.load();
  }

  load(): void {
    this.serviceState.update((s) => ({ ...s, loading: true, error: null }));

    this.api.list().subscribe({
      next: (data) => {
        this.serviceState.set({ data, loading: false, error: null });
      },
      error: (err) => {
        const msg = err?.message || 'Failed to load services';
        this.serviceState.set({ data: [], loading: false, error: msg });
        this.showFeedback({ type: 'error', message: msg, serviceName: '' });
      },
    });
  }

  // ── Action helpers ──────────────────────────────────────────

  start(name: string): void {
    this.runAction(name, 'start', () => this.api.start(name));
  }

  stop(name: string): void {
    this.runAction(name, 'stop', () => this.api.stop(name));
  }

  restart(name: string): void {
    if (!confirm(`Restart "${name}"?`)) return;
    this.runAction(name, 'restart', () => this.api.restart(name));
  }

  enable(name: string): void {
    this.runAction(name, 'enable', () => this.api.enable(name));
  }

  disable(name: string): void {
    this.runAction(name, 'disable', () => this.api.disable(name));
  }

  private runAction(
    name: string,
    action: string,
    call: () => ReturnType<typeof this.api.start>,
  ): void {
    this.actionStates.update((s) => ({ ...s, [name]: 'running' }));

    call().subscribe({
      next: () => {
        this.actionStates.update((s) => ({ ...s, [name]: 'idle' }));
        this.showFeedback({
          type: 'success',
          message: `"${name}" ${action}ed successfully`,
          serviceName: name,
        });
        this.load();
      },
      error: (err) => {
        this.actionStates.update((s) => ({ ...s, [name]: 'idle' }));
        const msg = err?.message || `Failed to ${action} "${name}"`;
        this.showFeedback({ type: 'error', message: msg, serviceName: name });
      },
    });
  }

  // ── Feedback helpers ────────────────────────────────────────

  isRunning(name: string): boolean {
    return this.actionStates()[name] === 'running';
  }

  dismissFeedback(): void {
    this.feedback.set(null);
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
  }

  private showFeedback(fb: Feedback): void {
    this.feedback.set(fb);
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.feedback.set(null), 5000);
  }

  // ── Auth ────────────────────────────────────────────────────

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

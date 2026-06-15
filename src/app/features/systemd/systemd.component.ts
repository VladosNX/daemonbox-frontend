import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemdServiceApi, SystemdService } from './systemd.service';

@Component({
  selector: 'app-systemd',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Systemd Services</h2>

    <div *ngFor="let s of services">
      <b>{{ s.name }}</b> - {{ s.status }} - enabled: {{ s.enabled }}

      <button (click)="act(s.name, 'start')">Start</button>
      <button (click)="act(s.name, 'stop')">Stop</button>
      <button (click)="act(s.name, 'restart')">Restart</button>
      <button (click)="act(s.name, 'enable')">Enable</button>
      <button (click)="act(s.name, 'disable')">Disable</button>
    </div>
  `
})
export class SystemdComponent {
  services: SystemdService[] = [];

  constructor(private api: SystemdServiceApi) {
    this.load();
  }

  load() {
    this.api.list().subscribe(data => this.services = data);
  }

  act(name: string, action: string) {
    this.api.action(name, action).subscribe(() => this.load());
  }
}

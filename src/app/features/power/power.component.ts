import { Component } from '@angular/core';
import { PowerService } from './power.service';

@Component({
  selector: 'app-power',
  template: `
    <h2>Power Control</h2>

    <button (click)="confirmShutdown()">Shutdown</button>
    <button (click)="confirmReboot()">Reboot</button>
  `
})
export class PowerComponent {

  constructor(private power: PowerService) {}

  confirmShutdown() {
    if (confirm('Shutdown system?')) {
      this.power.shutdown().subscribe();
    }
  }

  confirmReboot() {
    if (confirm('Reboot system?')) {
      this.power.reboot().subscribe();
    }
  }
}

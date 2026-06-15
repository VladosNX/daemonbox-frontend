import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class PowerService {
  constructor(private api: ApiService) {}

  shutdown() {
    return this.api.post('/power/shutdown');
  }

  reboot() {
    return this.api.post('/power/reboot');
  }
}

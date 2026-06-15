import { Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client';

@Injectable({ providedIn: 'root' })
export class PowerService {
  constructor(private api: ApiClient) {}

  shutdown() {
    return this.api.post('/power/shutdown');
  }

  reboot() {
    return this.api.post('/power/reboot');
  }
}

import { Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client';

export interface SystemdService {
  name: string;
  status: 'active' | 'inactive' | 'failed';
  enabled: boolean;
}

@Injectable({ providedIn: 'root' })
export class SystemdServiceApi {
  constructor(private api: ApiClient) {}

  list() {
    return this.api.get<SystemdService[]>('/systemd/services');
  }

  action(name: string, action: string) {
    return this.api.post(`/systemd/services/${name}/${action}`);
  }
}

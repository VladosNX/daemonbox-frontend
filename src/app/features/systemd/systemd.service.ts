import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { ApiClient } from '../../core/api/api-client';
import { SystemdService, ServiceActionResponse } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class SystemdServiceApi {
  constructor(private api: ApiClient) {}

  list() {
    return this.api.get<{ services: SystemdService[] }>('/systemd/services')
      .pipe(map(res => res.services));
  }

  action(name: string, action: string) {
    return this.api.post<ServiceActionResponse>(`/systemd/services/${name}/${action}`);
  }
}

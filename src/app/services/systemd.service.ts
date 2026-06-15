import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { SystemdService, ServiceActionResponse } from '../models/api.types';

@Injectable({ providedIn: 'root' })
export class SystemdServiceApi {
  constructor(private api: ApiService) {}

  list() {
    return this.api.get<{ services: SystemdService[] }>('/systemd/services')
      .pipe(map(res => res.services));
  }

  action(name: string, action: string) {
    return this.api.post<ServiceActionResponse>(`/systemd/services/${name}/${action}`);
  }
}

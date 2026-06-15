import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import { SystemdService, ServiceActionResponse } from '../models/api.types';

@Injectable({ providedIn: 'root' })
export class SystemdServiceApi {
  constructor(private api: ApiService) {}

  list(): Observable<SystemdService[]> {
    return this.api
      .get<{ services: SystemdService[] }>('/systemd/services')
      .pipe(map((res) => res.services));
  }

  start(name: string): Observable<ServiceActionResponse> {
    return this.api.post<ServiceActionResponse>(
      `/systemd/services/${encodeURIComponent(name)}/start`,
    );
  }

  stop(name: string): Observable<ServiceActionResponse> {
    return this.api.post<ServiceActionResponse>(
      `/systemd/services/${encodeURIComponent(name)}/stop`,
    );
  }

  restart(name: string): Observable<ServiceActionResponse> {
    return this.api.post<ServiceActionResponse>(
      `/systemd/services/${encodeURIComponent(name)}/restart`,
    );
  }

  enable(name: string): Observable<ServiceActionResponse> {
    return this.api.post<ServiceActionResponse>(
      `/systemd/services/${encodeURIComponent(name)}/enable`,
    );
  }

  disable(name: string): Observable<ServiceActionResponse> {
    return this.api.post<ServiceActionResponse>(
      `/systemd/services/${encodeURIComponent(name)}/disable`,
    );
  }
}

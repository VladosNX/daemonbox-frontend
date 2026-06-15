import { Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client';
import { Metrics } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class MetricsService {
  constructor(private api: ApiClient) {}

  getMetrics() {
    return this.api.get<Metrics>('/metrics');
  }
}

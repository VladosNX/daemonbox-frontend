import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Metrics } from '../models/api.types';

@Injectable({ providedIn: 'root' })
export class MetricsService {
  constructor(private api: ApiService) {}

  getMetrics() {
    return this.api.get<Metrics>('/metrics');
  }
}

import { Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client';
import { map } from 'rxjs/operators';

export interface Metrics {
  cpu: any;
  memory: any;
  disk: any;
  temperature: any;
}

@Injectable({ providedIn: 'root' })
export class MetricsService {
  constructor(private api: ApiClient) {}

  // getMetrics() {
  //   return this.api.get<any>('/metrics').pipe(
  //     map(res => res?.data),
  //     map(data => this.normalize(data))
  //   );
  // }

  getMetrics() {
  return this.api.get<any>('/metrics').pipe(
    map(res => {
      console.log('Full API response:', res);
      console.log('Data object:', res?.data);
      return res!;
    }),
    map(data => {
      return data;
    })
  );
}

  private normalize(data: any): Metrics {
    return {
      cpu: data?.cpu ?? 0,
      memory: data?.ram ?? 0,
      disk: data?.disk ?? 0,
      temperature: data?.temperature ?? 0
        ? data.loadAverage 
        : [0, 0, 0]
    };
  }
}
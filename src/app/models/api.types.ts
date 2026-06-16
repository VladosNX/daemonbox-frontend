// ─── Auth ─────────────────────────────────────────────────────
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  expiresAt: string | null;
}

export interface User {
  id: number | null;
  username: string;
  role: string;
  createdAt: string;
}

// ─── Systemd ──────────────────────────────────────────────────
export interface SystemdService {
  name: string;
  load: string;
  active: string;
  sub: string;
  description: string;
}

export interface ServiceActionResponse {
  name: string;
  action: 'start' | 'stop' | 'restart' | 'enable' | 'disable';
}

// ─── Metrics ──────────────────────────────────────────────────
export interface CpuMetrics {
  usagePercent: number;
  loadAverage: {
    1: number;
    5: number;
    15: number;
  };
}

export interface MemoryMetrics {
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
  usagePercent: number;
}

export interface DiskMetrics {
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
  usagePercent: number;
  mountPoint: string;
}

export interface TemperatureMetrics {
  celsius: number | null;
  source: string;
}

export interface Metrics {
  cpu: CpuMetrics;
  memory: MemoryMetrics;
  disk: DiskMetrics;
  temperature: TemperatureMetrics;
}

// ─── Filesystem ────────────────────────────────────────────────
export interface FileSystemEntry {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
  mode: string;
  mod_time: string;
}

export interface FsListData {
  path: string;
  entries: FileSystemEntry[];
  count: number;
}

export interface FsReadData {
  path: string;
  content: string;
}

export interface FsActionResult {
  path: string;
  status: string;
}

export interface FsRenameData {
  old_path: string;
  new_path: string;
  status: string;
}

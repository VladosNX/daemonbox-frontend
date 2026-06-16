import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  FsListData,
  FsReadData,
  FsActionResult,
  FsRenameData,
} from '../models/api.types';

@Injectable({ providedIn: 'root' })
export class FilesystemService {
  constructor(private api: ApiService) {}

  list(path = '/'): Observable<FsListData> {
    return this.api.get<FsListData>('/fs/list', { path });
  }

  read(path: string): Observable<FsReadData> {
    return this.api.get<FsReadData>('/fs/read', { path });
  }

  write(path: string, content: string): Observable<FsActionResult> {
    return this.api.post<FsActionResult>('/fs/write', { path, content });
  }

  createFile(path: string): Observable<FsActionResult> {
    return this.api.post<FsActionResult>('/fs/create-file', { path });
  }

  createDir(path: string): Observable<FsActionResult> {
    return this.api.post<FsActionResult>('/fs/create-dir', { path });
  }

  delete(path: string): Observable<FsActionResult> {
    return this.api.post<FsActionResult>('/fs/delete', { path });
  }

  rename(oldPath: string, newPath: string): Observable<FsRenameData> {
    return this.api.post<FsRenameData>('/fs/rename', {
      old_path: oldPath,
      new_path: newPath,
    });
  }
}

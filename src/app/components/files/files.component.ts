import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FilesystemService } from '../../services/filesystem.service';
import { FileSystemEntry } from '../../models/api.types';
import { AuthService } from '../../services/auth.service';

interface DirState {
  path: string;
  entries: FileSystemEntry[];
  loading: boolean;
  error: string | null;
}

interface Feedback {
  type: 'success' | 'error';
  message: string;
}

@Component({
  selector: 'app-files',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './files.component.html',
  styleUrls: ['./files.component.scss'],
})
export class FilesComponent {
  protected dirState = signal<DirState>({
    path: '/',
    entries: [],
    loading: true,
    error: null,
  });

  protected searchQuery = signal('');
  protected feedback = signal<Feedback | null>(null);

  // Modal states
  protected showCreateFile = signal(false);
  protected showCreateDir = signal(false);
  protected showRename = signal(false);
  protected showDelete = signal(false);
  protected showFileViewer = signal(false);
  protected showEditor = signal(false);

  // Modal data inputs
  protected createFileName = signal('');
  protected createDirName = signal('');
  protected renameOldPath = signal('');
  protected renameNewName = signal('');
  protected deleteTarget = signal<FileSystemEntry | null>(null);
  protected viewerContent = signal('');
  protected viewerPath = signal('');
  protected editorContent = signal('');
  protected editorPath = signal('');

  // Rename / delete / view / edit target file name (used for the current dir context)
  protected selectedEntry = signal<FileSystemEntry | null>(null);

  private feedbackTimer: ReturnType<typeof setTimeout> | null = null;

  protected filteredEntries = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.dirState().entries;
    return this.dirState().entries.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.path.toLowerCase().includes(q),
    );
  });

  protected breadcrumbs = computed(() => {
    const parts = this.dirState().path.split('/').filter(Boolean);
    const crumbs: { label: string; path: string }[] = [];
    let acc = '';
    crumbs.push({ label: '/', path: '/' });
    for (const p of parts) {
      acc += '/' + p;
      crumbs.push({ label: p, path: acc });
    }
    return crumbs;
  });

  constructor(
    private fs: FilesystemService,
    private authService: AuthService,
    private router: Router,
  ) {
    this.loadDir('/');
  }

  loadDir(path: string): void {
    this.dirState.update((s) => ({ ...s, path, loading: true, error: null }));
    this.searchQuery.set('');

    this.fs.list(path).subscribe({
      next: (data) => {
        this.dirState.set({
          path: data.path,
          entries: data.entries,
          loading: false,
          error: null,
        });
      },
      error: (err) => {
        const msg = err?.message || 'Failed to load directory';
        this.dirState.set({ path, entries: [], loading: false, error: msg });
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  // ── Navigation ──────────────────────────────────────────────

  navigateTo(entry: FileSystemEntry): void {
    if (entry.is_dir) {
      this.loadDir(entry.path);
    } else {
      this.viewFile(entry);
    }
  }

  navigateCrumb(path: string): void {
    this.loadDir(path);
  }

  navigateUp(): void {
    const current = this.dirState().path;
    if (current === '/') return;
    const parent = current.substring(0, current.lastIndexOf('/')) || '/';
    this.loadDir(parent);
  }

  // ── File viewer ─────────────────────────────────────────────

  viewFile(entry: FileSystemEntry): void {
    this.selectedEntry.set(entry);
    this.fs.read(entry.path).subscribe({
      next: (data) => {
        this.viewerContent.set(data.content);
        this.viewerPath.set(data.path);
        this.showFileViewer.set(true);
      },
      error: (err) => {
        const msg = err?.message || `Failed to read "${entry.name}"`;
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  closeViewer(): void {
    this.showFileViewer.set(false);
    this.viewerContent.set('');
    this.viewerPath.set('');
    this.selectedEntry.set(null);
  }

  // ── File editor ─────────────────────────────────────────────

  editFile(): void {
    this.editorContent.set(this.viewerContent());
    this.editorPath.set(this.viewerPath());
    this.showEditor.set(true);
    this.showFileViewer.set(false);
  }

  saveFile(): void {
    const path = this.editorPath();
    const content = this.editorContent();

    this.fs.write(path, content).subscribe({
      next: () => {
        this.showEditor.set(false);
        this.showFeedback({
          type: 'success',
          message: `"${path.split('/').pop()}" saved successfully`,
        });
      },
      error: (err) => {
        const msg = err?.message || 'Failed to save file';
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  cancelEditor(): void {
    this.showEditor.set(false);
    // Reopen viewer instead
    if (this.selectedEntry()) {
      this.viewFile(this.selectedEntry()!);
    }
  }

  // ── Create file ─────────────────────────────────────────────

  openCreateFile(): void {
    this.createFileName.set('');
    this.showCreateFile.set(true);
  }

  doCreateFile(): void {
    const name = this.createFileName().trim();
    if (!name) return;

    const path =
      this.dirState().path === '/'
        ? '/' + name
        : this.dirState().path + '/' + name;

    this.fs.createFile(path).subscribe({
      next: () => {
        this.showCreateFile.set(false);
        this.showFeedback({ type: 'success', message: `File "${name}" created` });
        this.loadDir(this.dirState().path);
      },
      error: (err) => {
        const msg = err?.message || 'Failed to create file';
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  // ── Create directory ────────────────────────────────────────

  openCreateDir(): void {
    this.createDirName.set('');
    this.showCreateDir.set(true);
  }

  doCreateDir(): void {
    const name = this.createDirName().trim();
    if (!name) return;

    const path =
      this.dirState().path === '/'
        ? '/' + name
        : this.dirState().path + '/' + name;

    this.fs.createDir(path).subscribe({
      next: () => {
        this.showCreateDir.set(false);
        this.showFeedback({ type: 'success', message: `Directory "${name}" created` });
        this.loadDir(this.dirState().path);
      },
      error: (err) => {
        const msg = err?.message || 'Failed to create directory';
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  // ── Delete ──────────────────────────────────────────────────

  openDelete(entry: FileSystemEntry): void {
    this.selectedEntry.set(entry);
    this.showDelete.set(true);
  }

  doDelete(): void {
    const entry = this.selectedEntry();
    if (!entry) return;

    this.fs.delete(entry.path).subscribe({
      next: () => {
        this.showDelete.set(false);
        this.selectedEntry.set(null);
        this.showFeedback({
          type: 'success',
          message: `"${entry.name}" deleted`,
        });
        this.loadDir(this.dirState().path);
      },
      error: (err) => {
        const msg = err?.message || 'Failed to delete';
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  // ── Rename ──────────────────────────────────────────────────

  openRename(entry: FileSystemEntry): void {
    this.selectedEntry.set(entry);
    this.renameOldPath.set(entry.path);
    this.renameNewName.set(entry.name);
    this.showRename.set(true);
  }

  doRename(): void {
    const oldPath = this.renameOldPath();
    const newName = this.renameNewName().trim();
    if (!newName) return;

    const base = oldPath.substring(0, oldPath.lastIndexOf('/') + 1);
    const newPath = base === '' ? '/' + newName : base + newName;

    this.fs.rename(oldPath, newPath).subscribe({
      next: () => {
        this.showRename.set(false);
        this.selectedEntry.set(null);
        this.showFeedback({
          type: 'success',
          message: `Renamed to "${newName}"`,
        });
        this.loadDir(this.dirState().path);
      },
      error: (err) => {
        const msg = err?.message || 'Failed to rename';
        this.showFeedback({ type: 'error', message: msg });
      },
    });
  }

  // ── Helpers ─────────────────────────────────────────────────

  formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const v = bytes / Math.pow(1024, i);
    return v.toFixed(i === 0 ? 0 : 1) + ' ' + units[i];
  }

  formatTime(iso: string): string {
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch {
      return iso;
    }
  }

  dismissFeedback(): void {
    this.feedback.set(null);
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
  }

  private showFeedback(fb: Feedback): void {
    this.feedback.set(fb);
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.feedback.set(null), 5000);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

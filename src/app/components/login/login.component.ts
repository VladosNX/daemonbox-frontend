import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.error.set('');

    if (!this.username.trim() || !this.password.trim()) {
      this.error.set('Username and password are required');
      return;
    }

    this.loading = true;

    this.auth.login(this.username, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/']);
      },
      error: (err: any) => {
        this.loading = false;
        this.error.set(err?.message || 'Login failed. Check your credentials.');
      }
    });
  }
}

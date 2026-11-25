import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  username = '';
  password = '';
  message = signal('');

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  onLogin() {
    const cleanUsername = this.username.trim();
    if (!cleanUsername || !this.password) {
      this.message.set('Username and password are required.');
      return;
    }

    this.message.set('Connexion en cours...');

    this.auth.login(cleanUsername, this.password).subscribe({
      next: (response: any) => {
        if (!response?.token || !response?.user) {
          this.message.set('Réponse invalide du serveur.');
          return;
        }
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));

        this.message.set('Connexion réussie !');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.message.set(
          error.error?.message || 'Erreur de connexion au serveur.'
        );
      }
    });
  }
}

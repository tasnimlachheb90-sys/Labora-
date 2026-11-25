import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  firstname = '';
  lastname = '';
  email = '';
  username = '';
  password = '';

  message = signal('');

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  onRegister() {
    const user = {
      firstname: this.firstname.trim(),
      lastname: this.lastname.trim(),
      email: this.email.trim(),
      username: this.username.trim(),
      password: this.password
    };

    if (!user.firstname || !user.lastname || !user.email || !user.username || !user.password.trim()) {
      this.message.set('Tous les champs sont obligatoires.');
      return;
    }

    this.message.set('Inscription en cours...');

    this.auth.register(user).subscribe({
      next: () => {
        this.message.set('Inscription réussie !');
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (error: any) => {
        this.message.set(
          error.error?.message || 'Erreur lors de l’inscription.'
        );
      }
    });
  }
}

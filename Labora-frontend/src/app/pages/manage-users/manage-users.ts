import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-manage-users',
  imports: [FormsModule],
  templateUrl: './manage-users.html',
  styleUrl: './manage-users.css',
})
export class ManageUsers implements OnInit {
  users = signal<any[]>([]);
  message = signal('Chargement des utilisateurs...');

  showForm = signal(false);
  showEditForm = signal(false);

  // New user form
  newUser = {
    firstname: '',
    lastname: '',
    email: '',
    username: '',
    password: '',
    role: 'Student'
  };

  // Edit user form
  editedUser = {
    id: 0,
    firstname: '',
    lastname: '',
    email: '',
    username: ''
  };

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.message.set('');
      },
      error: (error) => {
        console.error(error);
        this.message.set('Erreur lors du chargement des utilisateurs.');
      }
    });
  }

  // Reset new user form
  resetNewUser(): void {
    this.newUser = {
      firstname: '',
      lastname: '',
      email: '',
      username: '',
      password: '',
      role: 'Student'
    };
  }

  // Add user (Admin)
  addUser(): void {
    if (
      !this.newUser.firstname.trim() ||
      !this.newUser.lastname.trim() ||
      !this.newUser.email.trim() ||
      !this.newUser.username.trim() ||
      !this.newUser.password ||
      !this.newUser.role
    ) {
      alert('Please fill in all fields.');
      return;
    }

    this.userService.addUser({
      firstname: this.newUser.firstname.trim(),
      lastname: this.newUser.lastname.trim(),
      email: this.newUser.email.trim(),
      username: this.newUser.username.trim(),
      password: this.newUser.password,
      role: this.newUser.role
    }).subscribe({
      next: (response) => {
        alert(response.message || 'User created successfully!');
        this.resetNewUser();
        this.showForm.set(false);
        this.loadUsers();
      },
      error: (error) => {
        console.error(error);
        alert(error.error?.message || 'Error creating user.');
      }
    });
  }

  deleteUser(id: number): void {

    const confirmation = confirm(
      'Are you sure you want to delete this user?'
    );

    if (confirmation) {
      this.userService.deleteUser(id).subscribe({
        next: (response) => {
          if (this.editedUser.id === id) {
            this.showEditForm.set(false);
          }
          alert(response.message || 'User deleted successfully!');
          this.loadUsers();
        },
        error: (error) => {
          console.error(error);
          alert(error.error?.message || 'Error deleting user.');
        }
      });
    }
  }

  editUser(user: any): void {

    this.editedUser = {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email || '',
      username: user.username
    };

    this.showEditForm.set(true);
    this.showForm.set(false);
  }

  updateUser(): void {
    const firstname = this.editedUser.firstname.trim();
    const lastname = this.editedUser.lastname.trim();
    const username = this.editedUser.username.trim();
    if (!firstname || !lastname || !username) {
      alert('First name, last name and username are required');
      return;
    }

    const payload: Record<string, string> = {
      firstname,
      lastname,
      username
    };
    if (this.editedUser.email.trim()) {
      payload['email'] = this.editedUser.email.trim();
    }

    this.userService.updateUser(this.editedUser.id, payload).subscribe({
      next: (response) => {
        alert(response.message || 'User updated successfully!');
        this.showEditForm.set(false);
        this.loadUsers();
      },
      error: (error) => {
        console.error(error);
        alert(error.error?.message || 'Error updating user.');
      }
    });
  }
}

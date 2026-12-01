import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';

interface StoredUser {
  id?: number;
  username?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  role?: string;
}

function parseStoredUser(): StoredUser {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    return {};
  }
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  user: StoredUser = parseStoredUser();

  userName = this.user.username || 'User';
  userRole = this.user.role || 'Student';

  stats = signal([
    {
      title: 'Total Users',
      value: '0',
      icon: '👥',
      color: 'blue'
    },
    {
      title: 'Students',
      value: '0',
      icon: '🎓',
      color: 'purple'
    },
    {
      title: 'Administrators',
      value: '0',
      icon: '🛡️',
      color: 'orange'
    },
    {
      title: 'Total Tasks',
      value: '—',
      icon: '📋',
      color: 'green'
    }
  ]);

  constructor(
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    if (this.userRole?.toLowerCase() === 'admin') {
      this.loadStatistics();
    }
  }

  loadStatistics(): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        const totalUsers = users.length;
        const students = users.filter(
          (user) => user.role?.toLowerCase() === 'student'
        ).length;
        const admins = users.filter(
          (user) => user.role?.toLowerCase() === 'admin'
        ).length;

        this.stats.update((current) => [
          { ...current[0], value: totalUsers.toString() },
          { ...current[1], value: students.toString() },
          { ...current[2], value: admins.toString() },
          current[3]
        ]);
      },
      error: (error) => {
        console.error('Error loading dashboard statistics:', error);
      }
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigateByUrl('/', { replaceUrl: true });
  }
}

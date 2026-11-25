import { Component, signal } from '@angular/core';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';
import { filter } from 'rxjs';

function parseStoredUser(): Record<string, any> {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    return {};
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  showSidebar = signal(false);
  userName = signal('User');
  userRole = signal('Student');

  constructor(private router: Router) {
    this.updateUserInfo();
    this.showSidebar.set(this.shouldShowSidebar(this.router.url));

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const navigation = event as NavigationEnd;
        this.showSidebar.set(this.shouldShowSidebar(navigation.urlAfterRedirects));
        this.updateUserInfo();
      });
  }

  private shouldShowSidebar(url: string): boolean {
    const path = url.split('?')[0].split('#')[0];
    return path !== '/' && path !== '/register';
  }

  updateUserInfo(): void {
    const user = parseStoredUser();
    this.userName.set(user['username'] || 'User');
    this.userRole.set(user['role'] || 'Student');
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.userName.set('User');
    this.userRole.set('Student');
    this.router.navigateByUrl('/', { replaceUrl: true });
  }
}

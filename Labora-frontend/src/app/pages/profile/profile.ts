import { Component, OnInit } from '@angular/core';

interface StoredUser {
  username?: string;
  email?: string;
  role?: string;
}

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  user: StoredUser = {};

  ngOnInit(): void {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        this.user = JSON.parse(savedUser) || {};
      }
    } catch {
      this.user = {};
    }
  }
}

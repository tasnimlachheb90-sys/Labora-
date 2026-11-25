import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReservationService, BookedRange } from '../services/reservation.service';

function getStoredUserId(): number {
  try {
    const id = Number(JSON.parse(localStorage.getItem('user') || '{}')?.id);
    return Number.isInteger(id) && id > 0 ? id : 0;
  } catch {
    return 0;
  }
}

@Component({
  selector: 'app-booking-checkout',
  imports: [FormsModule],
  templateUrl: './booking-checkout.html',
  styleUrl: './booking-checkout.css',
})
export class BookingCheckout implements OnInit {
  userId = getStoredUserId();
  equipmentId = 1;
  startDate = '';
  endDate = '';
  purpose = '';
  today = new Date().toISOString().slice(0, 10);

  booked = signal<BookedRange[]>([]);
  message = signal('');
  isError = signal(false);

  constructor(private reservationService: ReservationService) {}

  ngOnInit() {
    this.loadBooked();
  }

  loadBooked() {
    const eqId = Number(this.equipmentId);
    if (!Number.isInteger(eqId) || eqId < 1) {
      this.booked.set([]);
      return;
    }

    this.reservationService.getBooked(eqId).subscribe({
      next: (ranges) => this.booked.set(ranges),
      error: () => this.booked.set([]),
    });
  }

  submit() {
    this.message.set('');
    this.userId = getStoredUserId();

    if (!this.userId) {
      this.isError.set(true);
      this.message.set('Please log in again before making a reservation.');
      return;
    }

    const eqId = Number(this.equipmentId);
    if (!Number.isInteger(eqId) || eqId < 1 || !this.startDate || !this.endDate) {
      this.isError.set(true);
      this.message.set('Please select a valid equipment ID and date range.');
      return;
    }

    if (this.startDate < this.today) {
      this.isError.set(true);
      this.message.set('Start date cannot be in the past.');
      return;
    }

    if (this.endDate < this.startDate) {
      this.isError.set(true);
      this.message.set('End date must be on or after start date.');
      return;
    }

    this.reservationService
      .create({
        userId: this.userId,
        equipmentId: eqId,
        startDate: this.startDate,
        endDate: this.endDate,
        purpose: this.purpose.trim(),
      })
      .subscribe({
        next: () => {
          this.isError.set(false);
          this.message.set('Reservation confirmed!');
          this.startDate = '';
          this.endDate = '';
          this.purpose = '';
          this.loadBooked();
        },
        error: (err) => {
          this.isError.set(true);
          this.message.set(err.error?.message ?? 'Cannot reach the server');
        },
      });
  }
}

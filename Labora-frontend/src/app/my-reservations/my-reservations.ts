import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ReservationService,
  ReservationModel
} from '../services/reservation.service';

function getStoredUserId(): number {
  try {
    const id = Number(JSON.parse(localStorage.getItem('user') || '{}')?.id);
    return Number.isInteger(id) && id > 0 ? id : 0;
  } catch {
    return 0;
  }
}

@Component({
  selector: 'app-my-reservations',
  imports: [FormsModule],
  templateUrl: './my-reservations.html',
  styleUrl: './my-reservations.css',
})
export class MyReservations implements OnInit {
  userId = getStoredUserId();
  today = new Date().toISOString().slice(0, 10);

  reservations = signal<ReservationModel[]>([]);
  message = signal('');
  isError = signal(false);

  editingId = signal<number | null>(null);
  editStart = '';
  editEnd = '';
  private editOriginalStart = '';

  constructor(private reservationService: ReservationService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.userId = getStoredUserId();
    if (!this.userId) {
      this.reservations.set([]);
      return;
    }

    this.reservationService
      .getMine(this.userId, 'active')
      .subscribe({
        next: (list) => {
          this.reservations.set(list);
        },
        error: (err) => {
          console.error('RESERVATIONS ERROR:', err);
          this.show('Cannot load reservations', true);
        },
      });
  }

  startEdit(r: ReservationModel): void {
    this.editingId.set(r.id);
    this.editStart = r.startDate;
    this.editEnd = r.endDate;
    this.editOriginalStart = r.startDate;
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(id: number): void {
    if (!this.editStart || !this.editEnd || this.editEnd < this.editStart) {
      this.show('End date must be on or after start date', true);
      return;
    }

    if (this.editStart !== this.editOriginalStart && this.editStart < this.today) {
      this.show('Start date cannot be in the past', true);
      return;
    }

    this.reservationService
      .update(id, {
        startDate: this.editStart,
        endDate: this.editEnd
      })
      .subscribe({
        next: () => {
          this.editingId.set(null);
          this.show('Reservation updated', false);
          this.load();
        },
        error: (err) => {
          this.show(
            err.error?.message ?? 'Update failed',
            true
          );
        },
      });
  }

  cancel(id: number): void {
    if (!confirm('Cancel this reservation?')) {
      return;
    }

    this.reservationService.cancel(id).subscribe({
      next: () => {
        if (this.editingId() === id) {
          this.editingId.set(null);
        }
        this.show('Reservation cancelled', false);
        this.load();
      },
      error: (err) => {
        this.show(
          err.error?.message ?? 'Cancel failed',
          true
        );
      },
    });
  }

  private show(text: string, error: boolean): void {
    this.message.set(text);
    this.isError.set(error);
  }
}

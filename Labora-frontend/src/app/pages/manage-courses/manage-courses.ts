import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-manage-courses',
  imports: [FormsModule],
  templateUrl: './manage-courses.html',
  styleUrl: './manage-courses.css'
})
export class ManageCourses implements OnInit {
  courses = signal<any[]>([]);

  course = {
    title: '',
    description: '',
    instructor: '',
    duration: ''
  };

  editingId = signal<number | null>(null);
  message = signal('');
  errorMessage = signal('');

  constructor(private courseService: CourseService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.courseService.getCourses().subscribe({
      next: (response: any) => {
        this.courses.set(response.data || []);
        this.errorMessage.set('');
      },
      error: (error) => {
        console.error('Erreur chargement des cours :', error);
        this.errorMessage.set('Unable to load courses.');
      }
    });
  }

  saveCourse(): void {
    this.message.set('');
    this.errorMessage.set('');

    if (
      !this.course.title.trim() ||
      !this.course.description.trim() ||
      !this.course.instructor.trim() ||
      !this.course.duration.trim()
    ) {
      this.errorMessage.set('Please fill in all fields.');
      return;
    }

    const payload = {
      title: this.course.title.trim(),
      description: this.course.description.trim(),
      instructor: this.course.instructor.trim(),
      duration: this.course.duration.trim()
    };

    const currentEditingId = this.editingId();
    if (currentEditingId === null) {
      this.courseService.addCourse(payload).subscribe({
        next: () => {
          this.message.set('Course added successfully!');
          this.resetForm();
          this.loadCourses();
        },
        error: (error) => {
          console.error('Erreur ajout :', error);
          this.errorMessage.set(
            error.error?.message || 'Error adding course.'
          );
        }
      });
    } else {
      this.courseService.updateCourse(currentEditingId, payload).subscribe({
        next: () => {
          this.message.set('Course updated successfully!');
          this.resetForm();
          this.loadCourses();
        },
        error: (error) => {
          console.error('Erreur modification :', error);
          this.errorMessage.set(
            error.error?.message || 'Error updating course.'
          );
        }
      });
    }
  }

  editCourse(course: any): void {
    this.editingId.set(course.id);
    this.course = {
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      duration: course.duration
    };
    this.message.set('');
    this.errorMessage.set('');
  }

  deleteCourse(id: number): void {
    if (confirm('Are you sure you want to delete this course?')) {
      this.courseService.deleteCourse(id).subscribe({
        next: () => {
          if (this.editingId() === id) {
            this.resetForm();
          }
          this.message.set('Course deleted successfully!');
          this.errorMessage.set('');
          this.loadCourses();
        },
        error: (error) => {
          console.error('ERREUR SUPPRESSION :', error);
          this.errorMessage.set(
            error.error?.message || 'Error deleting course.'
          );
        }
      });
    }
  }

  resetForm(): void {
    this.course = {
      title: '',
      description: '',
      instructor: '',
      duration: ''
    };
    this.editingId.set(null);
  }
}

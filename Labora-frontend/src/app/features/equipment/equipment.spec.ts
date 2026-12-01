import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Equipment } from './equipment';

describe('Equipment', () => {
  let component: Equipment;
  let fixture: ComponentFixture<Equipment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Equipment],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Equipment);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

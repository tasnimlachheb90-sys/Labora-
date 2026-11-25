import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ManageUsers } from './manage-users';

describe('ManageUsers', () => {
  let component: ManageUsers;
  let fixture: ComponentFixture<ManageUsers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageUsers],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageUsers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

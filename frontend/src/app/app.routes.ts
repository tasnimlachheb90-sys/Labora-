import { Routes } from '@angular/router';
import { SearchPage } from './features/search/search-page/search-page';

export const routes: Routes = [
  { path: '', redirectTo: 'search', pathMatch: 'full' },
  { path: 'search', component: SearchPage },
];
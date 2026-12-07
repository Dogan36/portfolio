import { Routes } from '@angular/router';
import { MainContentComponent } from './main-content/main-content.component';

// The start page is in the main bundle; the two legal pages load when they are opened (and are prerendered as before).
export const routes: Routes = [
{ path: '', component: MainContentComponent, data: { title: 'Dogan Celik | Home' } },
{ path: 'data', loadComponent: () => import('./data-protection/data-protection.component').then((m) => m.DataProtectionComponent), data: { title: 'Dogan Celik | Privacy' } },
{ path: 'imprint', loadComponent: () => import('./imprint/imprint.component').then((m) => m.ImprintComponent), data: { title: 'Dogan Celik | Imprint' } },
];

import { Routes } from '@angular/router';
import { Cliente } from './views/cliente/cliente';

export const routes: Routes = [
    {path: '', component: Cliente},
    {path: '**', redirectTo:''}
];

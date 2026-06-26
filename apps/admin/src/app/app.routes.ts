import { Routes } from '@angular/router';
import { adminAuthGuard } from './core/auth/admin-auth.guard';
import { LoginComponent } from './features/login/login.component';
import { AdminShellComponent } from './core/layout/admin-shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { UsersListComponent } from './features/users/users-list.component';
import { UserDetailComponent } from './features/users/user-detail.component';
import { ErrorsComponent } from './features/errors/errors.component';
import { LogsComponent } from './features/logs/logs.component';
import { TicketsListComponent } from './features/tickets/tickets-list.component';
import { TicketDetailComponent } from './features/tickets/ticket-detail.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AdminShellComponent,
    canActivate: [adminAuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersListComponent },
      { path: 'users/:id', component: UserDetailComponent },
      { path: 'errors', component: ErrorsComponent },
      { path: 'logs', component: LogsComponent },
      { path: 'tickets', component: TicketsListComponent },
      { path: 'tickets/:id', component: TicketDetailComponent },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];

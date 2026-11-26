import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthenticatedUser } from '../models/user.model';
import { LocalStorageService } from './local-storage.service';

interface Credential extends AuthenticatedUser {
  password: string;
}

const AUTH_STORAGE_KEY = 'visit-tracker.auth';

const CREDENTIALS: readonly Credential[] = [
  { username: 'user1@localhost', password: 'user1@12345678', role: 'member' },
  { username: 'user2@localhost', password: 'user2@12345678', role: 'member' },
  { username: 'admin1@localhost', password: 'admin1@87651234', role: 'admin' }
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(LocalStorageService);
  private readonly userState = signal<AuthenticatedUser | null>(this.readStoredUser());

  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.userState() !== null);

  login(username: string, password: string): boolean {
    const credential = CREDENTIALS.find(
      (candidate) =>
        candidate.username === username.trim().toLowerCase() &&
        candidate.password === password
    );

    if (!credential) {
      return false;
    }

    const user: AuthenticatedUser = {
      username: credential.username,
      role: credential.role
    };
    this.storage.set(AUTH_STORAGE_KEY, user);
    this.userState.set(user);
    return true;
  }

  logout(): void {
    this.storage.remove(AUTH_STORAGE_KEY);
    this.userState.set(null);
  }

  private readStoredUser(): AuthenticatedUser | null {
    const storedUser = this.storage.get<unknown>(AUTH_STORAGE_KEY);
    if (!isAuthenticatedUser(storedUser)) {
      if (storedUser !== null) {
        this.storage.remove(AUTH_STORAGE_KEY);
      }
      return null;
    }

    return storedUser;
  }
}

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  if (typeof value !== 'object' || value === null || !('username' in value) || !('role' in value)) {
    return false;
  }

  const user = value as { username: unknown; role: unknown };
  return CREDENTIALS.some(
    (credential) => credential.username === user.username && credential.role === user.role
  );
}

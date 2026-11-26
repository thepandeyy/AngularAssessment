import { Injectable, inject } from '@angular/core';
import {
  AuthenticatedUser,
  MemberVisitSummary,
  VisitRecord
} from '../models/user.model';
import { LocalStorageService } from './local-storage.service';

const VISITS_STORAGE_KEY = 'visit-tracker.visits';
const MEMBER_USERNAMES = ['user1@localhost', 'user2@localhost'] as const;

@Injectable({ providedIn: 'root' })
export class VisitTrackingService {
  private readonly storage = inject(LocalStorageService);

  recordVisit(user: AuthenticatedUser): void {
    if (user.role !== 'member') {
      return;
    }

    const history = this.getVisitHistory();
    history.push({ username: user.username, visitedAt: new Date().toISOString() });
    this.storage.set(VISITS_STORAGE_KEY, history);
  }

  getVisitHistory(): VisitRecord[] {
    const storedHistory = this.storage.get<unknown>(VISITS_STORAGE_KEY);
    if (!Array.isArray(storedHistory)) {
      return [];
    }

    return storedHistory.filter(isVisitRecord);
  }

  getVisitsForUser(username: string): VisitRecord[] {
    return this.getVisitHistory().filter((visit) => visit.username === username);
  }

  getVisitCount(username: string): number {
    return this.getVisitsForUser(username).length;
  }

  getMemberSummaries(): MemberVisitSummary[] {
    return MEMBER_USERNAMES.map((username) => ({
      username,
      visits: this.getVisitsForUser(username)
    }));
  }
}

function isVisitRecord(value: unknown): value is VisitRecord {
  if (typeof value !== 'object' || value === null || !('username' in value) || !('visitedAt' in value)) {
    return false;
  }

  const visit = value as { username: unknown; visitedAt: unknown };
  return (
    typeof visit.username === 'string' &&
    MEMBER_USERNAMES.includes(visit.username as (typeof MEMBER_USERNAMES)[number]) &&
    typeof visit.visitedAt === 'string' &&
    !Number.isNaN(Date.parse(visit.visitedAt))
  );
}

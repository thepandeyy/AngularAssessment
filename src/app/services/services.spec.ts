import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { LocalStorageService } from './local-storage.service';
import { VisitTrackingService } from './visit-tracking.service';

describe('Authentication and visit tracking services', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, LocalStorageService, VisitTrackingService]
    });
  });

  it('authenticates each predefined user with the assigned role', () => {
    const auth = TestBed.inject(AuthService);
    const accounts = [
      { username: 'user1@localhost', password: 'user1@12345678', role: 'member' },
      { username: 'user2@localhost', password: 'user2@12345678', role: 'member' },
      { username: 'admin1@localhost', password: 'admin1@87651234', role: 'admin' }
    ] as const;

    for (const account of accounts) {
      expect(auth.login(account.username, account.password)).toBeTrue();
      expect(auth.currentUser()).toEqual({
        username: account.username,
        role: account.role
      });
      auth.logout();
    }
  });

  it('rejects invalid credentials without creating a session', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.login('user1@localhost', 'not-the-password')).toBeFalse();
    expect(auth.currentUser()).toBeNull();
    expect(localStorage.getItem('visit-tracker.auth')).toBeNull();
  });

  it('persists member visit history and does not record admin visits', () => {
    const visitTracking = TestBed.inject(VisitTrackingService);
    const member = { username: 'user1@localhost', role: 'member' as const };
    const admin = { username: 'admin1@localhost', role: 'admin' as const };

    visitTracking.recordVisit(member);
    visitTracking.recordVisit(member);
    visitTracking.recordVisit(admin);

    const history = visitTracking.getVisitHistory();
    expect(history.length).toBe(2);
    expect(visitTracking.getVisitCount(member.username)).toBe(2);
    expect(visitTracking.getVisitCount(admin.username)).toBe(0);
    expect(history.every((visit) => !Number.isNaN(Date.parse(visit.visitedAt)))).toBeTrue();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [AuthService, LocalStorageService, VisitTrackingService]
    });
    expect(TestBed.inject(VisitTrackingService).getVisitCount(member.username)).toBe(2);
  });

  it('does not trust a stored role that conflicts with the predefined account', () => {
    localStorage.setItem(
      'visit-tracker.auth',
      JSON.stringify({ username: 'user1@localhost', role: 'admin' })
    );
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [AuthService, LocalStorageService, VisitTrackingService]
    });

    expect(TestBed.inject(AuthService).currentUser()).toBeNull();
    expect(localStorage.getItem('visit-tracker.auth')).toBeNull();
  });
});

export type UserRole = 'admin' | 'member';

export interface AuthenticatedUser {
  username: string;
  role: UserRole;
}

export interface VisitRecord {
  username: string;
  visitedAt: string;
}

export interface MemberVisitSummary {
  username: string;
  visits: VisitRecord[];
}

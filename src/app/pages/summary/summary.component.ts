import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MemberVisitSummary } from '../../models/user.model';
import { VisitTrackingService } from '../../services/visit-tracking.service';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.css'
})
export class SummaryComponent {
  private readonly visitTracking = inject(VisitTrackingService);

  readonly summaries: MemberVisitSummary[] = this.visitTracking.getMemberSummaries();
  readonly totalVisits = this.summaries.reduce((total, summary) => total + summary.visits.length, 0);
}

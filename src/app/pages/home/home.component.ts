import { Component, OnInit, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { VisitTrackingService } from '../../services/visit-tracking.service';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly visits = inject(VisitTrackingService);

  readonly user = this.auth.currentUser();
  visitCount = 0;

  ngOnInit(): void {
    if (this.user?.role === 'member') {
      this.visits.recordVisit(this.user);
      this.visitCount = this.visits.getVisitCount(this.user.username);
    }
  }
}

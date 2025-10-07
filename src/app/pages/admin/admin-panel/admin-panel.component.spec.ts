import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPanelComponent } from './admin-panel.component';

describe('AdminPanelComponent', () => {
  let component: AdminPanelComponent;
  let fixture: ComponentFixture<AdminPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPanelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
<div class="signals-container">
  <div *ngFor="let sig of signals" 
       class="signal-card" 
       [ngClass]="{'read': sig.isRead, 'unread': !sig.isRead}">
    <div class="signal-header">
      <h3>{{ sig.title }}</h3>
      <span class="signal-date">{{ sig.dateSignal | date:'medium' }}</span>
    </div>
    <div class="signal-body">
      <p><strong>Message :</strong> {{ sig.message }}</p>
      <p><strong>Statut :</strong> 
        <span [ngClass]="{'status-read': sig.isRead, 'status-unread': !sig.isRead}">
          {{ sig.isRead ? 'Lu' : 'Non lu' }}
        </span>
      </p>
    </div>
    <div class="signal-actions">
      <button mat-raised-button color="primary" 
              (click)="markAsRead(sig._id)" 
              *ngIf="!sig.isRead">
        Marquer comme lu
      </button>
      <button mat-raised-button color="warn" (click)="deleteSignal(sig._id)">
        Supprimer
      </button>
    </div>
  </div>
</div>

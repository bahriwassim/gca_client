import { ComponentFixture, TestBed } from '@angular/core/testing';

import { audianceComponent } from './audiance.component';

describe('audianceComponent', () => {
  let component: audianceComponent;
  let fixture: ComponentFixture<audianceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [audianceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(audianceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

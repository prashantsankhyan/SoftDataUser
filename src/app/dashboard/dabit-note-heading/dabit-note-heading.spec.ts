import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DabitNoteHeading } from './dabit-note-heading';

describe('DabitNoteHeading', () => {
  let component: DabitNoteHeading;
  let fixture: ComponentFixture<DabitNoteHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DabitNoteHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DabitNoteHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

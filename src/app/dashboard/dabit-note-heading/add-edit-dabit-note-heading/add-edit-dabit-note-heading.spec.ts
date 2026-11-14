import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditDabitNoteHeading } from './add-edit-dabit-note-heading';

describe('AddEditDabitNoteHeading', () => {
  let component: AddEditDabitNoteHeading;
  let fixture: ComponentFixture<AddEditDabitNoteHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditDabitNoteHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditDabitNoteHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditDabitNote } from './add-edit-dabit-note';

describe('AddEditDabitNote', () => {
  let component: AddEditDabitNote;
  let fixture: ComponentFixture<AddEditDabitNote>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditDabitNote]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditDabitNote);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

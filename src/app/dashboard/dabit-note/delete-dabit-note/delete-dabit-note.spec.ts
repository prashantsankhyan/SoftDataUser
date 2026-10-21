import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteDabitNote } from './delete-dabit-note';

describe('DeleteDabitNote', () => {
  let component: DeleteDabitNote;
  let fixture: ComponentFixture<DeleteDabitNote>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteDabitNote]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteDabitNote);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteDabitNoteItem } from './delete-dabit-note-item';

describe('DeleteDabitNoteItem', () => {
  let component: DeleteDabitNoteItem;
  let fixture: ComponentFixture<DeleteDabitNoteItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteDabitNoteItem]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteDabitNoteItem);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

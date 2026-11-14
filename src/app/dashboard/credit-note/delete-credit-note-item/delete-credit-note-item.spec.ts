import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteCreditNoteItem } from './delete-credit-note-item';

describe('DeleteCreditNoteItem', () => {
  let component: DeleteCreditNoteItem;
  let fixture: ComponentFixture<DeleteCreditNoteItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteCreditNoteItem]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteCreditNoteItem);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

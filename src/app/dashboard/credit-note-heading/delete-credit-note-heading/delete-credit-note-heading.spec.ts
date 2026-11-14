import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteCreditNoteHeading } from './delete-credit-note-heading';

describe('DeleteCreditNoteHeading', () => {
  let component: DeleteCreditNoteHeading;
  let fixture: ComponentFixture<DeleteCreditNoteHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteCreditNoteHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteCreditNoteHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

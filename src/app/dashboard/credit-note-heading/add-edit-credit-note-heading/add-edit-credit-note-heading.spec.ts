import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditCreditNoteHeading } from './add-edit-credit-note-heading';

describe('AddEditCreditNoteHeading', () => {
  let component: AddEditCreditNoteHeading;
  let fixture: ComponentFixture<AddEditCreditNoteHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditCreditNoteHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditCreditNoteHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

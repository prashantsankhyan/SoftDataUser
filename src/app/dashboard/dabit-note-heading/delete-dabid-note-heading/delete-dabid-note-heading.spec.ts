import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteDabidNoteHeading } from './delete-dabid-note-heading';

describe('DeleteDabidNoteHeading', () => {
  let component: DeleteDabidNoteHeading;
  let fixture: ComponentFixture<DeleteDabidNoteHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteDabidNoteHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteDabidNoteHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

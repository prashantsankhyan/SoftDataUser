import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DabitNote } from './dabit-note';

describe('DabitNote', () => {
  let component: DabitNote;
  let fixture: ComponentFixture<DabitNote>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DabitNote]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DabitNote);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

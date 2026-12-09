import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('puts the menu links right after the menu button in the tab order, before the language switch', () => {
    const header: HTMLElement = fixture.nativeElement;
    const order = Array.from(header.querySelectorAll<HTMLElement>('header a, header button'))
      .map((el) => (el.closest('nav') ? 'link' : el.className));
    expect(order).toEqual(['name', 'menu', 'link', 'link', 'link', 'link', 'lang']);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Meta, Title } from '@angular/platform-browser';
import { DataProtectionComponent } from './data-protection.component';
import { LanguagesService } from '../languages.service';

describe('DataProtectionComponent', () => {
  let component: DataProtectionComponent;
  let fixture: ComponentFixture<DataProtectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataProtectionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataProtectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sets its own title and description in the active language', () => {
    const title = TestBed.inject(Title);
    const description = () => TestBed.inject(Meta).getTag('name="description"')?.content;
    expect(title.getTitle()).toBe('Datenschutz | Doğan Çelik');
    expect(description()).toContain('Datenschutzerklärung zu dogan-celik.com');
    TestBed.inject(LanguagesService).changeSiteLanguage();
    TestBed.tick();
    expect(title.getTitle()).toBe('Privacy Policy | Doğan Çelik');
    expect(description()).toContain('Privacy policy of dogan-celik.com');
  });

  it('keeps the heading levels in order (no level skipped)', () => {
    const levels = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) => +h.tagName[1]);
    levels.forEach((level, i) => i && expect(level - levels[i - 1]).toBeLessThanOrEqual(1));
  });
});

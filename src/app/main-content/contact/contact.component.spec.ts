import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ContactComponent } from './contact.component';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let root: HTMLElement;
  let fetchSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    root = fixture.nativeElement;
    fixture.detectChanges();
    fetchSpy = spyOn(window, 'fetch');
  });

  afterEach(() => {
    document.body.style.removeProperty('overflow');
    delete window.umami;
  });

  function type(selector: string, value: string) {
    const field = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  function fillValid(agree = true) {
    type('#contact-name', 'Max Mustermann');
    type('#contact-email', 'max@example.de');
    type('#contact-message', 'Hallo, ich hätte eine Frage.');
    const box = root.querySelector<HTMLInputElement>('#agreement')!;
    box.checked = agree;
    box.dispatchEvent(new Event('change'));
  }

  function submit() {
    root.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends exactly one JSON POST to /sendMail.php, honeypot included', async () => {
    fetchSpy.and.resolveTo(new Response('{"ok":true}', { status: 200 }));
    fillValid();
    submit();
    await fixture.whenStable();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.calls.mostRecent().args as [string, RequestInit];
    expect(url).toBe('/sendMail.php');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
    const body = JSON.parse(init.body as string);
    expect(body).toEqual({
      name: 'Max Mustermann', email: 'max@example.de', message: 'Hallo, ich hätte eine Frage.', agreement: true, website: '',
    });
    expect(component.values).toEqual({ name: '', email: '', message: '', agreement: false, website: '' });
    expect(component.sendFailed()).toBeFalse();
  });

  it('sends the honeypot value when a bot fills it in', async () => {
    fetchSpy.and.resolveTo(new Response('{"ok":true}', { status: 200 }));
    fillValid();
    type('#contact-hp', 'http://spam.example');
    submit();
    await fixture.whenStable();

    const body = JSON.parse((fetchSpy.calls.mostRecent().args[1] as RequestInit).body as string);
    expect(body.website).toBe('http://spam.example');
  });

  it('sends what the honeypot field holds even when no input event arrives (autofill)', async () => {
    fetchSpy.and.resolveTo(new Response('{"ok":true}', { status: 200 }));
    fillValid();
    root.querySelector<HTMLInputElement>('#contact-hp')!.value = 'autofilled';
    submit();
    await fixture.whenStable();

    const body = JSON.parse((fetchSpy.calls.mostRecent().args[1] as RequestInit).body as string);
    expect(body.website).toBe('autofilled');
  });

  it('sends nothing when the name is only whitespace', async () => {
    fillValid();
    type('#contact-name', '   \t ');
    submit();
    await fixture.whenStable();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(component.nameError).toBe('Contact.Error.Name');
  });

  it('sends nothing when the message is only whitespace', async () => {
    fillValid();
    type('#contact-message', ' \n\n ');
    submit();
    await fixture.whenStable();

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends nothing without the agreement', async () => {
    fillValid(false);
    submit();
    await fixture.whenStable();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(component.agreementError).toBe('Contact.Error.Agreement');
  });

  it('sets sendFailed on 429', async () => {
    fetchSpy.and.resolveTo(new Response('{"ok":false}', { status: 429 }));
    fillValid();
    submit();
    await fixture.whenStable();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(component.sendFailed()).toBeTrue();
    expect(component.sending()).toBeFalse();
    expect(root.querySelector('[role="alert"]')).not.toBeNull();
  });

  it('does not send twice while a request is running', async () => {
    let answer!: (response: Response) => void;
    fetchSpy.and.returnValue(new Promise<Response>((resolve) => (answer = resolve)));
    fillValid();
    submit();
    await fixture.whenStable();
    expect(component.sending()).toBeTrue();
    expect(root.querySelector('button[type="submit"]')!.getAttribute('aria-disabled')).toBe('true');

    submit();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    answer(new Response('{"ok":true}', { status: 200 }));
    await fixture.whenStable();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(component.sending()).toBeFalse();
    expect(root.querySelector('button[type="submit"]')!.hasAttribute('aria-disabled')).toBeFalse();
  });

  it('enforces the server limits on name and message', () => {
    component.values = { name: 'a'.repeat(101), email: 'max@example.de', message: 'b'.repeat(5001), agreement: true, website: '' };
    expect(component.nameError).toBe('Contact.Error.Name');
    expect(component.messageError).toBe('Contact.Error.Message');
    expect(component.valid).toBeFalse();
  });

  it('keeps the honeypot out of the tab order and hidden from assistive technology', () => {
    const honeypot = root.querySelector<HTMLInputElement>('#contact-hp')!;
    expect(honeypot.tabIndex).toBe(-1);
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('tells browsers and password managers not to fill the honeypot', () => {
    const honeypot = root.querySelector<HTMLInputElement>('#contact-hp')!;
    expect(honeypot.getAttribute('autocomplete')).toBe('off');
    expect(honeypot.hasAttribute('data-1p-ignore')).toBeTrue();
    expect(honeypot.getAttribute('data-lpignore')).toBe('true');
    expect(honeypot.hasAttribute('data-bwignore')).toBeTrue();
    expect(honeypot.getAttribute('data-form-type')).toBe('other');
    expect(root.querySelector('label[for="contact-hp"]')!.textContent!.trim()).toBe('Dieses Feld bitte leer lassen');
  });
  describe('visitor statistics', () => {
    let track: jasmine.Spy<(event: string) => unknown>;

    beforeEach(() => {
      track = jasmine.createSpy('track');
      window.umami = { track };
    });

    it('counts a sent form as exactly one event, without its content', async () => {
      fetchSpy.and.resolveTo(new Response('{"ok":true}', { status: 200 }));
      fillValid();
      submit();
      await fixture.whenStable();
      expect(track).toHaveBeenCalledTimes(1);
      expect(track.calls.mostRecent().args).toEqual(['Formular gesendet']);
    });

    it('counts nothing when sending fails', async () => {
      fetchSpy.and.resolveTo(new Response('{"ok":false}', { status: 500 }));
      fillValid();
      submit();
      await fixture.whenStable();
      expect(component.sendFailed()).toBeTrue();
      expect(track).not.toHaveBeenCalled();
    });

    it('counts nothing when the network fails or the form is invalid', async () => {
      fetchSpy.and.rejectWith(new TypeError('offline'));
      fillValid();
      submit();
      await fixture.whenStable();
      fillValid(false);
      submit();
      await fixture.whenStable();
      expect(track).not.toHaveBeenCalled();
    });

    it('sends the form without error when the statistics did not load', async () => {
      delete window.umami;
      fetchSpy.and.resolveTo(new Response('{"ok":true}', { status: 200 }));
      fillValid();
      submit();
      await fixture.whenStable();
      expect(component.sendFailed()).toBeFalse();
      expect(component.isVisibile()).toBeTrue();
    });

    it('sends the form without error when the statistics throw', async () => {
      track.and.throwError('blocked');
      fetchSpy.and.resolveTo(new Response('{"ok":true}', { status: 200 }));
      fillValid();
      submit();
      await fixture.whenStable();
      expect(track).toHaveBeenCalledTimes(1);
      expect(component.isVisibile()).toBeTrue();
    });
  });
});

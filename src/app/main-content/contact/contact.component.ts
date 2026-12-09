import { Component, Renderer2, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../translate/i18n';

// Same rule as Angular's Validators.email (the form was built on @angular/forms and HttpClient before; both are left
// out now, they were 40 KB of the start bundle for one form). Empty is valid here, "required" is checked separately.
const EMAIL = /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

type Field = 'name' | 'email' | 'message' | 'agreement';
type TextField = 'name' | 'email' | 'message' | 'website';

// Same limits as sendMail.php; maxlength in the template keeps the input within them.
const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;

interface ContactPayload {
  name: string;
  email: string;
  message: string;
  agreement: boolean;
  website: string; // honeypot: hidden from people, bots fill it in
}

const EMPTY: ContactPayload = { name: '', email: '', message: '', agreement: false, website: '' };

// Visitor statistics (index.html loads Umami from stats.celori-studio.de). Only what this component uses of it.
interface Umami {
  track(event: string): unknown;
}

declare global {
  interface Window {
    umami?: Umami;
  }
}

/** Counts a sent form as one event, without any of its content. Nothing happens if the statistics did not load. */
export function countSentForm(): void {
  const umami = typeof window === 'undefined' ? undefined : window.umami;
  if (typeof umami?.track !== 'function') return;
  try {
    umami.track('Formular gesendet');
  } catch {
    // The statistics must never get in the way of the form.
  }
}

@Component({
    selector: 'app-contact',
    imports: [TranslatePipe, RouterLink],
    templateUrl: './contact.component.html',
    styleUrl: './contact.component.scss'
})

export class ContactComponent {
  values: ContactPayload = { ...EMPTY };
  // Signals for what changes after an await or a timer: without zone.js nothing else tells Angular to look again.
  touched = signal<Record<Field, boolean>>({ name: false, email: false, message: false, agreement: false });
  isVisibile = signal(false);
  sendFailed = signal(false);
  sending = signal(false);

  constructor(private renderer: Renderer2) {}

  post = {
    endPoint: '/sendMail.php',
    body: (payload: ContactPayload) => JSON.stringify(payload),
  };

  setText(field: TextField, event: Event) {
    this.values[field] = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  setAgreement(event: Event) {
    this.values.agreement = (event.target as HTMLInputElement).checked;
  }

  touch(field: Field) {
    this.touched.update((t) => ({ ...t, [field]: true }));
  }

  get valid() {
    return !this.nameError && !this.emailError && !this.messageError && !this.agreementError;
  }

  async onSubmit(event: Event, form: HTMLFormElement) {
    event.preventDefault();
    if (this.sending()) return;
    this.touched.set({ name: true, email: true, message: true, agreement: true });
    if (!this.valid) return;
    this.sending.set(true);
    this.sendFailed.set(false);
    try {
      const response = await fetch(this.post.endPoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Autofill can change the trap field without an input event, so send what the field really holds.
        body: this.post.body({ ...this.values, website: form.querySelector<HTMLInputElement>('#contact-hp')?.value ?? '' }),
      });
      if (!response.ok) throw new Error(`sendMail.php answered ${response.status}`);
    } catch {
      this.sendFailed.set(true);
      return;
    } finally {
      this.sending.set(false);
    }
    form.reset();
    this.values = { ...EMPTY };
    this.touched.set({ name: false, email: false, message: false, agreement: false });
    countSentForm();
    this.showConfirmation();
  }

  get nameError() {
    const name = this.values.name.trim();
    if (!name || name.length > MAX_NAME) {
      return 'Contact.Error.Name';
    }
    return '';
  }

  get emailError() {
    if (!this.values.email) {
      return 'Contact.Error.EmailRequired';
    }
    if (this.values.email.length > MAX_EMAIL || !EMAIL.test(this.values.email)) {
      return 'Contact.Error.EmailInvalid';
    }
    return '';
  }

  get messageError() {
    const message = this.values.message.trim();
    if (!message || message.length > MAX_MESSAGE) {
      return 'Contact.Error.Message';
    }
    return '';
  }

  get agreementError() {
    if (this.values.agreement !== true) {
      return 'Contact.Error.Agreement';
    }
    return '';
  }

  scrollTo(section: string): void {
    document.getElementById(section)?.scrollIntoView();
  }

  showConfirmation() {
    this.isVisibile.set(true);
    this.renderer.setStyle(document.body, 'overflow', 'hidden');
    setTimeout(() => {
      this.isVisibile.set(false);
      this.renderer.removeStyle(document.body, 'overflow');
    }, 3000);
  }
}

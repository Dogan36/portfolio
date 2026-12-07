import { Component, Renderer2, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../translate/i18n';

// Same rule as Angular's Validators.email (the form was built on @angular/forms and HttpClient before; both are left
// out now, they were 40 KB of the start bundle for one form). Empty is valid here, "required" is checked separately.
const EMAIL = /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

type Field = 'name' | 'email' | 'message' | 'agreement';

@Component({
    selector: 'app-contact',
    imports: [TranslatePipe, RouterLink],
    templateUrl: './contact.component.html',
    styleUrl: './contact.component.scss'
})

export class ContactComponent {
  values = { name: '', email: '', message: '', agreement: false };
  // Signals for what changes after an await or a timer: without zone.js nothing else tells Angular to look again.
  touched = signal<Record<Field, boolean>>({ name: false, email: false, message: false, agreement: false });
  isVisibile = signal(false);
  sendFailed = signal(false);

  constructor(private renderer: Renderer2) {}

  post = {
    endPoint: 'https://dogan-celik.com/sendMail.php',
    body: (payload: any) => JSON.stringify(payload),
  };

  setText(field: 'name' | 'email' | 'message', event: Event) {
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
    this.touched.set({ name: true, email: true, message: true, agreement: true });
    if (!this.valid) return;
    this.sendFailed.set(false);
    try {
      const response = await fetch(this.post.endPoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: this.post.body(this.values),
      });
      if (!response.ok) throw new Error(`sendMail.php answered ${response.status}`);
    } catch {
      this.sendFailed.set(true);
      return;
    }
    form.reset();
    this.values = { name: '', email: '', message: '', agreement: false };
    this.touched.set({ name: false, email: false, message: false, agreement: false });
    this.showConfirmation();
  }

  get nameError() {
    if (!this.values.name) {
      return 'Contact.Error.Name';
    }
    return '';
  }

  get emailError() {
    if (!this.values.email) {
      return 'Contact.Error.EmailRequired';
    }
    if (!EMAIL.test(this.values.email)) {
      return 'Contact.Error.EmailInvalid';
    }
    return '';
  }

  get messageError() {
    if (!this.values.message) {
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

import { Component, Renderer2 } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

// Same rule as Angular's Validators.email (the form was built on @angular/forms and HttpClient before; both are left
// out now, they were 40 KB of the start bundle for one form). Empty is valid here, "required" is checked separately.
const EMAIL = /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

type Field = 'name' | 'email' | 'message' | 'agreement';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [NgxTranslateModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})

export class ContactComponent {
  values = { name: '', email: '', message: '', agreement: false };
  touched: Record<Field, boolean> = { name: false, email: false, message: false, agreement: false };
  isVisibile: boolean = false
  sendFailed = false;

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
    this.touched[field] = true;
  }

  get valid() {
    return !this.nameError && !this.emailError && !this.messageError && !this.agreementError;
  }

  async onSubmit(event: Event, form: HTMLFormElement) {
    event.preventDefault();
    this.touched = { name: true, email: true, message: true, agreement: true };
    if (!this.valid) return;
    this.sendFailed = false;
    try {
      const response = await fetch(this.post.endPoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: this.post.body(this.values),
      });
      if (!response.ok) throw new Error(`sendMail.php answered ${response.status}`);
    } catch {
      this.sendFailed = true;
      return;
    }
    form.reset();
    this.values = { name: '', email: '', message: '', agreement: false };
    this.touched = { name: false, email: false, message: false, agreement: false };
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
    this.isVisibile = true;
    this.renderer.setStyle(document.body, 'overflow', 'hidden');
    setTimeout(() => {
      this.isVisibile = false
      this.renderer.removeStyle(document.body, 'overflow');
    }, 3000);
  }
}

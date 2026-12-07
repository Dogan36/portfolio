import { Component, inject } from '@angular/core';
import { TranslatePipe } from '../translate/i18n';
import { LanguagesService } from '../languages.service';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-data-protection',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './data-protection.component.html',
  styleUrl: './data-protection.component.scss'
})

export class DataProtectionComponent {
languagesService=inject(LanguagesService)
constructor(private  titleService: Title){
 this.titleService.setTitle("Dogan Celik | Privacy Policy")
}

}

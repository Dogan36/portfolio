import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

// job: used on the job at Minnt (CV v6; Jira, Confluence, Figma, TypeScript, PostgreSQL, Git and GitHub per Doğan, 03.12.2026). Everything else comes from
// training and the training projects. key: translation key for German words; otherwise the name is the same in both languages.
interface Tool { name: string; key?: string; job?: boolean }

@Component({
  selector: 'app-technik',
  standalone: true,
  imports: [NgxTranslateModule, RouterLink],
  templateUrl: './technik.component.html',
  styleUrl: './technik.component.scss'
})
export class TechnikComponent {
  areas: { key: string; tools: Tool[] }[] = [
    { key: 'Frontend', tools: [
      { name: 'Angular', job: true }, { name: 'TypeScript', job: true }, { name: 'JavaScript' }, { name: 'HTML' }, { name: 'SCSS' },
      { name: 'React' }, { name: 'Vue' }, { name: 'Bootstrap' }, { name: 'Material Design' }] },
    { key: 'Backend', tools: [
      { name: 'REST-APIs', key: 'Tool.Rest', job: true }, { name: 'Python' }, { name: 'Django' }, { name: 'Django REST Framework' }] },
    { key: 'Data', tools: [{ name: 'PostgreSQL', job: true }, { name: 'SQLite' }, { name: 'Redis' }, { name: 'Firebase' }] },
    { key: 'Ops', tools: [
      { name: 'Docker' }, { name: 'Linux (Ubuntu)' }, { name: 'WSL' }, { name: 'Git und GitHub', key: 'Tool.Git', job: true },
      { name: 'Google Cloud' }, { name: 'Heroku' }, { name: 'HTTP und SSL', key: 'Tool.Http' }] },
    { key: 'Design', tools: [{ name: 'Webflow', job: true }, { name: 'Figma', job: true }] },
    { key: 'Project', tools: [
      { name: 'Requirements Engineering', job: true }, { name: 'User Stories', job: true },
      { name: 'Abnahmekriterien', key: 'Tool.Acceptance', job: true }, { name: 'Testpläne', key: 'Tool.TestPlans', job: true },
      { name: 'Aufwandsschätzung', key: 'Tool.Estimates', job: true }, { name: 'Angebote', key: 'Tool.Quotes', job: true },
      { name: 'Projektcontrolling', key: 'Tool.Controlling', job: true }, { name: 'Risikobewertung', key: 'Tool.Risk', job: true },
      { name: 'QA und Bug-Tracking', key: 'Tool.Qa', job: true }, { name: 'Jira', job: true }, { name: 'Confluence', job: true },
      { name: 'Scrum' }, { name: 'Kanban' }] },
  ];
}

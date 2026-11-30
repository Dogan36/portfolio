import { Component } from '@angular/core';
import { NgxTranslateModule } from '../../translate/translate.module';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [NgxTranslateModule, NgFor],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.scss'
})
export class SkillsComponent {

  skills = [
    {
      skill: "Angular",
      img: "assets/img/skills/angular.png",
    },
    {
      skill: "Vue",
      img: "assets/img/skills/vue-logo.png",
    },
    {
      skill: "React",
      img: "assets/img/skills/react-logo.png",
    },

    {
      skill: "TypeScript",
      img: "assets/img/skills/typescript.png",
    },
    {
      skill: "JavaScript",
      img: "assets/img/skills/javascript.png",
    },
    {
      skill: "Python",
      img: "assets/img/skills/python-logo.png",
    },
    {
      skill: "HTML",
      img: "assets/img/skills/html.png",
    },
    {
      skill: "DRF",
      img: "assets/img/skills/django.png",
    },
    {
      skill: "Google Cloud",
      img: "assets/img/skills/googlecloud.png",
    },
    {
      skill: "PostgreSQL",
      img: "assets/img/skills/postgresql-logo.png",
    },
    {
      skill: "Ubuntu",
      img: "assets/img/skills/ubuntu.png",
    },
    {
      skill: "Firebase",
      img: "assets/img/skills/firebase.png",
    },
    {
      skill: "Git",
      img: "assets/img/skills/git.png",
    },
    {
      skill: "CSS",
      img: "assets/img/skills/css.png",
    },
    {
      skill: "REST API",
      img: "assets/img/skills/api.png",
    },
    {
      skill: "Agile & Scrum",
      img: "assets/img/skills/scrum.png",
    },
    {
      skill: "Project Management",
      img: "assets/img/skills/scrum.png",
    },
    {
      skill: "Material Design",
      img: "assets/img/skills/materialdesign.png",
    },
  ];

  scrollTo(section: string): void {
    document.getElementById(section)?.scrollIntoView();
  }
}

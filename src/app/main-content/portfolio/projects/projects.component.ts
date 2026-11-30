import { Component } from '@angular/core';
import { NgFor, NgIf, NgClass } from '@angular/common';
import { NgxTranslateModule } from '../../../translate/translate.module';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, NgxTranslateModule],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent {
  projects = [
    {
      name: "Videoflix",
      link: "https://videoflix.dogan-celik.com",
      github: {
        frontend: "https://github.com/Dogan36/videoflix_frontend",
        backend: "https://github.com/Dogan36/videoflix_backend",
      },
      stack: ["React", "Python", "Django REST Framework", "PostgreSQL", "Docker", "Ubuntu"],
      description: "Projects.Desc.Videoflix",
      imgname: "videoflix"
    },
    {
      name: "Coderr",
      link: "https://coderr.dogan-celik.com",
      githublink: "https://github.com/Dogan36/coderr_backend",
      stack: ["Python", "Django REST Framework", "Google Cloud", "Ubuntu"],
      description: "Projects.Desc.Coderr",
      imgname: "coderr"
    },
    {
      name: "Join",
      link: "https://join.dogan-celik.com",
      github: {
        frontend: "https://github.com/Dogan36/join_v2_frontend",
        backend: "https://github.com/Dogan36/join_backend_v2",
      },
      stack: ["Vue", "CSS", "Django REST Framework", "PostgreSQL", "Google Cloud", "Ubuntu"],
      description: "Projects.Desc.Join",
      imgname: "join"
    },
    {
      name: "DABubble",
      link: "https://dabubble.dogan-celik.com",
      githublink: "https://github.com/Dogan36/dabubble",
      stack: ["Angular", "TypeScript", "Material Design", "Firebase"],
      description: "Projects.Desc.DABubble",
      imgname: "dabubble"
    },
    {
      name: "El Pollo Loco",
      link: "https://dogan-celik.developerakademie.net/el-pollo-loco/index.html",
      githublink: "https://github.com/Dogan36/el-pollo-loco",
      stack: ["HTML", "CSS", "JavaScript"],
      description: "Projects.Desc.ElPolloLoco",
      imgname: "elpolloloco"
    },
  ];

  openGithub: string | null = null;

  toggleGithub(name: string): void {
    this.openGithub = this.openGithub === name ? null : name;
  }

  onDropdownFocusOut(event: FocusEvent, name: string): void {
    const container = event.currentTarget as HTMLElement;
    if (!container.contains(event.relatedTarget as Node | null) && this.openGithub === name) {
      this.openGithub = null;
    }
  }
}

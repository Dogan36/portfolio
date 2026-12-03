import { Component } from '@angular/core';
import { NgxTranslateModule } from '../../translate/translate.module';

interface Project {
  key: string;
  name: string;
  giant: string;
  img: string;
  live: string;
  liveLabel: string;
  build: { layer: string; tools: string }[];
  code: { label: string; url: string }[];
}

@Component({
  selector: 'app-projekte',
  standalone: true,
  imports: [NgxTranslateModule],
  templateUrl: './projekte.component.html',
  styleUrl: './projekte.component.scss'
})
export class ProjekteComponent {
  host = (url: string) => new URL(url).host;

  projects: Project[] = [
    {
      key: 'Videoflix', name: 'Videoflix', giant: 'Videoflix', img: 'videoflix',
      live: 'https://videoflix.dogan-celik.com', liveLabel: 'Projects.OpenLive',
      build: [{ layer: 'Frontend', tools: 'React' }, { layer: 'Backend', tools: 'Python, Django REST Framework, ffmpeg' },
        { layer: 'Data', tools: 'PostgreSQL' }, { layer: 'Ops', tools: 'Docker, Ubuntu' }],
      code: [
        { label: 'Projects.CodeFrontend', url: 'https://github.com/Dogan36/videoflix_frontend' },
        { label: 'Projects.CodeBackend', url: 'https://github.com/Dogan36/videoflix_backend' }
      ]
    },
    {
      key: 'Join', name: 'Join', giant: 'Join', img: 'join',
      live: 'https://join.dogan-celik.com', liveLabel: 'Projects.OpenLive',
      build: [{ layer: 'Frontend', tools: 'Vue, CSS' }, { layer: 'Backend', tools: 'Django REST Framework' },
        { layer: 'Data', tools: 'PostgreSQL' }, { layer: 'Ops', tools: 'Google Cloud, Ubuntu' }],
      code: [
        { label: 'Projects.CodeFrontend', url: 'https://github.com/Dogan36/join_v2_frontend' },
        { label: 'Projects.CodeBackend', url: 'https://github.com/Dogan36/join_backend_v2' }
      ]
    },
    {
      key: 'Dabubble', name: 'DABubble', giant: 'DABubble', img: 'dabubble',
      live: 'https://dabubble.dogan-celik.com', liveLabel: 'Projects.OpenLive',
      build: [{ layer: 'Frontend', tools: 'Angular, TypeScript, Material Design' }, { layer: 'Data', tools: 'Firebase' }],
      code: [{ label: 'Projects.Code', url: 'https://github.com/Dogan36/dabubble' }]
    },
    {
      key: 'Coderr', name: 'Coderr', giant: 'Coderr', img: 'coderr',
      live: 'https://coderr.dogan-celik.com', liveLabel: 'Projects.OpenLive',
      build: [{ layer: 'Backend', tools: 'Python, Django REST Framework' }, { layer: 'Ops', tools: 'Google Cloud, Ubuntu' }],
      code: [{ label: 'Projects.Code', url: 'https://github.com/Dogan36/coderr_backend' }]
    },
    {
      key: 'Pollo', name: 'El Pollo Loco', giant: 'Pollo', img: 'pollo',
      live: 'https://dogan-celik.developerakademie.net/el-pollo-loco/index.html', liveLabel: 'Projects.OpenGame',
      build: [{ layer: 'Frontend', tools: 'HTML, CSS, JavaScript' }],
      code: [{ label: 'Projects.Code', url: 'https://github.com/Dogan36/el-pollo-loco' }]
    }
  ];
}

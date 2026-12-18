import { Routes } from '@angular/router';
import { RankingPage } from './features/ranking/ranking-page';
import { DocentePage } from './features/docente/docente-page';
import { DocentesListaPage } from './features/docentes-lista/docentes-lista-page';
import { NotFoundPage } from './features/not-found/not-found-page';

export const routes: Routes = [
  { path: '', component: RankingPage, title: 'Ranking de Calidad Docente · ICD ESPOL' },
  { path: 'docentes', component: DocentesListaPage, title: 'Buscar docente · ICD ESPOL' },
  // Título específico (con el nombre del docente) lo pone DocentePage al cargar los datos.
  { path: 'docentes/:id', component: DocentePage, title: 'Perfil docente · ICD ESPOL' },
  { path: '**', component: NotFoundPage, title: 'Página no encontrada · ICD ESPOL' },
];

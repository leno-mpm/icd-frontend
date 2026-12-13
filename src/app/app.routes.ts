import { Routes } from '@angular/router';
import { RankingPage } from './features/ranking/ranking-page';
import { DocentePage } from './features/docente/docente-page';
import { DocentesListaPage } from './features/docentes-lista/docentes-lista-page';

export const routes: Routes = [
  { path: '', component: RankingPage },
  { path: 'docentes', component: DocentesListaPage },
  { path: 'docentes/:id', component: DocentePage },
];

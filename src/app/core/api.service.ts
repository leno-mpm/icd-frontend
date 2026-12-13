import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Comentario, Docente, DocenteResumen, Insignia, Materia, Periodo, Retroalimentacion, ResultadoRanking } from './models';

const API_BASE_URL = 'http://localhost:5172/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getMaterias(): Observable<Materia[]> {
    return this.http.get<Materia[]>(`${API_BASE_URL}/materias`);
  }

  getPeriodos(): Observable<Periodo[]> {
    return this.http.get<Periodo[]>(`${API_BASE_URL}/periodos`);
  }

  getDocentes(): Observable<Docente[]> {
    return this.http.get<Docente[]>(`${API_BASE_URL}/docentes`);
  }

  getDocente(id: number): Observable<Docente> {
    return this.http.get<Docente>(`${API_BASE_URL}/docentes/${id}`);
  }

  getRankings(materiaId?: number, periodoId?: number): Observable<ResultadoRanking[]> {
    const params: Record<string, string> = {};
    if (materiaId) params['materiaId'] = String(materiaId);
    if (periodoId) params['periodoId'] = String(periodoId);
    return this.http.get<ResultadoRanking[]>(`${API_BASE_URL}/rankings`, { params });
  }

  getRetroalimentacion(docenteId: number, materiaId?: number, periodoId?: number): Observable<Retroalimentacion[]> {
    const params: Record<string, string> = {};
    if (materiaId) params['materiaId'] = String(materiaId);
    if (periodoId) params['periodoId'] = String(periodoId);
    return this.http.get<Retroalimentacion[]>(`${API_BASE_URL}/docentes/${docenteId}/retroalimentacion`, { params });
  }

  getComentarios(docenteId: number, materiaId?: number, periodoId?: number): Observable<Comentario[]> {
    const params: Record<string, string> = {};
    if (materiaId) params['materiaId'] = String(materiaId);
    if (periodoId) params['periodoId'] = String(periodoId);
    return this.http.get<Comentario[]>(`${API_BASE_URL}/docentes/${docenteId}/comentarios`, { params });
  }

  getInsignias(docenteId: number): Observable<Insignia[]> {
    return this.http.get<Insignia[]>(`${API_BASE_URL}/docentes/${docenteId}/insignias`);
  }

  getDocentesResumen(): Observable<DocenteResumen[]> {
    return this.http.get<DocenteResumen[]>(`${API_BASE_URL}/docentes/resumen`);
  }
}

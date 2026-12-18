import { Component, inject, OnInit, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Comentario, Docente, Insignia, NOMBRE_CRITERIO, Retroalimentacion } from '../../core/models';

@Component({
  selector: 'app-docente-page',
  imports: [RouterLink],
  templateUrl: './docente-page.html',
  styleUrl: './docente-page.scss',
})
export class DocentePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  readonly docente = signal<Docente | null>(null);
  readonly registros = signal<Retroalimentacion[]>([]);
  readonly comentarios = signal<Comentario[]>([]);
  readonly insignias = signal<Insignia[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly filasAbiertas = signal<Set<number>>(new Set([0]));

  /** Si viene de un ranking filtrado (materiaId+periodoId en la URL), solo
   * se muestra ese periodo especifico, no todo el historial. */
  readonly docenteId = signal<number>(0);
  readonly contextoMateriaId = signal<number | null>(null);
  readonly contextoPeriodoId = signal<number | null>(null);

  readonly nombreCriterio = NOMBRE_CRITERIO;

  ngOnInit(): void {
    // Angular reutiliza esta misma instancia al navegar entre /docentes/:id
    // con distintos query params (ej. "Ver historial completo" desde la
    // vista filtrada) — por eso hay que reaccionar a paramMap/queryParamMap
    // en vez de leerlos una sola vez de route.snapshot.
    combineLatest([this.route.paramMap, this.route.queryParamMap]).subscribe(
      ([params, queryParams]) => {
        const id = Number(params.get('id'));
        const materiaId = Number(queryParams.get('materiaId')) || undefined;
        const periodoId = Number(queryParams.get('periodoId')) || undefined;

        this.docenteId.set(id);
        this.contextoMateriaId.set(materiaId ?? null);
        this.contextoPeriodoId.set(periodoId ?? null);
        this.cargando.set(true);
        this.error.set(null);
        this.filasAbiertas.set(new Set([0]));
        this.insignias.set([]);

        this.api.getDocente(id).subscribe({
          next: (d) => {
            this.docente.set(d);
            const nombre = `${d.nombres} ${d.apellidos}`.trim();
            this.title.setTitle(`${nombre} · Perfil docente · ICD ESPOL`);
            this.meta.updateTag({
              name: 'description',
              content: `Índice de calidad docente, fortalezas y retroalimentación de ${nombre}, Carrera de Computación de ESPOL.`,
            });
          },
          error: () => this.docente.set(null),
        });

        this.api.getRetroalimentacion(id, materiaId, periodoId).subscribe({
          next: (r) => {
            this.registros.set(r);
            this.cargando.set(false);
          },
          error: () => {
            this.error.set('No se pudo cargar la retroalimentación de este docente.');
            this.cargando.set(false);
          },
        });
        this.api.getComentarios(id, materiaId, periodoId).subscribe({
          next: (c) => this.comentarios.set(c),
          error: () => this.comentarios.set([]),
        });

        // Las insignias son logros de TODO el historial — solo tienen sentido
        // en la vista sin contexto de materia/periodo especifico.
        if (!materiaId && !periodoId) {
          this.api.getInsignias(id).subscribe({
            next: (i) => this.insignias.set(i),
            error: () => this.insignias.set([]),
          });
        }
      },
    );
  }

  get iniciales(): string {
    const d = this.docente();
    if (!d) return '';
    const n = d.nombres.trim().charAt(0);
    const a = d.apellidos.trim().charAt(0);
    return (n + a).toUpperCase();
  }

  /** Promedio de ICD (0-100) across todos los registros mostrados. */
  get icdPromedio(): number {
    const r = this.registros();
    if (r.length === 0) return 0;
    return Math.round((r.reduce((acc, x) => acc + x.icd, 0) / r.length) * 100);
  }

  promedioCriterios(r: Retroalimentacion): string {
    return (r.criterios.reduce((acc, c) => acc + c.valor, 0) / r.criterios.length).toFixed(2);
  }

  anchoBarra(valor: number): number {
    return Math.max(0, Math.min(100, (valor / 5) * 100));
  }

  alturaSpark(valor: number): number {
    return Math.max(14, (valor - 3.5) * 40);
  }

  isOpen(i: number): boolean {
    return this.filasAbiertas().has(i);
  }

  toggleFila(i: number): void {
    const set = new Set(this.filasAbiertas());
    if (set.has(i)) set.delete(i);
    else set.add(i);
    this.filasAbiertas.set(set);
  }

  /** Delta de ICD vs el periodo anterior de la MISMA materia (los registros
   * vienen ordenados del mas reciente al mas antiguo). null = primer
   * periodo registrado de esa materia ("Inicio"). */
  delta(i: number): { texto: string; signo: 'sube' | 'baja' | 'igual' } | null {
    const r = this.registros();
    const actual = r[i];
    const anterior = r[i + 1];
    if (!anterior || anterior.materiaCodigo !== actual.materiaCodigo) return null;
    const diff = Math.round(actual.icd * 100) - Math.round(anterior.icd * 100);
    if (diff === 0) return { texto: '=', signo: 'igual' };
    return { texto: `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}`, signo: diff > 0 ? 'sube' : 'baja' };
  }

  colorInsignia(i: Insignia): 'gold' | 'silver' | 'blue' {
    if (i.icono === '🥇') return 'gold';
    if (i.icono === '🏅') return 'silver';
    return 'blue';
  }

  tonoComentario(c: Comentario): 'positivo' | 'negativo' | 'neutro' {
    if (c.sentimientoValor === null) return 'neutro';
    if (c.sentimientoValor > 0.15) return 'positivo';
    if (c.sentimientoValor < -0.15) return 'negativo';
    return 'neutro';
  }
}

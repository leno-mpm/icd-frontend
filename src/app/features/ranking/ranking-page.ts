import { Component, inject, OnInit, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Materia, Periodo, ResultadoRanking } from '../../core/models';

@Component({
  selector: 'app-ranking-page',
  imports: [RouterLink],
  templateUrl: './ranking-page.html',
  styleUrl: './ranking-page.scss',
})
export class RankingPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly meta = inject(Meta);

  readonly materias = signal<Materia[]>([]);
  readonly periodos = signal<Periodo[]>([]);
  readonly resultados = signal<ResultadoRanking[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  readonly materiaSeleccionada = signal<number | null>(null);
  readonly periodoSeleccionado = signal<number | null>(null);

  ngOnInit(): void {
    this.meta.updateTag({
      name: 'description',
      content:
        'Ranking de calidad docente de la Carrera de Computación de ESPOL, calculado con criterios cuantitativos y análisis de comentarios de estudiantes.',
    });
    this.api.getMaterias().subscribe((m) => this.materias.set(m));
    this.api.getPeriodos().subscribe((p) => this.periodos.set(p));
    this.cargarRanking();
  }

  onMateriaChange(valor: string): void {
    this.materiaSeleccionada.set(valor ? Number(valor) : null);
    this.cargarRanking();
  }

  onPeriodoChange(valor: string): void {
    this.periodoSeleccionado.set(valor ? Number(valor) : null);
    this.cargarRanking();
  }

  private cargarRanking(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.api
      .getRankings(this.materiaSeleccionada() ?? undefined, this.periodoSeleccionado() ?? undefined)
      .subscribe({
        next: (r) => {
          this.resultados.set(r);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set(
            'No se pudo conectar con la API (¿está corriendo en http://localhost:5172?).',
          );
          this.cargando.set(false);
        },
      });
  }

  /** Ancho de barra 0-100 para una magnitud en escala 0-5. */
  anchoBarra(valor: number): number {
    return Math.max(0, Math.min(100, (valor / 5) * 100));
  }

  iniciales(r: ResultadoRanking): string {
    return (r.docenteNombres.trim().charAt(0) + r.docenteApellidos.trim().charAt(0)).toUpperCase();
  }

  colorMedalla(ranking: number): 'gold' | 'silver' | 'bronze' | 'gray' {
    if (ranking === 1) return 'gold';
    if (ranking === 2) return 'silver';
    if (ranking === 3) return 'bronze';
    return 'gray';
  }
}

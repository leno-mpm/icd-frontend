import { Component, inject, OnInit, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { DocenteResumen } from '../../core/models';

function normalizar(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

@Component({
  selector: 'app-docentes-lista-page',
  imports: [RouterLink],
  templateUrl: './docentes-lista-page.html',
  styleUrl: './docentes-lista-page.scss',
})
export class DocentesListaPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly meta = inject(Meta);

  readonly docentes = signal<DocenteResumen[]>([]);
  readonly filtro = signal('');
  readonly cargando = signal(true);

  ngOnInit(): void {
    this.meta.updateTag({
      name: 'description',
      content: 'Busca a un docente de la Carrera de Computación de ESPOL y revisa su índice de calidad docente por materia y periodo.',
    });
    this.api.getDocentesResumen().subscribe({
      next: (d) => {
        this.docentes.set(d);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  onFiltroChange(valor: string): void {
    this.filtro.set(valor);
  }

  get docentesFiltrados(): DocenteResumen[] {
    const f = normalizar(this.filtro().trim());
    const base = !f
      ? this.docentes()
      : this.docentes().filter((d) => normalizar(`${d.nombres} ${d.apellidos}`).includes(f));
    return [...base].sort((a, b) =>
      `${a.nombres} ${a.apellidos}`.localeCompare(`${b.nombres} ${b.apellidos}`),
    );
  }

  iniciales(d: DocenteResumen): string {
    return (d.nombres.trim().charAt(0) + d.apellidos.trim().charAt(0)).toUpperCase();
  }
}

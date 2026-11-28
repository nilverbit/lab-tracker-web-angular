import { Injectable, inject } from '@angular/core';
import { map, switchMap } from 'rxjs';
import { ApiService } from './api.service';
import { ResultadoReporte } from '../models/modelos';

export type FormatoReporte = 'excel' | 'pdf';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private api = inject(ApiService);
  private url = '/reportes';

  generarEquipos(formato: FormatoReporte, laboratorioId?: number | null) {
    return this.api.get<ResultadoReporte>(`${this.url}/equipos`, {
      formato,
      laboratorio_id: laboratorioId,
    });
  }

  generarIncidencias(formato: FormatoReporte, equipoId?: number | null) {
    return this.api.get<ResultadoReporte>(`${this.url}/incidencias`, {
      formato,
      equipo_id: equipoId,
    });
  }

  generarHorarios(
    formato: FormatoReporte,
    laboratorioId?: number | null,
    fechaDesde?: string | null
  ) {
    return this.api.get<ResultadoReporte>(`${this.url}/horarios`, {
      formato,
      laboratorio_id: laboratorioId,
      fecha_desde: fechaDesde,
    });
  }

  generarMatriculas(formato: FormatoReporte, horarioId?: number | null) {
    return this.api.get<ResultadoReporte>(`${this.url}/matriculas`, {
      formato,
      horario_id: horarioId,
    });
  }

  generarLaboratorios(formato: FormatoReporte) {
    return this.api.get<ResultadoReporte>(`${this.url}/laboratorios`, { formato });
  }

  descargarArchivo(nombreArchivo: string) {
    return this.api
      .getBlob(`${this.url}/descargar/${encodeURIComponent(nombreArchivo)}`)
      .pipe(
        map((blob) => {
          this.dispararDescargaNavegador(blob, nombreArchivo);
          return nombreArchivo;
        })
      );
  }

  generarYDescargar(peticion$: ReturnType<ReporteService['generarLaboratorios']>) {
    return peticion$.pipe(
      switchMap((resultado) =>
        this.descargarArchivo(resultado.archivo_nombre).pipe(map(() => resultado))
      )
    );
  }

  private dispararDescargaNavegador(blob: Blob, nombreArchivo: string) {
    const objectUrl = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = objectUrl;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}
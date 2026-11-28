import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService, TOKEN_KEY } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

const RUTAS_SIN_BEARER = ['/auth/login', '/auth/refresh', '/auth/logout', '/auth/revoke'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const injector = inject(Injector);
  const token = localStorage.getItem(TOKEN_KEY);
  const esRutaAuthPublica = RUTAS_SIN_BEARER.some((ruta) => req.url.includes(ruta));

  const peticion =
    token && !esRutaAuthPublica
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 401 && !esRutaAuthPublica) {
          const auth = injector.get(AuthService);

          if (auth.obtenerRefreshToken()) {
            return auth.refrescarToken().pipe(
              switchMap((tokens) => {
                const reintento = req.clone({
                  setHeaders: { Authorization: `Bearer ${tokens.access_token}` },
                });
                return next(reintento);
              }),
              catchError((refreshErr) => {
                if (auth.estaAutenticado()) {
                  injector.get(NotifyService).aviso('Tu sesión expiró. Vuelve a iniciar sesión.');
                  auth.limpiarSesionLocal(true);
                }
                return throwError(() => refreshErr);
              })
            );
          }

          if (auth.estaAutenticado()) {
            injector.get(NotifyService).aviso('Tu sesión expiró. Vuelve a iniciar sesión.');
            auth.limpiarSesionLocal(true);
          }
        } else if (err.status === 403) {
          injector.get(NotifyService).aviso('No tienes permisos para acceder a este recurso.');
        }
      }
      return throwError(() => err);
    })
  );
};
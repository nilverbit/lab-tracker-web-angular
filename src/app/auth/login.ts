import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';
import { NotifyService } from '../core/services/notify.service';

interface SlideLogin {
  linea1: string;
  linea2?: string;
  resaltado: string;
  descripcion: string;
}

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  template: `
    <div class="min-h-screen flex bg-white">
      <!-- Columna izquierda: Acceso limpio y compacto -->
      <section
        class="w-full lg:w-[440px] xl:w-[460px] shrink-0 flex flex-col justify-between px-8 sm:px-12 py-10 bg-white relative z-10 shadow-xl shadow-slate-900/5">
        <!-- Espaciador superior discreto (en móvil muestra el estado) -->
        <div class="flex items-center justify-end lg:h-4">
          <span class="lg:hidden inline-flex items-center gap-1.5 text-xs text-muted">
            <span class="w-1.5 h-1.5 rounded-full bg-ok"></span>
            v2.0
          </span>
        </div>

        <!-- Bloque central: Identidad + Formulario -->
        <div class="w-full max-w-sm mx-auto my-auto py-6">
          <div class="text-center mb-8">
            <div
              class="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white flex items-center justify-center shadow-lg shadow-primary/25 mb-4">
              <mat-icon class="text-3xl! w-7! h-7!">science</mat-icon>
            </div>
            <h1 class="text-lg font-bold tracking-[0.14em] text-ink uppercase leading-snug">
              SIGEMAL
            </h1>
            <p class="text-[11px] font-medium tracking-wider text-muted uppercase mt-1">
              Sistema de Inventario y Gestión de Laboratorios
            </p>

            <div class="w-10 h-0.5 bg-primary/40 mx-auto my-5 rounded-full"></div>

            <h2 class="text-xl font-semibold text-ink">Iniciar sesión</h2>
            <p class="text-xs text-muted mt-1">
              Ingresa tus credenciales institucionales para continuar
            </p>
          </div>

          <form [formGroup]="form" (ngSubmit)="ingresar()" class="flex flex-col gap-2.5">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Usuario</mat-label>
              <mat-icon matPrefix class="mr-2 text-muted!">person</mat-icon>
              <input
                matInput
                formControlName="username"
                autocomplete="username"
                placeholder="Ej. admin" />
              @if (form.controls.username.hasError('required')) {
                <mat-error>Ingresa tu usuario</mat-error>
              } @else if (form.controls.username.hasError('minlength')) {
                <mat-error>Mínimo 3 caracteres</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Contraseña</mat-label>
              <mat-icon matPrefix class="mr-2 text-muted!">lock</mat-icon>
              <input
                matInput
                [type]="verPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="current-password" />
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="verPassword.set(!verPassword())"
                [attr.aria-label]="verPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'">
                <mat-icon class="text-muted!">{{ verPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.controls.password.hasError('required')) {
                <mat-error>Ingresa tu contraseña</mat-error>
              }
            </mat-form-field>

            <button
              type="submit"
              [disabled]="form.invalid || cargando()"
              class="w-full mt-2 py-3.5 px-4 rounded-xl bg-primary hover:bg-primary-dark active:scale-[0.99] text-white text-sm font-semibold shadow-md shadow-primary/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
              <mat-icon class="text-xl! w-5! h-5!">{{ cargando() ? 'hourglass_top' : 'login' }}</mat-icon>
              <span>{{ cargando() ? 'Verificando acceso...' : 'Ingresar al sistema' }}</span>
            </button>
          </form>

          <p class="mt-6 text-center text-xs text-muted leading-relaxed">
            ¿Problemas de acceso? Contacta al administrador del laboratorio.
          </p>
        </div>

        <!-- Pie izquierdo -->
        <footer class="pt-4 border-t border-slate-100 text-center text-[11px] text-muted">
          SIGEMAL v2.0 · Acceso controlado por roles
        </footer>
      </section>

      <!-- Panel derecho: Fotografía de laboratorio con degradado de marca -->
      <section class="hidden lg:flex flex-1 relative overflow-hidden bg-ink text-white">
        <!-- Foto de fondo -->
        <div
          class="absolute inset-0 bg-cover bg-center scale-[1.01]"
          style="background-image: url('/login-lab.jpg');"></div>

        <!-- Filtros degradados para legibilidad -->
        <div
          class="absolute inset-0 bg-gradient-to-tr from-ink/95 via-ink/70 to-primary-dark/55"></div>
        <div
          class="absolute inset-0 bg-gradient-to-b from-ink/40 via-transparent to-ink/90"></div>

        <!-- Contenido editorial superpuesto -->
        <div class="relative z-10 flex flex-col justify-between w-full p-12 xl:p-16">
          <!-- Esquina superior derecha limpia -->
          <div class="flex justify-end">
            <span
              class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs text-white/90">
              <span class="w-2 h-2 rounded-full bg-ok"></span>
              Servicio operativo
            </span>
          </div>

          <!-- Titular inferior + indicadores -->
          <div class="max-w-xl space-y-5 pb-2">
            @if (slides[slideActual()]; as s) {
              <div class="space-y-3">
                <h2 class="text-3xl xl:text-4xl font-bold tracking-tight leading-[1.18] text-white">
                  {{ s.linea1 }}<br />
                  @if (s.linea2) {
                    {{ s.linea2 }}
                  }
                  <span class="text-accent">{{ s.resaltado }}</span>
                </h2>
                <p class="text-sm xl:text-base text-slate-200/85 leading-relaxed max-w-lg">
                  {{ s.descripcion }}
                </p>
              </div>
            }

            <!-- Indicadores horizontales interactivos -->
            <div class="flex items-center gap-2 pt-2">
              @for (slide of slides; track $index) {
                <button
                  type="button"
                  (click)="seleccionarSlide($index)"
                  [attr.aria-label]="'Mostrar mensaje ' + ($index + 1)"
                  class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                  [class.w-10]="slideActual() === $index"
                  [class.bg-primary]="slideActual() === $index"
                  [class.w-3]="slideActual() !== $index"
                  [class.bg-white/40]="slideActual() !== $index"
                  [class.hover:bg-white/70]="slideActual() !== $index"></button>
              }
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private notify = inject(NotifyService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  cargando = signal(false);
  verPassword = signal(false);
  slideActual = signal(0);

  readonly slides: SlideLogin[] = [
    {
      linea1: 'Bienvenido a',
      resaltado: 'SIGEMAL',
      descripcion:
        'Control centralizado del inventario patrimonial, puestos de trabajo, licencias y registro fotográfico.',
    },
    {
      linea1: 'Organización ágil de',
      linea2: 'Horarios y',
      resaltado: 'Turnos',
      descripcion:
        'Programación de sesiones académicas, carga masiva de matrículas y trazabilidad por workstation.',
    },
    {
      linea1: 'Seguimiento oportuno de',
      linea2: 'Incidencias y',
      resaltado: 'Reportes',
      descripcion:
        'Atención priorizada de fallas técnicas y exportación directa de informes oficiales en Excel y PDF.',
    },
  ];

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required]],
  });

  ngOnInit() {
    const intervalo = setInterval(() => {
      this.slideActual.update((i) => (i + 1) % this.slides.length);
    }, 5500);

    this.destroyRef.onDestroy(() => clearInterval(intervalo));
  }

  seleccionarSlide(indice: number) {
    this.slideActual.set(indice);
  }

  ingresar() {
    if (this.form.invalid || this.cargando()) return;
    this.cargando.set(true);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.notify.ok(`Bienvenido, ${this.auth.nombreMostrado()}`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.cargando.set(false);
        this.notify.error(err);
      },
    });
  }
}
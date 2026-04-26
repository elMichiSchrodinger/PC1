import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, Usuario, Cuenta } from '../services/auth.service';

@Component({
  selector: 'app-transferencia',
  templateUrl: './transferencia.component.html',
  styleUrls: ['./transferencia.component.css']
})
export class TransferenciaComponent implements OnInit {

  form!: FormGroup;
  usuario: Usuario | null = null;
  cargando = false;
  mostrarClave = false;
  transferenciExitosa = false;
  mensajeError = '';

  // Validador: cuenta destino distinta a cuenta origen
  private cuentasDistintasValidator = (group: AbstractControl): ValidationErrors | null => {
    const origen  = group.get('cuentaOrigen')?.value;
    const destino = group.get('cuentaDestino')?.value;
    if (origen && destino && origen === destino) {
      return { cuentasIguales: true };
    }
    return null;
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.usuario = this.authService.getUsuario();

    this.form = this.fb.group(
      {
        cuentaOrigen: ['', Validators.required],
        cuentaDestino: ['', Validators.required],
        monto: [
          '',
          [
            Validators.required,
            Validators.min(1),
            Validators.pattern(/^\d+(\.\d{1,2})?$/)
          ]
        ],
        claveWeb: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(12),
            Validators.pattern(/^\d+$/)
          ]
        ]
      },
      { validators: this.cuentasDistintasValidator }
    );

    // Cuando cambia la cuenta origen, revalida monto (saldo disponible)
    this.form.get('cuentaOrigen')?.valueChanges.subscribe(() => {
      this.form.get('monto')?.updateValueAndValidity();
    });
  }

  get f() { return this.form.controls; }

  getCuentaOrigen(): Cuenta | undefined {
    const num = this.form.get('cuentaOrigen')?.value;
    return this.usuario?.cuentas.find(c => c.numero === num);
  }

  getSaldoDisponible(): number {
    return this.getCuentaOrigen()?.saldo ?? 0;
  }

  campoInvalido(campo: string): boolean {
    const ctrl = this.form.get(campo);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  cuentasIguales(): boolean {
    return !!(this.form.errors?.['cuentasIguales'] &&
      this.form.get('cuentaDestino')?.touched);
  }

  montoExcedeSaldo(): boolean {
    const monto = parseFloat(this.form.get('monto')?.value);
    return !isNaN(monto) && monto > this.getSaldoDisponible();
  }

  getMensajeErrorCampo(campo: string): string {
    const ctrl = this.form.get(campo);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required'])   return 'Este campo es obligatorio.';
    if (ctrl.errors['min'])        return 'El monto mínimo es S/ 1.00.';
    if (ctrl.errors['minlength'])  return `Mínimo ${ctrl.errors['minlength'].requiredLength} dígitos.`;
    if (ctrl.errors['maxlength'])  return `Máximo ${ctrl.errors['maxlength'].requiredLength} dígitos.`;
    if (ctrl.errors['pattern'] && campo === 'monto')   return 'Ingrese un monto válido (ej: 150.50).';
    if (ctrl.errors['pattern'] && campo === 'claveWeb') return 'La clave debe contener solo números.';
    return 'Campo inválido.';
  }

  toggleClave(): void {
    this.mostrarClave = !this.mostrarClave;
  }

  formatearSaldo(valor: number): string {
    return valor.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  onSubmit(): void {
    this.mensajeError = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.montoExcedeSaldo()) {
      this.mensajeError = 'El monto ingresado supera el saldo disponible en la cuenta origen.';
      return;
    }

    // Validar clave demo (en producción iría al backend)
    if (this.form.get('claveWeb')?.value !== '123456') {
      this.mensajeError = 'La clave web secreta es incorrecta. Por favor verifique.';
      return;
    }

    this.cargando = true;

    // Simula procesamiento
    setTimeout(() => {
      this.cargando = false;
      this.transferenciExitosa = true;
    }, 1200);
  }

  nuevaTransferencia(): void {
    this.transferenciExitosa = false;
    this.mensajeError = '';
    this.form.reset();
  }

  volverAlPrincipal(): void {
    this.router.navigate(['/principal']);
  }

  logout(): void {
    this.authService.logout();
  }

  get primerNombre(): string {
    return this.usuario?.nombre.split(' ')[0] ?? '';
  }
}

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  form!: FormGroup;
  mostrarContrasena = false;
  cargando = false;
  mensajeError = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.authService.estaAutenticado()) {
      this.router.navigate(['/principal']);
      return;
    }

    this.form = this.fb.group({
      usuario: [
        '',
        [Validators.required, Validators.minLength(4), Validators.maxLength(30)]
      ],
      contrasena: [
        '',
        [Validators.required, Validators.minLength(6), Validators.maxLength(20)]
      ]
    });
  }

  get f() { return this.form.controls; }

  campoInvalido(campo: string): boolean {
    const ctrl = this.form.get(campo);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getMensajeError(campo: string): string {
    const ctrl = this.form.get(campo);
    if (!ctrl || !ctrl.errors) return '';
    if (ctrl.errors['required'])   return `El ${campo} es obligatorio.`;
    if (ctrl.errors['minlength'])  return `Mínimo ${ctrl.errors['minlength'].requiredLength} caracteres.`;
    if (ctrl.errors['maxlength'])  return `Máximo ${ctrl.errors['maxlength'].requiredLength} caracteres.`;
    return 'Campo inválido.';
  }

  toggleContrasena(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  onSubmit(): void {
    this.mensajeError = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;
    const { usuario, contrasena } = this.form.value;

    // Simula latencia de red
    setTimeout(() => {
      const exitoso = this.authService.login(usuario, contrasena);
      this.cargando = false;
      if (exitoso) {
        this.router.navigate(['/principal']);
      } else {
        this.mensajeError = 'Usuario o contraseña incorrectos. Verifique sus datos.';
        this.form.get('contrasena')?.reset();
      }
    }, 800);
  }
}

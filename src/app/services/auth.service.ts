import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

export interface Usuario {
  nombre: string;
  dni: string;
  cuentas: Cuenta[];
}

export interface Cuenta {
  numero: string;
  tipo: string;
  saldo: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  // Usuarios de demo (en producción vendrían del backend)
  private readonly USUARIOS_DEMO: Record<string, { password: string; usuario: Usuario }> = {
    'cliente01': {
      password: 'clave123',
      usuario: {
        nombre: 'Juan Pérez López',
        dni: '45678901',
        cuentas: [
          { numero: '0011-0123-4567', tipo: 'Cuenta de Ahorros', saldo: 8450.00 },
          { numero: '0011-0987-6543', tipo: 'Cuenta Corriente',  saldo: 3200.50 },
          { numero: '0011-0555-1111', tipo: 'Cuenta de Ahorros', saldo: 15000.00 }
        ]
      }
    },
    'cliente02': {
      password: 'pass456',
      usuario: {
        nombre: 'María García Torres',
        dni: '56789012',
        cuentas: [
          { numero: '0011-0222-3333', tipo: 'Cuenta de Ahorros', saldo: 5100.75 },
          { numero: '0011-0444-5555', tipo: 'Cuenta Corriente',  saldo: 900.00 }
        ]
      }
    }
  };

  private usuarioActual: Usuario | null = null;

  constructor(private router: Router) {}

  login(nombreUsuario: string, contrasena: string): boolean {
    const entrada = this.USUARIOS_DEMO[nombreUsuario.toLowerCase()];
    if (entrada && entrada.password === contrasena) {
      this.usuarioActual = entrada.usuario;
      sessionStorage.setItem('usuario', JSON.stringify(this.usuarioActual));
      return true;
    }
    return false;
  }

  logout(): void {
    this.usuarioActual = null;
    sessionStorage.removeItem('usuario');
    this.router.navigate(['/login']);
  }

  estaAutenticado(): boolean {
    if (this.usuarioActual) return true;
    const guardado = sessionStorage.getItem('usuario');
    if (guardado) {
      this.usuarioActual = JSON.parse(guardado);
      return true;
    }
    return false;
  }

  getUsuario(): Usuario | null {
    if (!this.usuarioActual) {
      const guardado = sessionStorage.getItem('usuario');
      if (guardado) this.usuarioActual = JSON.parse(guardado);
    }
    return this.usuarioActual;
  }
}

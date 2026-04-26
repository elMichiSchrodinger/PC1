import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, Usuario } from '../services/auth.service';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.css']
})
export class PrincipalComponent implements OnInit {

  usuario: Usuario | null = null;
  saldoTotal = 0;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.usuario = this.authService.getUsuario();
    this.saldoTotal = this.usuario?.cuentas.reduce((acc, c) => acc + c.saldo, 0) ?? 0;
  }

  irA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  logout(): void {
    this.authService.logout();
  }

  formatearSaldo(valor: number): string {
    return valor.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  get primerNombre(): string {
    return this.usuario?.nombre.split(' ')[0] ?? '';
  }
}

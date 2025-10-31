// src/app/pages/detalle/detalle.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router'; 
import { IonicModule } from '@ionic/angular'; 
// Si estás usando Standalone Component, solo necesitas IonicModule
// Si no, verifica que FormsModule esté en tu DetallePageModule.

// 1. Interfaz para tipar los datos (Añadimos 'asiento' y quitamos 'initials' y 'avatarColor' que ya no se usan)
interface Persona {
  nombre: string;
  asiento: string; // <-- Aseguramos la propiedad asiento
  estatus: 'Ingresado' | 'Sin ingresar';
}

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
  standalone: true, 
  imports: [
    IonicModule, 
    CommonModule, 
  ]
})
export class DetallePage implements OnInit {

  listaPersonas: Persona[] = [];
  // 🟢 CLAVE 1: Lista que se usa para mostrar los datos
  listaPersonasFiltrada: Persona[] = []; 
  
  // 🔍 Opcional, pero útil para mantener el estado de la búsqueda
  terminoBusqueda: string = ''; 

  constructor(private router: Router) { } 

  ngOnInit() {
    this.listaPersonas = this.generateMockData(15);
    // 🟢 CLAVE 2: Inicializamos la lista filtrada con todos los datos
    this.listaPersonasFiltrada = [...this.listaPersonas]; 
  }

  /**
   * Navega de vuelta a la página de Home.
   */
  goHome() {
    this.router.navigate(['/home']); 
  }

  /**
   * 🟢 CLAVE 3: Función que maneja el filtro de la lista.
   * @param event El evento emitido por ionChange.
   */
  filtrarLista(event: any) {
    // Si el evento no tiene valor, salimos
    if (!event || !event.detail || event.detail.value === undefined) {
      return; 
    }

    this.terminoBusqueda = event.detail.value.toLowerCase().trim();

    if (!this.terminoBusqueda) {
      // Si el campo está vacío, mostramos la lista completa
      this.listaPersonasFiltrada = [...this.listaPersonas];
      return;
    }

    // Filtramos la lista original por el campo 'nombre'
    this.listaPersonasFiltrada = this.listaPersonas.filter(persona => {
      return persona.nombre.toLowerCase().includes(this.terminoBusqueda);
    });
  }

  /**
   * Genera datos aleatorios para la lista.
   */
  private generateMockData(count: number): Persona[] {
    const names = [
      'Ana Laura Gómez', 'Héctor Torres', 'Sofía Ramírez', 'Javier López',
      'Elisa Fuentes', 'Carlos Mendoza', 'Diana Castro', 'Miguel Ruiz',
      'Valeria Chávez', 'Ricardo Pineda', 'Fernanda Soto', 'Guillermo Vidal'
    ];
    const data: Persona[] = [];
    
    for (let i = 0; i < count; i++) {
      const randomName = names[Math.floor(Math.random() * names.length)];
      const estatus = Math.random() > 0.5 ? 'Ingresado' : 'Sin ingresar';
      const asiento = `A-${Math.floor(Math.random() * 100) + 1}`; // Asiento aleatorio
      
      data.push({
        nombre: randomName,
        asiento: asiento,
        estatus: estatus,
      });
    }
    return data;
  }
}
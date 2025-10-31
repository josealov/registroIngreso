import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LoadingController, AlertController, IonRouterOutlet } from '@ionic/angular';
import { Login } from 'src/app/services/login';
import { Invitados } from 'src/app/services/invitados';
import { ViewChild } from '@angular/core';
// Importa BarcodeScanner de Capacitor
import { BarcodeScanner } from '@capacitor-community/barcode-scanner'; 
// Importa IonicModule y los componentes de Ionic usados
import { 
  IonicModule, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButtons, 
  IonMenuButton, 
  IonButton, 
  IonIcon, 
  IonFab, 
  IonFabButton, 
  IonFabList, 
  Platform // Necesario para el botón de retroceso y utilidades
} from '@ionic/angular'; 


@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonicModule, 
    CommonModule
  ]
})
export class HomePage implements OnInit {
  @ViewChild('searchBar') searchBar!: any;

  scanActive: boolean = false; 
  scannedResult: string | null = null; 
  invitados:any;
  listaPersonasFiltrada: any;
  terminoBusqueda: string = ''; 
  evento:any;

  

  // Inyectamos Platform para utilidades de Ionic (como el back button)
  constructor(
    private platform: Platform, 
    public loadingCtrl: LoadingController,
    public loginService: Login,
    public invitadosService: Invitados,
    public alertController: AlertController,
    private router: Router) { }

  ngOnInit() {
    // Maneja el botón de retroceso nativo para detener el escaneo
    this.platform.backButton.subscribeWithPriority(9999, () => {
      if (this.scanActive) {
        this.stopScan();
      }
    });
  }

  // Hook de ciclo de vida: Se asegura de detener el escaneo al salir de la página
  ionViewWillLeave() {
    this.stopScan(); 
  }

  // 1. Pide permisos de cámara.
  async checkPermission(): Promise<boolean> {
    const status = await BarcodeScanner.checkPermission({ force: false });
    
    if (status.granted) {
      return true;
    } 
    
    if (status.denied || status.neverAsked) {
      // Intenta pedir el permiso de forma forzada
      const statusAgain = await BarcodeScanner.checkPermission({ force: true });
      
      // SOLUCIÓN: Usamos ?? false para garantizar que el tipo devuelto sea boolean.
      // Si statusAgain.granted es undefined, devolvemos false.
      return statusAgain.granted ?? false; 
    }
    
    // Si el estado es 'restricted' u otro, devolvemos false
    return false; 
  }



  // 2. Inicia el proceso de escaneo.
  async scanQr() {
    this.scannedResult = null; 
    
    const permission = await this.checkPermission();
    
    if (!permission) {
      alert('Permiso de cámara denegado. Por favor, habilítalo en la configuración de tu dispositivo.');
      return;
    }

    // Prepara la interfaz para el escaneo
    await BarcodeScanner.hideBackground(); // Oculta la vista web para ver la cámara
    document.body.classList.add('scanner-active'); // Estilo CSS para modo escaneo
    this.scanActive = true; 

    // Inicia el escaneo y espera el resultado
    const result = await BarcodeScanner.startScan(); 

    if (result.hasContent && result.content !== undefined) {
      this.scannedResult = result.content;
      console.log('Resultado escaneado:', this.scannedResult);
      alert(`QR Escaneado: ${this.scannedResult}`);
      
      // Aquí se debe procesar el resultado del QR
      this.processQrData(this.scannedResult); 

    } else if (result.hasContent === false) {
      console.log('Escaneo cancelado o no encontró contenido.');
    }
    
    // Si no se detuvo por el resultado, asegúrate de detenerlo (ej. si el usuario usa el botón nativo)
    this.stopScan(); 
  }

  // 3. Detiene el escaneo y limpia la interfaz
  stopScan() {
    if (this.scanActive) {
      BarcodeScanner.stopScan();
      this.scanActive = false;
      document.body.classList.remove('scanner-active');
    }
  }
  
  // 4. Lógica para procesar el dato escaneado (ejemplo)
  processQrData(data: string) {
    console.log('Procesando datos del QR:', data);
    // Aquí puedes:
    // 1. Llamar a un servicio para registrar el check-in
    // 2. Navegar a otra página con los datos del QR
    // 3. Mostrar un modal de confirmación
  }

  // Métodos de los botones flotantes
  verDatos() {
    console.log('Botón Ver Datos presionado.');
    alert('Función de Ver Datos');
    this.router.navigate(['/detalle']);
  }

  deshacerCheckIn() {
    console.log('Botón Deshacer Check-in presionado.');
    alert('Función de Deshacer Check-in');
  }

    // 🟢 NUEVO: Método para cerrar sesión
  async cerrarSesion() {
    console.log('Cerrando Sesión...');
    // // Lógica real de cierre de sesión (limpiar token/localStorage aquí)
    
    // // 1. Limpiar cualquier sesión o token almacenado (ejemplo)
    // localStorage.removeItem('userToken'); 
    
    // // 2. Navegar al inicio de sesión
    // this.router.navigate(['/inicio']);

    const loading = await this.loadingCtrl.create({
      message: 'Cargando, espere ...',
    });

    let idUsuario = localStorage.getItem("$idUsuario_") || "";  
    this.loginService.logoutUsuario(Number(idUsuario))
      .then(
        async (data: any) => {
          await loading.dismiss();

          console.log(data);


          localStorage.removeItem("$token_"); 
          localStorage.removeItem("$idUsuario_"); 

          this.showAlert("Mensaje", "Se ha cerrado sesión correctamente.");
          this.router.navigate(['/inicio']);
          
      },(error) =>{
        console.error(error);
        if(error.status==404){
          this.showAlert("Error", error.error.mensaje);
        }else{
          this.showAlert("Error", "Hubo un error al proceesar la solicitud. Inténtelo de nuevo.");
        }
        loading.dismiss();
      }
      )
      await loading.present();
  }

  async showAlert(titulo:string,mensaje:string) {
    const alert = await this.alertController.create({
      header: titulo,
      message: mensaje,
      buttons: ['OK'],
    });

    await alert.present();
  }

    ionViewDidEnter() {
    console.log("Carga inicial");
    this.getInvitados();
  }

  actualizaLista(){
    this.getInvitados();
  }

    async getInvitados(){
            this.invitados=null;
            this.listaPersonasFiltrada=null;
            //this.terminoBusqueda=''; 

    const loading = await this.loadingCtrl.create({
      message: 'Espere un momento, estamos procesando la información...',
    });

    this.invitadosService.getInvitados()
    .subscribe(
      async (data: any) => { 
        await loading.dismiss();      
          this.invitados=data.result;      
          //console.log(this.invitados);               
        },async (error) =>{
          console.log(error)  
          await loading.dismiss();           
        }
        )
        await loading.present();
  }

filtrarLista(event: any) {
  console.log(event);
  this.evento=event;
  // Si el evento no tiene valor, salimos
  if (!event || !event.detail || event.detail.value === undefined) {
    return; 
  }

  this.terminoBusqueda = event.detail.value.toLowerCase().trim();

  if (!this.terminoBusqueda) {
    // Si el campo está vacío, mostramos la lista completa
    this.listaPersonasFiltrada = [...this.invitados];
    return;
  }

  // Filtramos la lista original por el campo 'nombre' - CORREGIDO
  this.listaPersonasFiltrada = this.invitados.filter((invitado: any) => {
    return invitado.nombre.toLowerCase().includes(this.terminoBusqueda);
  });
}

async cambioEstatus(invitado:any){
  console.log(invitado);
  let estatus:number=0;
if(invitado.id_ingresado==1){
  estatus=2;
}else if(invitado.id_ingresado==2){
  estatus=1;
}else{
  estatus=0;
  this.showAlert("Error","Hubo un error al realizar la actualización, intente nuevamente.");
  this.getInvitados();
}

if(estatus!=0){
const loading = await this.loadingCtrl.create({
      message: 'Actualizando, espere ...',
    });

    this.invitadosService.actualizaEstatus(invitado.id_invitado, estatus)
      .then(
        async (data: any) => {
          await loading.dismiss();

          console.log(data);
          //this.showAlert("Mensaje", "Invitado actualizado correctamente.");
          this.getInvitados();

                      // Limpiar el searchbar
            if (this.searchBar) {
              this.searchBar.value = '';
            }

          
      },(error) =>{
        console.error(error);
        if(error.status==404){
          this.showAlert("Error", error.error.mensaje);
        }else{
          this.showAlert("Error", "Hubo un error al proceesar la solicitud. Inténtelo de nuevo.");
        }
        loading.dismiss();
      }
      )
      await loading.present();
}

}

}
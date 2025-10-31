import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms'; 
import { IonicModule, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonItem, IonButton, IonLabel, IonIcon } from '@ionic/angular'; // Asegúrate de importar todos los componentes Ionic usados
import { LoadingController, AlertController, IonRouterOutlet, Platform } from '@ionic/angular';
import { Login } from 'src/app/services/login';
@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  standalone: true, 
  imports: [
    IonicModule, 
    CommonModule, 
    ReactiveFormsModule // <-- ESENCIAL PARA EL FORMULARIO
  ]
})
export class InicioPage implements OnInit {

  loginForm: FormGroup;
  passwordPattern = /^.{3,}$/;
  terminoBusqueda: string = ''; 

  constructor(
    private fb: FormBuilder, 
    public alertController: AlertController,
    public loadingCtrl: LoadingController,
    public loginService: Login,
    private router: Router) {
    this.loginForm = this.fb.group({
      user: ['', Validators.required],
      password: ['', [
        Validators.required,
        Validators.pattern(this.passwordPattern)
      ]]
    });
  }

  ngOnInit() {
    this.loginForm.get('user')?.valueChanges.subscribe(value => {
      if (value) {
        this.loginForm.get('user')?.setValue(value.toUpperCase(), { emitEvent: false });
      }
    });
  }



  async login() {
    console.log(this.loginForm.value.user);
    console.log(this.loginForm.value.password);
    if (this.loginForm.valid) {
      
      // // La validación de formato se cumple aquí. 
      // // En una aplicación real, aquí llamarías a un servicio de autenticación.
      
      // console.log('Login exitoso. Redirigiendo a /home...');
      
      // // 3. Redirigir al usuario a la ruta 'home'
      // this.router.navigate(['/home']);

    const loading = await this.loadingCtrl.create({
      message: 'Cargando, espere ...',
    });

    this.loginService.loginUsuario(this.loginForm.value.user, this.loginForm.value.password)
      .then(
        async (data: any) => {
          await loading.dismiss();

          console.log(data);
          console.log(data.data.usuario.token);
          localStorage.setItem("$token_",data.data.usuario.token); 
          localStorage.setItem("$idUsuario_",data.data.usuario.id_usuario); 
          this.showAlert("Mensaje", "Acceso correcto.");
          this.router.navigate(['/home']);
          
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

      
    } else {
      console.log('Formulario inválido. Revise los campos.');
    }
  }

    async showAlert(titulo:string,mensaje:string) {
    const alert = await this.alertController.create({
      header: titulo,
      message: mensaje,
      buttons: ['OK'],
    });

    await alert.present();
  }
}
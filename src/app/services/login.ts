import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { conex } from './conex';

@Injectable({
  providedIn: 'root'
})
export class Login {
  datos:any={};

  constructor(
    public http: HttpClient
  ) { }

loginUsuario2(usuario: string, password: string) {
  

    this.datos = {
      "cuenta": usuario,
      "clave": password
    }

    const parsed = JSON.stringify(this.datos);

    return new Promise((resolve, reject) => {
      let url = conex.url + "authentication/login";
      this.http.post(url,parsed)
        .subscribe(response => {
          resolve(response);
        }, (error) => {
          console.error('Error en la solicitud HTTP:', error);
          reject(error);
        });
    });
  }

    loginUsuario(usuario: string, password: string) {

    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    this.datos = {
      "cuenta": usuario,
      "clave": password
    }

    const parsed = JSON.stringify(this.datos);

    let options = { headers: headers };
    return new Promise((resolve, reject) => {
      let url = conex.url + "authentication/login";
      this.http.post(url, parsed,options)
        .subscribe(response => {
          resolve(response);
        }, (error) => {
          reject(error);
        });
    });
  }

  logoutUsuario(idUsuario: number) {

    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    this.datos = {
      "idUsuario":idUsuario
    }

    const parsed = JSON.stringify(this.datos);

    let options = { headers: headers };
    return new Promise((resolve, reject) => {
      let url = conex.url + "authentication/Logout?idUsuario="+idUsuario;
      this.http.post(url,null,options)
        .subscribe(response => {
          resolve(response);
        }, (error) => {
          reject(error);
        });
    });
  }
  
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { conex } from './conex';

@Injectable({
  providedIn: 'root'
})


export class Invitados {

datos:any={};

  constructor(
    public http: HttpClient
  ) { }

  getInvitados() {
    let token = localStorage.getItem("$token_")!;
    //console.log(token)
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    let options = { headers: headers };
    let url = conex.url + "Catalogo/ListaInvitadosCheckIn";
    return this.http.get(url, options);
  }

    actualizaEstatus(idUsuario: number,estado: number) {

    let token = localStorage.getItem("$token_")!;
    //console.log(token)
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    this.datos = {
      "idInvitado":idUsuario,
      "estado":estado
    }

    const parsed = JSON.stringify(this.datos);

    let options = { headers: headers };
    return new Promise((resolve, reject) => {
      let url = conex.url + "Invitado/checkIn?idInvitado="+idUsuario+"&estado="+estado;
      this.http.post(url,null,options)
        .subscribe(response => {
          resolve(response);
        }, (error) => {
          reject(error);
        });
    });
  }
  
}

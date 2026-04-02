import { Injectable } from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Contact} from '../model/contact';

@Injectable({
  providedIn: 'root'
})
export class ContactService {

  constructor(private http: HttpClient) { }

  public sendContactRequest(file: File, contactData: Contact): Observable<any> {
    const formData: FormData = new FormData();
    formData.append('file', file);
    formData.append('contactData', JSON.stringify(contactData));

    return this.http.post(environment.restApiUrl + '/contact', formData);
  }
}

import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {User} from '../model/user';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {UploaderInfo} from '../model/uploaderInfo';
import {DatePipe} from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient, private datePipe: DatePipe) {
  }

  public loadCurrentUser(): Observable<User> {
    return this.http.get<User>(environment.restApiUrl + '/secured/user/current');
  }

  public loadAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(environment.restApiUrl + '/admin/user/all');
  }

  public updateUser(user: User): Observable<User> {
    return this.http.put<User>(environment.restApiUrl + '/admin/user/update', user);
  }

  public removeUser(user: User): Observable<boolean> {
    const data = {username: user.username};
    return this.http.delete<boolean>(environment.restApiUrl + '/admin/user/remove', {params: data});
  }

  public uploaders(start: Date, end: Date): Observable<UploaderInfo[]> {
    const params = new HttpParams()
      .append('startDate', this.datePipe.transform(start, 'dd.MM.yyyy'))
      .append('endDate', this.datePipe.transform(end, 'dd.MM.yyyy'));
    return this.http.get<UploaderInfo[]>(environment.restApiUrl + '/admin/user/uploaders', {params});
  }
}

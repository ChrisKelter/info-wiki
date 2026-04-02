import {Injectable} from '@angular/core';
import {FileModel} from '../model/fileModel';
import {Observable} from 'rxjs';
import {HttpClient, HttpEvent} from '@angular/common/http';
import {ApproveFiles} from '../model/approveFiles';
import {environment} from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FileService {

  constructor(private http: HttpClient) {
  }

  public createFile(file: File, name: string, folderId: number): Observable<HttpEvent<FileModel>> {
    const formData: FormData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('folderId', String(folderId));

    return this.http.post<FileModel>(environment.restApiUrl + '/secured/file/create', formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  public createMultipleFiles(files: File[], folderId: number): Observable<HttpEvent<FileModel[]>> {
    const formData: FormData = new FormData();
    formData.append('folderId', String(folderId));
    files.forEach(f => {
      formData.append('files[]', f);
    });

    return this.http.post<FileModel[]>(environment.restApiUrl + '/secured/file/multiple/create', formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  public updateFile(file: FileModel) {
    return this.http.put(environment.restApiUrl + '/admin/file/update/', file);
  }

  public removeFile(file: FileModel): Observable<boolean> {
    const data = {fileId: String(file.id)};
    return this.http.delete<boolean>(environment.restApiUrl + '/admin/file/remove', {params: data});
  }

  public loadNotApprovedFiles(): Observable<ApproveFiles[]> {
    return this.http.get<ApproveFiles[]>(environment.restApiUrl + '/admin/file/notApproved');
  }

  public loadNumberOfNotApprovedFiles(): Observable<number> {
    return this.http.get<number>(environment.restApiUrl + '/admin/file/notApproved/count');
  }

  public approveFiles(files: FileModel[]): Observable<boolean> {
    return this.http.put<boolean>(environment.restApiUrl + '/admin/files/approve', files);
  }

  public removeFiles(files: FileModel[]): Observable<boolean> {
    return this.http.put<boolean>(environment.restApiUrl + '/admin/files/remove', files);
  }
}

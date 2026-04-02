import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Folder} from '../model/folder';
import {Content} from '../model/content';
import {ContentType} from '../model/contentType';
import {FileModel} from '../model/fileModel';
import {map} from 'rxjs/operators';
import {environment} from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FolderService {

  constructor(private http: HttpClient) {
  }

  public loadContent(folderId: number): Observable<Content[]> {
    const params = {id: String(folderId)};
    return this.http.get<Content[]>(environment.restApiUrl + '/secured/content', {params}).pipe(map(data => {
      return data.sort((a, b) => {
        if (a.type > b.type) {
          return -1;
        }
        if (a.type < b.type) {
          return 1;
        }
        return 0;
      });
    }));
  }

  public loadRootContent(): Observable<Content[]> {
    return this.http.get<Content[]>(environment.restApiUrl + '/secured/content/root').pipe(map(data => {
      return data.sort((a, b) => {
        if (a.type > b.type) {
          return -1;
        }
        if (a.type < b.type) {
          return 1;
        }
        return 0;
      });
    }));
  }

  public loadRootFolders(): Observable<Folder[]> {
    return this.http.get<Folder[]>(environment.restApiUrl + '/secured/folder/root/all');
  }

  public loadFolder(folderId: number): Observable<Folder> {
    const data = {id: String(folderId)};
    return this.http.get<Folder>(environment.restApiUrl + '/secured/folder/', {params: data});
  }

  public loadBreadcrumb(folderID: number): Observable<Folder[]> {
    const data = {id: String(folderID)};
    return this.http.get<Folder[]>(environment.restApiUrl + '/secured/folder/breadcrumb', {params: data});
  }

  public createFolder(folder: Folder): Observable<Folder> {

    if (folder.parent) {
      const data = {parentId: String(folder.parent.id)};

      return this.http.post<Folder>(environment.restApiUrl + '/secured/folder/create', folder, {params: data});
    } else {
      return this.http.post<Folder>(environment.restApiUrl + '/secured/folder/root/create', folder);
    }
  }

  public updateFolder(folder: Folder): Observable<Folder> {
    return this.http.put<Folder>(environment.restApiUrl + '/admin/folder/update', folder);
  }

  public move(destination: number, folders: number[], files: number[]) {
    const formData: FormData = new FormData();
    formData.append('destination', String(destination));
    folders.forEach(f => {
      formData.append('folders', String(f));
    });
    files.forEach(f => {
      formData.append('files', String(f));
    });
    return this.http.post<Folder>(environment.restApiUrl + '/admin/folder/move', formData);
  }

  public removeFolder(folder: Folder): Observable<boolean> {
    const data = {folderId: String(folder.id)};
    return this.http.delete<boolean>(environment.restApiUrl + '/admin/folder/remove', {params: data});
  }

  public convertFolderToContent(folders: Folder[]): Array<Content> {
    const contents = new Array<Content>();
    folders.forEach(f => {
      const content = new Content();
      content.id = f.id;
      content.name = f.name;
      content.type = ContentType.FOLDER;
      contents.push(content);
    });
    return contents;
  }

  public convertFileToContent(files: FileModel[]): Array<Content> {
    const contents = new Array<Content>();
    files.forEach(f => {
      const content = new Content();
      content.id = f.id;
      content.name = f.name;
      content.type = ContentType.FILE;
      contents.push(content);
    });
    return contents;
  }
}

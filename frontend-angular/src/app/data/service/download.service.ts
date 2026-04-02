import {Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {Content} from '../model/content';
import {ContentType} from '../model/contentType';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class DownloadService {
  constructor() {
  }

  loadContent(content: Content) {
    if (content.downloadable) {
      if (content.type === ContentType.FILE) {
        this.loadFile(content.id);
      } else {
        this.loadFolder(content.id);
      }
    }
  }

  downloadSelected(contents: Content[]) {
    window.open(environment.restApiUrl + '/download/selectedContent?selectedContent=' + encodeURI(JSON.stringify(contents)));
  }

  download(id: number, type: string) {
    const url = environment.restApiUrl + '/download/' + type + '/' + id;
    const link = document.createElement('a');
    link.href = url;
    link.download = 'x';
    link.click();
  }

  public loadFile(id: number) {
    this.download(id, 'file');
  }

  public loadFolder(id: number) {
    this.download(id, 'folder');
  }
}

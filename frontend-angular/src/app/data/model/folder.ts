import {FileModel} from './fileModel';

export class Folder {
  id: number;
  name: string;
  folders: Folder[];
  files: FileModel[];
  parent: Folder;
}

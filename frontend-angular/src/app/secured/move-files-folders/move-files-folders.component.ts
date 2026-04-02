import {Component, Inject, OnInit} from '@angular/core';
import {FolderService} from '../../data/service/folder.service';
import {Folder} from '../../data/model/folder';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {Content} from '../../data/model/content';
import {ContentType} from '../../data/model/contentType';
import {FormControl} from '@angular/forms';
import {MatSnackBar} from '@angular/material/snack-bar';


@Component({
  selector: 'app-move-files-folders',
  templateUrl: './move-files-folders.component.html',
  styleUrls: ['./move-files-folders.component.css']
})
export class MoveFilesFoldersComponent implements OnInit {
  selectedFolders: Content[] = [];
  selectedFiles: Content[] = [];
  public formControl = new FormControl();
  folders: NestedFolder[];


  constructor(private folderService: FolderService,
              private snackBar: MatSnackBar,
              @Inject(MAT_DIALOG_DATA) private data: Content[],
              private dialogRef: MatDialogRef<MoveFilesFoldersComponent>) {
  }

  ngOnInit(): void {
    this.selectedFiles = this.data.filter(value => value.type === ContentType.FILE);
    this.selectedFolders = this.data.filter(value => value.type === ContentType.FOLDER);
    this.folderService.loadRootFolders().subscribe(folders => {
      this.folders = this.buildTree(folders);
    });
  }

  private buildTree(folders: Folder[], depth: number = 0, path = ''): NestedFolder[] {
    if (folders == null || folders.length < 1) {
      return [];
    }
    const list = [];
    folders
      .filter(folder => this.canMoveInto(folder))
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach(folder => {
        list.push(new NestedFolder(folder, depth, path));
        list.push(...this.buildTree(folder.folders, depth + 1, path + folder.name + '/'));
      });
    return list;
  }

  hasChild = (_: number, folder: Folder) => !!folder.folders && folder.folders.length > 0;

  // can only move into a folder if it is not the folder itself
  canMoveInto(into) {
    return this.selectedFolders.every(selected => selected.id !== into.id);
  }


  doMove() {
    if (this.formControl.value != null && this.formControl.value instanceof NestedFolder) {
      const destination = this.formControl.value.id;
      const folderIds = this.selectedFolders.map(value => value.id);
      const fileIds = this.selectedFiles.map(value => value.id);
      this.folderService.move(destination, folderIds, fileIds).subscribe(
        result => {
          this.snackBar.open('Erfolgreich verschoben', '', {duration: 5000});
          this.dialogRef.close(result);
        },
        error => {
          this.snackBar.open('Fehler beim verschieben', '', {duration: 5000});
          console.error(error);
          this.dialogRef.close();
        }
      );
    }
  }
}

class NestedFolder {
  id = this.folder.id;
  name = this.folder.name;
  fullname = this.path + this.folder.name;

  constructor(private folder: Folder, public depth: number, public path: string = '') {
  }
}

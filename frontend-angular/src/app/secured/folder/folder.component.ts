import {Component, OnInit, ViewChild} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {MatMenuTrigger} from '@angular/material/menu';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {UserService} from '../../data/service/user.service';
import {FolderService} from '../../data/service/folder.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Folder} from '../../data/model/folder';
import {CreateFolderComponent} from '../manageFolder/create-folder/create-folder.component';
import {AuthService} from '../../authentication/auth.service';
import {RenameFolderComponent} from '../manageFolder/rename-folder/rename-folder.component';
import {ConfirmDialogComponent} from '../../confirm-dialog/confirm-dialog.component';
import {CreateFileComponent} from '../manageFile/create-file/create-file.component';
import {Content} from '../../data/model/content';
import {ContentType} from '../../data/model/contentType';
import {DownloadService} from '../../data/service/download.service';
import {FileService} from '../../data/service/file.service';
import {FileModel} from '../../data/model/fileModel';
import {RenameFileComponent} from '../manageFile/rename-file/rename-file.component';
import {MoveFilesFoldersComponent} from '../move-files-folders/move-files-folders.component';
import {SelectionModel} from '@angular/cdk/collections';
import {ApproveFiles} from '../../data/model/approveFiles';

@Component({
  selector: 'app-folder',
  templateUrl: './folder.component.html',
  styleUrls: ['./folder.component.css']
})
export class FolderComponent implements OnInit {
  @ViewChild(MatSort, {static: false}) sort: MatSort;
  displayedColumns: string[] = ['select', 'id', 'name'];
  dataSource = new MatTableDataSource<Content>();
  folderId: number;
  folder: Folder;
  folders: Folder[];
  notFound = false;
  breadcrumb: Folder[] = new Array<Folder>();

  selectedItems = new SelectionModel<Content>(true, []);

  // context menu data
  @ViewChild(MatMenuTrigger, {static: true}) contextMenu: MatMenuTrigger;
  contextMenuPosition = {x: '0px', y: '0px'};

  constructor(private userService: UserService,
              private downloadService: DownloadService,
              private fileService: FileService,
              private router: Router,
              private folderService: FolderService,
              private route: ActivatedRoute,
              private matDialog: MatDialog,
              public authService: AuthService,
              private snackBar: MatSnackBar) {
    route.params.subscribe(val => {
      this.folderId = Number(this.route.snapshot.paramMap.get('id'));
      this.loadData();
    });
  }

  ngOnInit() {
  }

  loadData() {
    this.loadTableDataSource();
    this.loadFoldersAndBreadcrumb();
    this.selectedItems = new SelectionModel<Content>(true, []);
  }

  private loadTableDataSource() {
    if (this.folderId) {
      this.folderService.loadContent(this.folderId).subscribe(data => {
        if (data) {
          this.dataSource = new MatTableDataSource<Content>(data);
          this.dataSource.sort = this.sort;
        } else {
          this.handleFolderNotFound();
        }
      });
    } else {
      this.folderService.loadRootContent().subscribe(data => {
        if (data) {
          this.dataSource = new MatTableDataSource<Content>(data);
          this.dataSource.sort = this.sort;
        } else {
          this.handleFolderNotFound();
        }
      });
    }
  }

  private loadFoldersAndBreadcrumb() {
    if (this.folderId) {
      this.folderService.loadFolder(this.folderId).subscribe(data => {
        if (data) {
          this.folder = data;
          this.folders = data.folders;
        } else {
          this.handleFolderNotFound();
        }
      });

      this.folderService.loadBreadcrumb(this.folderId).subscribe(data => {
        this.breadcrumb = data;
      });
    } else {
      this.folderService.loadRootFolders().subscribe(data => {
        this.folder = null;

        if (data) {
          this.folders = data;
        } else {
          this.handleFolderNotFound();
        }
      });
    }
  }

  private handleFolderNotFound() {
    this.router.navigate(['/not-found']);
  }

  applyFilterGlobal(value: string) {
    this.dataSource.filter = value.trim().toUpperCase();
  }

  openCreateFolderDialog() {
    const dialogRef = this.matDialog.open(CreateFolderComponent, {
      height: 'auto',
      width: '400px',
      data: {
        parent: this.folder,
        folders: this.folders
      }
    });

    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.loadData();
      }
    });
  }

  openUploadFilesDialog() {
    const dialogRef = this.matDialog.open(CreateFileComponent, {
      width: '400px',
      height: 'auto',
      data: {
        folder: this.folder
      }
    });

    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.loadData();
      }
    });
  }

  openRenameFolderDialog(folder: Folder) {
    const dialogRef = this.matDialog.open(RenameFolderComponent, {
      height: 'auto',
      width: '400px',
      data: {
        folder,
        folders: this.folders
      }
    });

    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.loadData();
      }
    });
  }

  openRemoveFolderDialog(folder: Folder) {
    const data = {
      title: 'Ordner löschen',
      text: 'Wollen Sie den Ordner <i>' + folder.name + '</i> und alle darin enhaltenen Inhalte wirklich löschen?',
      agree: 'Löschen',
      cancel: 'Abbrechen'
    };

    const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
      height: 'auto',
      width: '400px',
      data
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.folderService.removeFolder(folder).subscribe(datas => {
          if (datas) {
            // correct
            this.snackBar.open('Der Ordner wurde erfolgreich gelöscht', '', {duration: 5000});
            this.loadData();
          } else {
            // fail
            this.snackBar.open('Fehler beim Löschen des Ordners', '', {duration: 5000});
          }
        });
      }
    });
  }

  openRenameFileDialog(file: FileModel) {
    const dialogRef = this.matDialog.open(RenameFileComponent, {
      height: 'auto',
      width: '400px',
      data: {
        files: this.folder.files,
        file
      }
    });

    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.loadData();
      }
    });
  }

  openRemoveFileDialog(file: FileModel) {
    const data = {
      title: 'Datei löschen',
      text: 'Wollen Sie die Datei <i>' + file.name + '</i> wirklich löschen?',
      agree: 'Löschen',
      cancel: 'Abbrechen'
    };

    const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
      height: 'auto',
      width: '400px',
      data
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.fileService.removeFile(file).subscribe(datas => {
          if (datas) {
            // correct
            this.snackBar.open('Die Datei wurde erfolgreich gelöscht', '', {duration: 5000});
            this.loadData();
          } else {
            // fail
            this.snackBar.open('Fehler beim Löschen der Datei', '', {duration: 5000});
          }
        });
      }
    });
  }

  onContextMenu(event: MouseEvent, element: Content) {
    event.preventDefault();
    if (element.downloadable || this.authService.isAdmin()) {
      this.contextMenuPosition.x = event.clientX + 'px';
      this.contextMenuPosition.y = event.clientY + 'px';
      this.contextMenu.menuData = {element};
      this.contextMenu.menu.focusFirstItem('mouse');
      this.contextMenu.openMenu();
    }
  }

  onContextMenuRename(content: Content) {
    switch (content.type) {
      case ContentType.FILE:
        if (this.folder) {
          const file = this.folder.files.find(f => f.id === content.id);
          this.openRenameFileDialog(file);
        }
        break;
      case ContentType.FOLDER:
        const folder = this.folders.find(f => f.id === content.id);
        this.openRenameFolderDialog(folder);
        break;
    }
  }

  onContextMenuRemove(content: Content) {
    switch (content.type) {
      case ContentType.FILE:
        if (this.folder) {
          const file = this.folder.files.find(f => f.id === content.id);
          this.openRemoveFileDialog(file);
        }
        break;
      case ContentType.FOLDER:
        const folder = this.folders.find(f => f.id === content.id);
        this.openRemoveFolderDialog(folder);
    }
  }

  onContextMenuApprove(content: Content) {
    const file = this.folder.files.find(f => f.id === content.id);
    const data = {
      title: 'Datei Akzeptieren',
      text: 'Wollen Sie die Datei <i>' + file.name + '</i> wirklich akzeptieren?',
      agree: 'Akzeptieren',
      cancel: 'Abbrechen'
    };

    const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
      height: 'auto',
      width: '400px',
      data
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        file.approved = true;
        this.fileService.updateFile(file).subscribe(update => {
          if (update) {
            this.snackBar.open('Datei erfolgreich akzeptiert', '', {duration: 5000});
            this.loadData();
          } else {
            this.snackBar.open('Fehler beim Akzeptieren der Datei', '', {duration: 5000});
          }
        });
      }
    });
  }

  doNavigate(content: Content) {
    if (content.type === ContentType.FILE) {
      this.doDownloadContent(content);
    } else if (content.type === ContentType.FOLDER) {
      return this.router.navigate(['/folder/' + content.id]);
    }
  }

  doDownloadContent(content: Content) {
    this.downloadService.loadContent(content);
  }

  onContextMenuMove(element: Content) {
    this.openMoveDialog([element]);
  }

  onMoveSelected() {
    this.openMoveDialog(this.selectedItems.selected);
  }

  private openMoveDialog(items: Content[]) {
    const dialogRef = this.matDialog.open(MoveFilesFoldersComponent, {
      height: 'auto',
      width: '800px',
      data: items
    });
    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.loadData();
      }
    });
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selectedItems.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selectedItems.clear() :
      this.dataSource.data.forEach(row => this.selectedItems.select(row));
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: Content): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selectedItems.isSelected(row) ? 'deselect' : 'select'} row ${row.id + 1}`;
  }

  selectChange(isSelected: boolean, element: Content) {
    if (isSelected) {
      this.selectedItems.selected.push(element);
    } else {
      const index = this.selectedItems.selected.indexOf(element);
      if (index > -1) {
        this.selectedItems.selected.splice(index, 1);
      }
    }
  }

  onDownloadSelected() {
    const items = this.selectedItems.selected.filter(content => content.downloadable);
    this.downloadService.downloadSelected(items);
  }
}

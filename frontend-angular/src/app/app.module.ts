import {BrowserModule} from '@angular/platform-browser';
import {NgModule} from '@angular/core';
import {AppComponent} from './app.component';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {LayoutModule} from '@angular/cdk/layout';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatButtonModule} from '@angular/material/button';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatIconModule} from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';
import {LoginComponent} from './login/login.component';
import {AppRoutingModule} from './app-routing.module';
import {HTTP_INTERCEPTORS, HttpClientModule} from '@angular/common/http';
import {MatCardModule} from '@angular/material/card';
import {MatInputModule} from '@angular/material/input';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {AuthGuard} from './authentication/auth.guard';
import {MatTableModule} from '@angular/material/table';
import {MatMenuModule} from '@angular/material/menu';
import {FolderComponent} from './secured/folder/folder.component';
import {BreadcrumbComponent} from './breadcrumb/breadcrumb.component';
import {AngularResizedEventModule} from 'angular-resize-event';
import {MatSortModule} from '@angular/material/sort';
import {MatDialogModule} from '@angular/material/dialog';
import {CreateFolderComponent} from './secured/manageFolder/create-folder/create-folder.component';
import {MatSnackBarModule} from '@angular/material/snack-bar';
import {RenameFolderComponent} from './secured/manageFolder/rename-folder/rename-folder.component';
import {ConfirmDialogComponent} from './confirm-dialog/confirm-dialog.component';
import {CreateFileComponent} from './secured/manageFile/create-file/create-file.component';
import {RenameFileComponent} from './secured/manageFile/rename-file/rename-file.component';
import {MaterialFileInputModule} from 'ngx-material-file-input';
import {MatTabsModule} from '@angular/material/tabs';
import {ApproveFilesComponent} from './secured/approve-files/approve-files.component';
import {UsersComponent} from './secured/users/users.component';
import {MatBadgeModule} from '@angular/material/badge';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {AccessDeniedComponent} from './error/access-denied/access-denied.component';
import {NotFoundComponent} from './error/not-found/not-found.component';
import {MatPaginatorModule} from '@angular/material/paginator';
import {UpdateUserDialogComponent} from './secured/users/update-user-dialog/update-user-dialog.component';
import {MatSelectModule} from '@angular/material/select';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {CookieInterceptor} from './authentication/cookie-interceptor';
import {MatChipsModule} from '@angular/material/chips';
import {ServiceWorkerModule} from '@angular/service-worker';
import {environment} from '../environments/environment';
import {MoveFilesFoldersComponent} from './secured/move-files-folders/move-files-folders.component';
import { MenuComponent } from './menu/menu.component';
import {FlexLayoutModule} from '@angular/flex-layout';
import { AuthHandlerComponent } from './auth-handler/auth-handler.component';
import {InjectableRxStompConfig, RxStompService, rxStompServiceFactory} from '@stomp/ng2-stompjs';
import {wikiRxStompConfig} from './wiki-stomp.config';
import { UploadersComponent } from './secured/uploaders/uploaders.component';
import {MatDatepickerModule} from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { DatePipe } from '@angular/common';
import {MatBottomSheetModule} from '@angular/material/bottom-sheet';
import { ContactComponent } from './contact/contact.component';
import {NgxCaptchaModule} from 'ngx-captcha';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    FolderComponent,
    BreadcrumbComponent,
    CreateFolderComponent,
    RenameFolderComponent,
    ConfirmDialogComponent,
    CreateFileComponent,
    RenameFileComponent,
    ApproveFilesComponent,
    UsersComponent,
    AccessDeniedComponent,
    NotFoundComponent,
    UpdateUserDialogComponent,
    MoveFilesFoldersComponent,
    MenuComponent,
    AuthHandlerComponent,
    UploadersComponent,
    ContactComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    LayoutModule,
    MatToolbarModule,
    MatButtonModule,
    MatSidenavModule,
    MatIconModule,
    MatListModule,
    AppRoutingModule,
    HttpClientModule,
    MatCardModule,
    MatInputModule,
    ReactiveFormsModule,
    MatTableModule,
    MatMenuModule,
    AngularResizedEventModule,
    MatSortModule,
    MatDialogModule,
    MatSnackBarModule,
    MaterialFileInputModule,
    MatTabsModule,
    MatBadgeModule,
    MatCheckboxModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatProgressBarModule,
    MatChipsModule,
    FlexLayoutModule,
    ServiceWorkerModule.register('ngsw-worker.js', {enabled: environment.production}),
    FormsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatBottomSheetModule,
    NgxCaptchaModule
  ],
  entryComponents: [
    CreateFolderComponent,
    RenameFolderComponent,
    ConfirmDialogComponent,
    CreateFileComponent,
    RenameFileComponent,
    UpdateUserDialogComponent
  ],
  providers: [
    AuthGuard,
    MatDatepickerModule,
    DatePipe,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: CookieInterceptor,
      multi: true
    },
    {
      provide: InjectableRxStompConfig,
      useValue: wikiRxStompConfig
    },
    {
      provide: RxStompService,
      useFactory: rxStompServiceFactory,
      deps: [InjectableRxStompConfig]
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
}

import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {LoginComponent} from './login/login.component';
import {AuthGuard} from './authentication/auth.guard';
import {FolderComponent} from './secured/folder/folder.component';
import {ApproveFilesComponent} from './secured/approve-files/approve-files.component';
import {UsersComponent} from './secured/users/users.component';
import {AccessDeniedComponent} from './error/access-denied/access-denied.component';
import {NotFoundComponent} from './error/not-found/not-found.component';
import {AuthHandlerComponent} from './auth-handler/auth-handler.component';
import {UploadersComponent} from './secured/uploaders/uploaders.component';

const routes: Routes = [
  {path: '', component: FolderComponent, canActivate: [AuthGuard]},
  {path: 'authHandler', component: AuthHandlerComponent},
  {path: 'login', component: LoginComponent},
  {path: 'home', component: FolderComponent, canActivate: [AuthGuard]},
  {path: 'folder', component: FolderComponent, canActivate: [AuthGuard]},
  {path: 'folder/:id', component: FolderComponent, canActivate: [AuthGuard]},
  {path: 'approve', component: ApproveFilesComponent, canActivate: [AuthGuard], data: {allowedRoles: ['ADMIN']}},
  {path: 'manage-users', component: UsersComponent, canActivate: [AuthGuard], data: {allowedRoles: ['ADMIN']}},
  {path: 'uploaders', component: UploadersComponent, canActivate: [AuthGuard], data: {allowedRoles: ['ADMIN']}},
  {path: 'access-denied', component: AccessDeniedComponent},
  {path: 'not-found', component: NotFoundComponent},
  {path: '**', redirectTo: 'not-found'}  // all paths which are not defined redirect to not found page

];

@NgModule({
  declarations: [],
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}

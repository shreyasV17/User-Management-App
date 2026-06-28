import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserListComponent } from './user-list/user-list.component';
import { UserFormComponent } from './user-form/user-form.component';
import { FilterPopupComponent } from './filter-popup/filter-popup.component';



@NgModule({
  declarations: [
    UserListComponent,
    UserFormComponent,
    FilterPopupComponent
  ],
  imports: [
    CommonModule
  ]
})
export class UsersModule { }

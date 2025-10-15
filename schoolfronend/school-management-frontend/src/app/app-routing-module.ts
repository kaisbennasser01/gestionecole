import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SchoolList } from './school-list/school-list';
import { SchoolForm } from './school-form/school-form';

const routes: Routes = [
    { path: '', redirectTo: '/schools', pathMatch: 'full' },

    { path: 'schools', component: SchoolList },

  { path: '', component: SchoolList},
  { path: 'add', component: SchoolForm },
  { path: 'edit/:nomEcoleFr', component: SchoolForm },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
import { NgModule, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule ,ReactiveFormsModule } from '@angular/forms';
import { SchoolForm } from "./school-form/school-form";

@NgModule({
  declarations: [
    App
  ],
  imports: [CommonModule,RouterModule,
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    SchoolForm,ReactiveFormsModule,HttpClientModule
],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection()
  ],
  bootstrap: [App]
})
export class AppModule { }

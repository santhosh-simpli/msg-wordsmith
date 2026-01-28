import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { HomeComponent } from './home.component';
import { ShlokaPageComponent } from './shloka-page.component';

const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'shloka', component: ShlokaPageComponent }
];

@NgModule({
    declarations: [AppComponent, HomeComponent, ShlokaPageComponent],
    imports: [BrowserModule, FormsModule, HttpClientModule, RouterModule.forRoot(routes)],
    bootstrap: [AppComponent]
})
export class AppModule { }

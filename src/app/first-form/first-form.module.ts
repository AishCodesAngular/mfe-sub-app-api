import { NgModule, Injector, DoBootstrap } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { FirstFormComponent } from '../first-form/first-form.component';

@NgModule({
  declarations: [
    FirstFormComponent,
  ],
  imports: [
    BrowserModule,
    ReactiveFormsModule,
    HttpClientModule
  ],
})
export class FirstFormModule  {
  constructor(private injector: Injector) {}

  ngDoBootstrap(): void {
    const elementName = 'first-management-mfe';
    
    // Check if already defined to avoid the error you mentioned
    if (!customElements.get(elementName)) {
      const element = createCustomElement(FirstFormComponent, {
        injector: this.injector
      });
      customElements.define(elementName, element);
      console.log(`${elementName} custom element defined successfully`);
    } else {
      console.log(`${elementName} already defined`);
    }
  }
}
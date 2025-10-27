import { NgModule, Injector, DoBootstrap } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { CommonModule } from '@angular/common';

import { AppComponent } from './app.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    ReactiveFormsModule,
    HttpClientModule,
  ],
  providers: [
    provideAnimationsAsync()
  ],
  bootstrap: []  // 👈 empty bootstrap
})
export class AppModule {
  constructor(private injector: Injector) {}

  // ngDoBootstrap(): void {
  //   const elementName = 'test-management-mfe';
    
  //   // Check if already defined to avoid the error you mentioned
  //   if (!customElements.get(elementName)) {
  //     const element = createCustomElement(AppComponent, {
  //       injector: this.injector
  //     });
  //     customElements.define(elementName, element);
  //     console.log(`${elementName} custom element defined successfully`);
  //   } else {
  //     console.log(`${elementName} already defined`);
  //   }
  // }

  async ngDoBootstrap(): Promise<void> {
    // Register MFE 1 (first-form)
    await this.defineMfe('first-management-mfe', () => 
      import('./first-form/first-form.module').then(m => m.FirstFormModule)
    );

    // Register MFE 2 (second-form)
    await this.defineMfe('second-management-mfe', () => 
      import('./second-form/second-form.module').then(m => m.SecondFormModule)
    );
  }

  private async defineMfe(tag: string, loader: () => Promise<any>) {
    if (!customElements.get(tag)) {
      const component = await loader();
      const element = createCustomElement(component, { injector: this.injector });
      customElements.define(tag, element);
      console.log(`✅ ${tag} defined`);
    } else {
      console.log(`ℹ️ ${tag} already defined`);
    }
  }
}
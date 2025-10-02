import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private loading = signal<boolean>(false);
  private loadingMessage = signal<string>('Loading...');

  isLoading = this.loading.asReadonly();
  message = this.loadingMessage.asReadonly();

  show(message = 'Loading...') {
    this.loadingMessage.set(message);
    this.loading.set(true);
  }

  hide() {
    this.loading.set(false);
  }
}

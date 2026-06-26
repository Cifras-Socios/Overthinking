import { Injectable, computed, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class PlanService {
  private readonly auth = inject(AuthService);

  readonly isPremium = computed(() => this.auth.currentUser()?.plan === 'premium');
  readonly isFreePlan = computed(() => !this.isPremium());

  canAddTask(activeCount: number): boolean {
    return this.isPremium() || activeCount < 25;
  }

  canAddProject(count: number): boolean {
    return this.isPremium() || count < 1;
  }

  canAddCanvas(count: number): boolean {
    return this.isPremium() || count < 1;
  }

  get canUseAudio(): boolean {
    return this.isPremium();
  }

  get canSync(): boolean {
    return this.isPremium();
  }
}


import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, OnInit, ViewChild, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { interval, Observable } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {

  @ViewChild('menuToggle') menuToggle!: ElementRef<HTMLInputElement>;
  @ViewChild('menuContainer') menuContainer!: ElementRef;

  protected readonly isLoggedIn;
  readonly unreadCount$: Observable<number>;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly notificationService: NotificationService,
    private readonly destroyRef: DestroyRef
  ) {
    this.isLoggedIn = this.authService.isLoggedIn;
    this.unreadCount$ = this.notificationService.unreadCount$;

    effect((onCleanup) => {
      if (this.isLoggedIn() === true) {
        this.notificationService.connectToStream();

        onCleanup(() => {
          this.notificationService.disconnectFromStream();
        });
      } else {
        this.notificationService.disconnectFromStream();
        this.notificationService.clearUnreadCount();
      }
    });
  }

  ngOnInit(): void {
    if (this.isLoggedIn()) {
      this.notificationService.refreshUnreadCount();
    }

    interval(30_000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.isLoggedIn()) {
          this.notificationService.refreshUnreadCount();
        }
      });
  }

  ngAfterViewInit(): void {
    document.addEventListener('click', this.handleClickOutside);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.handleClickOutside);
  }

  handleClickOutside = (event: MouseEvent): void => {
    const toggle = this.menuToggle?.nativeElement;
    const container = this.menuContainer?.nativeElement;

    if (
      toggle?.checked &&
      container &&
      !container.contains(event.target as Node)
    ) {
      toggle.checked = false;
    }
  };

  toggleMenu(menuToggle: HTMLInputElement): void {
    menuToggle.checked = !menuToggle.checked;
  }

  logout(): void {
    this.notificationService.clearUnreadCount();
    this.authService.logout();
    this.router.navigate(['/connexion']);
  }
}

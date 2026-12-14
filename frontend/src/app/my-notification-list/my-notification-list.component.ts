
import { Component, DestroyRef, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { UserNotification } from '../models/user-notification';
import { NotificationService } from '../services/notification.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-my-notification-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './my-notification-list.component.html',
  styleUrl: './my-notification-list.component.css'
})
export class MyNotificationListComponent implements OnInit {

  notifications: UserNotification[] = [];

  isLoading = true;
  isMarkingAll = false;
  processingNotificationId: number | null = null;

  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly notificationService: NotificationService,
    private readonly destroyRef: DestroyRef
  ) { }

  ngOnInit(): void {
    this.loadNotifications();

    this.notificationService.notificationsUpdated$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadNotifications();
      });
  }


  loadNotifications(): void {
    this.errorMessage = '';

    this.notificationService.getMyNotifications().subscribe({
      next: notifications => {
        this.notifications = notifications;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les notifications';
        this.isLoading = false;
      }
    });
  }


  markAsRead(notification: UserNotification): void {
    if (notification.seen || this.processingNotificationId !== null) {
      return;
    }

    this.processingNotificationId = notification.id;
    this.errorMessage = '';
    this.successMessage = '';

    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        notification.seen = true;
        this.processingNotificationId = null;
        this.successMessage = 'Notification marquée comme lue.';
        this.notificationService.refreshUnreadCount();
      },
      error: () => {
        this.errorMessage = 'Impossible de marquer cette notification comme lue.';
        this.processingNotificationId = null;
      }
    });
  }

  markAllAsRead(): void {
    if (this.isMarkingAll || !this.hasUnreadNotifications) {
      return;
    }

    this.isMarkingAll = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map(notification => ({
          ...notification,
          seen: true
        }));

        this.isMarkingAll = false;
        this.successMessage = 'Toutes les notifications ont été marquées comme lues.';
        this.notificationService.refreshUnreadCount();
      },
      error: () => {
        this.errorMessage = 'Impossible de marquer toutes les notifications comme lues.';
        this.isMarkingAll = false;
      }
    });
  }

  get hasUnreadNotifications(): boolean {
    return this.notifications.some(notification => !notification.seen);
  }
}


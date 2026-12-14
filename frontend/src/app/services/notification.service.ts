
import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { UserNotification } from '../models/user-notification';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private readonly unreadCountSubject = new BehaviorSubject<number>(0);

  readonly unreadCount$ = this.unreadCountSubject.asObservable();

  private eventSource: EventSource | null = null;

  private readonly notificationsUpdatedSubject = new Subject<void>();

  readonly notificationsUpdated$ = this.notificationsUpdatedSubject.asObservable();

  constructor(
    private readonly http: HttpClient,
    private readonly ngZone: NgZone
  ) { }

  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(
      '/api/notifications/unread-count',
      { withCredentials: true }
    );
  }

  refreshUnreadCount(): void {
    this.getUnreadCount().subscribe({
      next: response => {
        this.unreadCountSubject.next(response.count);
      },
      error: error => {
        console.error('Erreur chargement notifications', error);
      }
    });
  }

  clearUnreadCount(): void {
    this.unreadCountSubject.next(0);
  }

  connectToStream(): void {
    if (this.eventSource !== null) {
      return;
    }

    const source = new EventSource(
      '/api/notifications/stream',
      { withCredentials: true }
    );

    this.eventSource = source;

    source.onopen = () => {
      this.ngZone.run(() => {
        this.refreshUnreadCount();
      });
    };


    source.addEventListener('notification', () => {
      this.ngZone.run(() => {
        this.refreshUnreadCount();
        this.notificationsUpdatedSubject.next();
      });
    });

  }

  disconnectFromStream(): void {
    this.eventSource?.close();
    this.eventSource = null;
  }


  getMyNotifications(): Observable<UserNotification[]> {
    return this.http.get<UserNotification[]>(
      '/api/notifications',
      { withCredentials: true }
    );
  }

  markAsRead(notificationId: number): Observable<void> {
    return this.http.patch<void>(
      `/api/notifications/${notificationId}/read`,
      {},
      { withCredentials: true }
    );
  }

  markAllAsRead(): Observable<void> {
    return this.http.patch<void>(
      '/api/notifications/read-all',
      {},
      { withCredentials: true }
    );
  }

}

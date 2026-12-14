
import {
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  Output,
  ViewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  FullCalendarComponent,
  FullCalendarModule
} from '@fullcalendar/angular';

import {
  CalendarOptions,
  DateSelectArg,
  DatesSetArg,
  EventInput
} from '@fullcalendar/core';

import frLocale from '@fullcalendar/core/locales/fr';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin, {
  DateClickArg
} from '@fullcalendar/interaction';

import { forkJoin, Subscription } from 'rxjs';

import { ReservationService } from '../../services/reservation.service';
import { AvailableSlot } from '../../models/available-slot';
import { ReservationSlotSelection } from '../../models/reservation-slot-selection';

@Component({
  selector: 'app-availability-calendar',
  standalone: true,
  imports: [FullCalendarModule],
  templateUrl: './availability-calendar.component.html',
  styleUrl: './availability-calendar.component.css'
})
export class AvailabilityCalendarComponent {

  @Input({ required: true }) stationId!: number;

  @Output() slotSelected =
    new EventEmitter<ReservationSlotSelection | null>();

  @ViewChild(FullCalendarComponent)
  calendarComponent?: FullCalendarComponent;

  isLoading = false;
  errorMessage = '';

  private readonly availableSlots = new Set<string>();
  private weekSubscription?: Subscription;
  private selectionStart: Date | null = null;
  private readonly selectedSlots = new Set<string>();
  private availabilityEvents: EventInput[] = [];

  calendarOptions: CalendarOptions = {
    plugins: [timeGridPlugin, interactionPlugin],

    initialView: 'timeGridWeek',
    locale: frLocale,
    firstDay: 1,
    timeZone: 'local',

    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: ''
    },

    allDaySlot: false,
    slotMinTime: '00:00:00',
    slotMaxTime: '24:00:00',
    scrollTime: '08:00:00',

    slotDuration: '00:30:00',
    snapDuration: '00:30:00',

    selectable: false,
    selectMirror: true,
    unselectAuto: false,

    selectAllow: info =>
      this.isRangeAvailable(info.start, info.end),

    select: info => this.onSelect(info),

    dateClick: info => this.onDateClick(info),

    datesSet: info => {
      setTimeout(() => this.loadWeek(info), 0);
    },

    validRange: {
      start: this.formatDate(new Date())
    },

    nowIndicator: true,
    height: 'auto',
    events: []
  };

  constructor(
    private readonly reservationService: ReservationService,
    private readonly destroyRef: DestroyRef
  ) { }

  private loadWeek(info: DatesSetArg): void {
    // Annule le chargement de la semaine précédente.
    this.weekSubscription?.unsubscribe();

    this.isLoading = true;
    this.errorMessage = '';
    this.availableSlots.clear();
    this.slotSelected.emit(null);
    this.availabilityEvents = [];
    this.calendarComponent?.getApi().unselect();

    const dates: string[] = [];
    const current = new Date(info.start);

    while (current < info.end) {
      dates.push(this.formatDate(current));
      current.setDate(current.getDate() + 1);
    }

    const requests = dates.map(date =>
      this.reservationService.getAvailableSlots(
        this.stationId,
        date
      )
    );

    this.weekSubscription = forkJoin(requests)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: results => {
          const events: EventInput[] = [];

          dates.forEach((date, index) => {
            const slots: AvailableSlot[] = results[index];

            slots.forEach(slot => {
              const startTime = slot.startTime.slice(0, 5);
              const endTime = slot.endTime.slice(0, 5);

              this.availableSlots.add(
                `${date}T${startTime}`
              );

              events.push({
                start: `${date}T${startTime}:00`,
                end: `${date}T${endTime}:00`,
                display: 'background',
                backgroundColor: 'white'
              });
            });
          });

          this.availabilityEvents = events;
          this.updateCalendarEvents();

          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage =
            'Impossible de récupérer les disponibilités';
        }
      });
  }

  private isRangeAvailable(
    start: Date,
    end: Date
  ): boolean {

    if (this.isLoading || this.errorMessage) {
      return false;
    }

    if (start <= new Date() || start >= end) {
      return false;
    }

    // Une réservation doit commencer et finir le même jour.
    if (
      this.formatDate(start) !==
      this.formatDate(new Date(end.getTime() - 1))
    ) {
      return false;
    }

    // Vérifie que la durée correspond à des tranches de 30 min.
    const duration = end.getTime() - start.getTime();
    const halfHour = 30 * 60 * 1000;

    if (duration % halfHour !== 0) {
      return false;
    }

    const current = new Date(start);

    while (current < end) {
      const key =
        `${this.formatDate(current)}T${this.formatTime(current)}`;

      if (!this.availableSlots.has(key)) {
        return false;
      }

      current.setMinutes(current.getMinutes() + 30);
    }

    return true;
  }

  private onSelect(info: DateSelectArg): void {
    if (!this.isRangeAvailable(info.start, info.end)) {
      return;
    }

    this.emitSelection(info.start, info.end);
  }


  private onDateClick(info: DateClickArg): void {
    const clickedStart = info.date;
    const clickedEnd = new Date(clickedStart.getTime() + 30 * 60 * 1000);
    const key = `${this.formatDate(clickedStart)}T${this.formatTime(clickedStart)}`;

    if (!this.isRangeAvailable(clickedStart, clickedEnd)) {
      return;
    }

    const slots = [...this.selectedSlots].sort();

    // Première sélection ou clic sur une autre journée.
    if (
      slots.length === 0 ||
      this.formatDate(clickedStart) !== slots[0].slice(0, 10)
    ) {
      this.selectedSlots.clear();
      this.selectedSlots.add(key);
    } else if (this.selectedSlots.has(key)) {

      // Retirer une extrémité de la sélection.
      if (key === slots[0] || key === slots[slots.length - 1]) {
        this.selectedSlots.delete(key);
      } else {
        // Clic au milieu : recommencer une sélection.
        this.selectedSlots.clear();
        this.selectedSlots.add(key);
      }

    } else {
      const first = new Date(`${slots[0]}:00`);
      const last = new Date(`${slots[slots.length - 1]}:00`);

      const before = new Date(first.getTime() - 30 * 60 * 1000);
      const after = new Date(last.getTime() + 30 * 60 * 1000);

      // Étendre uniquement si le créneau est adjacent.
      if (
        clickedStart.getTime() === before.getTime() ||
        clickedStart.getTime() === after.getTime()
      ) {
        this.selectedSlots.add(key);
      } else {
        // Créneau éloigné : nouvelle sélection.
        this.selectedSlots.clear();
        this.selectedSlots.add(key);
      }
    }

    this.updateCalendarEvents();
    this.updateSelection();
  }


  clearSelection(): void {
    this.selectedSlots.clear();
    this.updateCalendarEvents();
    this.slotSelected.emit(null);
  }

  private emitSelection(start: Date, end: Date): void {
    this.slotSelected.emit({
      startDateTime: this.formatDateTime(start),
      endDateTime: this.formatDateTime(end)
    });
  }

  private formatDateTime(date: Date): string {
    return `${this.formatDate(date)}T${this.formatTime(date)}:00`;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private formatTime(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
  }


  private updateCalendarEvents(): void {
    const events: EventInput[] = [...this.availabilityEvents];

    const slots = [...this.selectedSlots].sort();

    if (slots.length > 0) {
      const start = new Date(`${slots[0]}:00`);
      const end = new Date(
        new Date(`${slots[slots.length - 1]}:00`).getTime()
        + 30 * 60 * 1000
      );

      // N'afficher un bloc que pour une plage valide et continue.
      if (
        this.isRangeAvailable(start, end) &&
        slots.length * 30 * 60 * 1000 ===
        end.getTime() - start.getTime()
      ) {
        events.push({
          start: this.formatDateTime(start),
          end: this.formatDateTime(end),
          display: 'block',
          backgroundColor: 'var(--primary)',
          borderColor: 'var(--primary)',
          textColor: 'white'
        });
      }
    }

    this.calendarOptions = {
      ...this.calendarOptions,
      events
    };
  }


  private updateSelection(): void {
    const slots = [...this.selectedSlots].sort();

    if (slots.length === 0) {
      this.slotSelected.emit(null);
      return;
    }

    const start = new Date(`${slots[0]}:00`);
    const end = new Date(
      new Date(`${slots[slots.length - 1]}:00`).getTime()
      + 30 * 60 * 1000
    );

    // Les cases doivent former une plage continue sur une seule journée.
    if (
      !this.isRangeAvailable(start, end)
      || slots.length * 30 * 60 * 1000 !== end.getTime() - start.getTime()
    ) {
      this.slotSelected.emit(null);
      return;
    }

    this.slotSelected.emit({
      startDateTime: this.formatDateTime(start),
      endDateTime: this.formatDateTime(end)
    });
  }
}

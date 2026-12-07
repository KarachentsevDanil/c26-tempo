import { repo, subscriptions } from './service';

// Скасування запису на групове заняття клієнтом.
//
// Маршрут POST /bookings/:id/cancel (routes.ts) повертає клієнту те,
// що повертає cancelBooking, без змін.
//
// repo.getBooking кидає BookingNotFoundError, якщо запису немає.
// repo.markCancelled кидає BookingAlreadyCancelledError, якщо запис уже
// скасовано: повторне скасування нічого не змінює.
//
// Візит на абонемент повертає subscriptions.returnVisit. Заняття
// скасовує клуб в адмінці (статус cancelled_by_club), цей модуль статус
// заняття не змінює.
// Типи запису й заняття — у service.ts.

export async function cancelBooking(id: string, now: Date) {
  const booking = await repo.getBooking(id);
  const hoursBefore = (booking.startsAt.getTime() - now.getTime()) / 3_600_000;
  const refund = hoursBefore > 12;
  await repo.markCancelled(id, now);
  if (refund) {
    await subscriptions.returnVisit(booking.subscriptionId);
  }
  return { cancelled: true, refundedVisit: refund };
}

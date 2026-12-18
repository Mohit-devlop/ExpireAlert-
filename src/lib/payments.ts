export function advanceNextPaymentDate(
  currentDate: Date,
  frequency: string,
  customIntervalDays?: number | null
): Date {
  const next = new Date(currentDate);
  switch (frequency) {
    case "DAILY":
      next.setUTCDate(next.getUTCDate() + 1);
      break;
    case "WEEKLY":
      next.setUTCDate(next.getUTCDate() + 7);
      break;
    case "MONTHLY":
      next.setUTCMonth(next.getUTCMonth() + 1);
      break;
    case "QUARTERLY":
      next.setUTCMonth(next.getUTCMonth() + 3);
      break;
    case "HALF_YEARLY":
      next.setUTCMonth(next.getUTCMonth() + 6);
      break;
    case "YEARLY":
      next.setUTCFullYear(next.getUTCFullYear() + 1);
      break;
    case "CUSTOM":
      next.setUTCDate(next.getUTCDate() + Math.max(1, customIntervalDays || 30));
      break;
    default:
      next.setUTCMonth(next.getUTCMonth() + 1);
  }
  return next;
}

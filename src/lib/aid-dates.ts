/** Date math for the "check your dates" box on the disbursement and refund pages. Whole days only, in UTC, so no time zone can move a date. */
const DAY = 864e5;
/** 34 CFR 668.164(i)(1)(i): credit-hour programs with terms of about the same length. */
const DAYS_BEFORE_CLASSES = 10;
/** 34 CFR 668.164(h)(2)(ii): the credit balance was there on or before the first day of class. */
const DAYS_TO_PAY_REFUND = 14;

export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/** Returns null until the box holds a full, sensible date. */
export function aidDates(firstDay: string): { earliest: string; refundBy: string } | null {
  if (!/^20\d\d-\d\d-\d\d$/.test(firstDay)) return null;
  const t = Date.parse(`${firstDay}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== firstDay) return null;
  const add = (n: number) => new Date(t + n * DAY).toISOString().slice(0, 10);
  return { earliest: add(-DAYS_BEFORE_CLASSES), refundBy: add(DAYS_TO_PAY_REFUND) };
}

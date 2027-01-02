import { useEffect, useState } from "react";
import { aidDates, longDate } from "@/lib/aid-dates";
import { countTool } from "@/lib/siteAnalytics";

/** Type the first day of classes, see the two federal dates that follow from it. Nothing is saved or sent. */
export function AidDateCheck() {
  const [firstDay, setFirstDay] = useState("");
  const dates = aidDates(firstDay);
  const answered = Boolean(dates);
  useEffect(() => {
    if (answered) countTool("date_check");
  }, [answered]);
  return (
    <section
      className="mt-8 rounded-lg border border-[#7c8698] px-6 py-5"
      aria-labelledby="your-dates"
    >
      <h2 id="your-dates" className="text-xl">
        Check your dates
      </h2>
      <label htmlFor="first-day" className="mt-3 block font-semibold">
        What is your first day of classes?
      </label>
      <input
        id="first-day"
        type="date"
        min="2020-01-01"
        max="2099-12-31"
        value={firstDay}
        onChange={(e) => setFirstDay(e.target.value)}
        aria-describedby="dates-note"
        className="mt-2 min-h-12 w-full max-w-[260px] rounded-md border border-[#7c8698] bg-background px-3 text-[17px] outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary"
      />
      <div aria-live="polite">
        {dates && (
          <dl className="mt-5 space-y-4">
            <div>
              <dt>Earliest your school can pay federal aid</dt>
              <dd className="text-xl font-semibold">{longDate(dates.earliest)}</dd>
            </div>
            <div>
              <dt>If extra aid is on your account by the first day, your school must pay you by</dt>
              <dd className="text-xl font-semibold">{longDate(dates.refundBy)}</dd>
            </div>
          </dl>
        )}
      </div>
      <p id="dates-note" className="mt-4 text-[15px] leading-6 text-muted-foreground">
        For schools with terms of about the same length. Your school can pay aid later than the
        earliest date. Your date stays on this page.
      </p>
    </section>
  );
}

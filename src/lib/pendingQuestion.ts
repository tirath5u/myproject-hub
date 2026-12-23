/** Carries a question from the main page to Query Reg without putting it in the address. */
const KEY = "ask-regs-question";
export function holdQuestion(q: string) {
  try { sessionStorage.setItem(KEY, q.slice(0, 500)); } catch { /* storage unavailable */ }
}
export function takeQuestion(): string {
  try {
    const q = sessionStorage.getItem(KEY) ?? "";
    sessionStorage.removeItem(KEY);
    return q;
  } catch { return ""; }
}

/** Ed answers one topic: smaller yearly loan limits when a student takes fewer credits. */
export function isForEd(q: string): boolean {
  return /schedule of reductions|\bsor\b|(less than|below|not|under) (full|half)[\s-]?time|\b\d+(\.\d+)? credits?\b|fewer (credits|classes)|reduced? .*(loan|limit)|(loan|limit).* reduc/i.test(q)
    && !/pell|r2t4|return of|satisfactory|\bsap\b|work[\s-]?study|campus.based/i.test(q);
}

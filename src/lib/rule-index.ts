// Word search over official sections. Pure functions, shared by the build script and the server.
export type RuleSource = { kind: "handbook" | "cfr" | "faq"; label: string; url: string };
/** d: [source number, heading, length in words, CFR paragraph letter or ""]; p: word -> "section gap.count" pairs. */
export type RuleIndex = { built: string; award_year: string; sources: RuleSource[]; d: [number, string, number, string][]; p: Record<string, string> };

const SKIP = new Set("a an the of to in on for and or is are was be been what how does do did when who which why with by from about this that it its i my me we our you your can could should would will may must not no any all each if at into also only have has had many much new after count say find still available school schools student students there their they than then them such as".split(" "));
const stem = (w: string) => { const s = w.replace(/(ations|ation|ions|ion|ings|ing|ments|ment|ed|es|s)$/, ""); return s.length >= 3 ? s : w; };
export function words(s: string): string[] {
  const t = s.toLowerCase()
    .replace(/less[- ]than[- ]full[- ]time/g, "lessthanfulltime").replace(/half[- ]time/g, "halftime").replace(/full[- ]time/g, "fulltime")
    .replace(/non[- ]?federal/g, "nonfederal").replace(/(\d),(\d)/g, "$1$2");
  return (t.match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 1 && !SKIP.has(w)).map(stem);
}

/** Everyday words, and the words the official text uses for the same idea. */
const ALSO: [RegExp, string][] = [
  [/\b(coa|cost of attendance)\b[^?]*\b(increas\w*|rais\w*|adjust\w*|chang\w*)\b|\b(increas\w*|rais\w*|adjust\w*)\b[^?]*\b(coa|cost of attendance)\b/i, "adjustments special circumstances professional judgment cost of attendance"],
  [/^\s*what is (a )?(direct )?loan origination\s*\??$/i, "origination overview direct loan"],
  [/\bwhen (does|will|did)\b[^?]*\bfafsa\b[^?]*\b(open|come out|available|start)\w*\b/i, "deadlines application processing cycle fafsa form opening october"],
  [/^\s*when (is|are|will) (my|the|a) (student )?loans? (be )?(disbursed|paid( out)?|released)\s*\??$/i, "direct loan disbursement requirements timing of disbursements"],
  [/\bhow (fast|soon|quickly)\b[^?]*\bschools?\b[^?]*\brefund me\b/i, "title iv credit balances pay student 14 days"],
  [/\b(decline|turn down|cancel|reject)\b[^?]*\b(part of|some of|all of)?\s*(my|a|the) (student )?loans?\b/i, "direct loan teach grant notification right to cancel loan disbursement"],
  [/\bhigh school students?\b|\bstill in high school\b/i, "elementary or secondary enrollment prohibition"],
  [/\bhow much can (my |the |a )?parents? borrow\b|\bparent plus\b[^?]*\b(max\w*|annual limit|limit)\b/i, "annual loan limits direct plus loans parent borrowers"],
  [/^\s*what (is|are) the (annual )?(grad|graduate)( student| school)? loan limits?\s*\??$/i, "annual loan limit graduate professional students"],
  [/\b(aid|loans?)\b[^?]*\bfor (a |my )?(phd|ph\.d\.?|doctorate|doctoral|masters?|master's)( degree| program)?\s*\??$/i, "annual loan limit graduate professional students"],
  [/\borphan\b|^\s*what if i have (a child|kids|children)\s*\??$/i, "student personal circumstances independent orphan dependents"],
  [/\b(last|prior|previous) year'?s?\b[^?]*\b(balance|bill|charges)\b/i, "paying prior-year charges"],
  [/\bhow\b[^?]*\b(r2t4|return of title iv( funds)?)\b[^?]*\bcalculated\b/i, "steps in a return of title iv aid calculation"],
  [/\bconsolidat\w*\b[^?]*\bparent plus\b|\bparent plus\b[^?]*\bconsolidat\w*\b/i, "consolidation loans eligible for consolidation"],
  [/\badd (a|another) (school|college)\b[^?]*\bfafsa\b/i, "colleges federal school code list"],
  [/\btwo pells?\b( grants?)?/i, "prohibition receiving two pell grant payments concurrent enrollment"],
  [/\bhow is (my|the|a) (sai|student aid index) calculated\b/i, "student aid index sai formulas"],
  [/\baid\b[^?]*\bfail(ed)? (a|one|my) (class|course)\b/i, "quantitative qualitative sap standards"],
  [/^\s*what happens if i drop below half[- ]?time\s*\??$/i, "obligation to repay direct subsidized unsubsidized loan repayment in-school grace"],
  [/\bpay\b[^?]*\bloans?\b[^?]*\b(while|when) (i'?m |i am )?(still )?in school\b/i, "obligation to repay direct subsidized unsubsidized loan repayment in-school grace"],
  [/\bhow much can (i|a student) borrow (in total|altogether|overall)\b/i, "aggregate loan limit overview"],
  [/\baid\b[^?]*\balready have a (degree|bachelor\w*)\b/i, "second baccalaureate degree general eligibility pell"],
  [/^\s*(what is an independent student|who is an? independent student|am i an independent student)\s*\??$/i, "independent criteria student personal circumstances"],
  [/^\s*(what is (a |the )?(federal )?pell grant|who (is eligible|qualifies) for (a |the )?(federal )?pell( grant)?)\s*\??$/i, "general eligibility requirements federal pell grants"],
  [/\bfsa id\b/i, "studentaid.gov account username password"],
  [/\bfile (my |a )?tax(es)?( return)?\b[^?]*\b(aid|fafsa)\b/i, "student tax filing status"],
  [/\bparents?\b[^?]*\b(get|take out|borrow) a loan for me\b/i, "parent plus loans"],
  [/^\s*what is a clock[- ]hour( program)?\s*\??$/i, "definition of a clock hour"],
  [/\btransfer my (financial )?aid\b/i, "transfers between schools financial aid history transfer students"],
  [/\bparents?'?\b[^?]*\bif (i'?m|i am|a student is|the student is) married\b|\bif (i'?m|i am) married\b[^?]*\bparents?\b|\bmarried\b[^?]*\bindependent\b/i, "independent criteria married student personal circumstances"],
  [/\b(pause|postpone|stop)\b[^?]*\b(loan|payments?)\b|\bdeferment\b[^?]*\bforbearance\b|\bforbearance\b[^?]*\bdeferment\b/i, "deferment forbearance general"],
  [/\breturn\b[^?]*\bloan money\b|\bgive back\b[^?]*\bloan\b/i, "right to cancel direct loan teach grant notification"],
  [/\bforgive\w*\b[^?]*\bteachers?\b|\bteachers?\b[^?]*\bforgive\w*\b/i, "teacher loan forgiveness program general"],
  [/\bloans?\b[^?]*\b(if|when) (i|the borrower|a borrower|someone) (die|dies)\b/i, "discharge of a loan obligation death"],
  [/\baid\b[^?]*\bsummer (class|classes|school|courses?)\b/i, "summer terms crossover payment periods year-round pell"],
  [/^\s*what is verification\b/i, "verification updates corrections"],
  [/\bparents are (divorced|separated)\b/i, "who counts as a parent"],
  [/^\s*what happens if i withdraw\s*\??$/i, "withdrawals withdrawn title iv funds earned"],
  [/\brepayment assistance plan\b|\brap (plan|payment)/i, "income-driven repayment plans monthly payment amounts"],
  [/\bappeal\b[^?]*\b(aid|fafsa)\b/i, "special circumstances professional judgment"],
  [/\broommates?\b/i, "contributors fafsa"],
  [/\bcan i get a teach grant\b/i, "eligibility for teach grants"],
  [/\bmistakes?\b[^?]*\bfafsa\b|\bfafsa\b[^?]*\bmistakes?\b/i, "how to submit corrections and updates"],
  [/\bhow long\b[^?]*\bto get\b[^?]*\b(aid|loan|money)\b/i, "disbursement timing term-based programs credit hours"],
  [/\b(in|from) (prison|jail)\b/i, "confined incarcerated individuals prison education programs"],
  [/\bwho counts\b[^?]*\b(household|family)\b|\b(household|family) size\b[^?]*\bfafsa\b/i, "family size"],
  [/\bschools?\b[^?]*\bdeny\b[^?]*\b(aid|loans?)\b/i, "refusing to originate a loan"],
  [/\bwhat is (unmet |financial )need\b/i, "packaging overview financial need"],
  [/\bparents?\b[^?]*\bdenied\b[^?]*\bplus\b|\bplus\b[^?]*\bdenied\b/i, "general guidelines dependent student may receive additional unsubsidized"],
  [/\bgrad(uate)? plus\b[^?]*\blimits?\b/i, "annual loan limits direct plus loans"],
  [/\b(medical|law|dental|pharmacy|graduate|grad) school\b[^?]*\bloans?\b|\bloans?\b[^?]*\b(medical|law|dental|pharmacy|graduate|grad) school\b/i, "annual loan limit graduate professional students"],
  [/\bteach grants?\b[^?]*\b(don'?t|didn'?t|not|stop)\b|\b(don'?t|didn'?t|not|stop)\b[^?]*\bteach grants?\b/i, "agreement to serve or repay"],
  [/\bwhat happens\b[^?]*\bdefault\b/i, "default acceleration"],
  [/\baid\b[^?]*\bless than half[- ]?time\b/i, "enrollment status half-time pell"],
  [/\bpell\b[^?]*\b(paid|pay) (it )?back\b|\b(repay|pay back)\b[^?]*\bpell\b/i, "overpayments student responsible"],
  [/\bwhat is (a )?borrower defense\b/i, "borrower defense general"],
  [/\bfail(ed|ing)?\b[^?]*\b(all|every)\b[^?]*\b(class|course)/i, "withdrawal date all f grades unofficially withdrawn"],
  [/\b(gap|break) in (my )?(enrollment|school)\b[^?]*\bloans?\b/i, "obligation to repay direct subsidized loan repayment half-time grace period"],
  [/\bdifference\b[^?]*\bcost of attendance\b|\bcost of attendance\b[^?]*\b(vs|versus)\b/i, "cost of attendance budget components tuition fees"],
  [/\bpell\b[^?]*\band\b[^?]*\bloans?\b[^?]*\b(same time|together|both)\b|\bboth\b[^?]*\bpell\b[^?]*\bloans?\b/i, "packaging overview need based programs"],
  [/\bspecial circumstances?\b|\b(lost|lose|losing)\b[^?]*\bjob\b|\blaid off\b/i, "special circumstances employment income"],
  [/\bwhat (is|are) (a )?correspondence (course|class|program|stud)/i, "correspondence courses"],
  [/\bwork[- ]?study\b[^?]*\bgrad(uate)?\b|\bgrad(uate)?\b[^?]*\bwork[- ]?study\b/i, "federal work-study fws program"],
  [/\bschool codes?\b/i, "colleges federal school code"],
  [/\bwho\b[^?]*\bsigns?\b[^?]*\bfafsa\b/i, "signatures consent contributor"],
  [/\bconsent\b[^?]*\btax\b/i, "consent and approval fti"],
  [/\bwhat (is|makes)\b[^?]*\bnon-?\s?term\b(?![^?]*\b(loan|payment|pell|disburs))/i, "non-term characteristics"],
  [/\bhow (do|can|to)\b[^?]*\bapply\b[^?]*\b(aid|fafsa)\b/i, "filling out the fafsa form"],
  [/\bwhat (is|are) (a )?clock[- ]?hours?\b(?! (program|school))/i, "definition clock hour"],
  [/\bwhat (is|are) (a |title iv )*credit balances?\b|\bwhen\b[^?]*\bschool\b[^?]*\bgive\b[^?]*\brefund\b/i, "title iv credit balances 14 days"],
  [/\bhow much is\b[^?]*\bpell\b/i, "scheduled award maximum pell"],
  [/\bwhat is (an |the )?fseog\b/i, "federal supplemental educational opportunity grant program"],
  [/\bschool clos(es|ed|ing|ure)\b|\bclosed school\b/i, "closed school discharge general"],
  [/\bwhat is (a |loan )?deferment\b/i, "deferment general"],
  [/\bwhat is (a |loan )?forbearance\b/i, "forbearance general"],
  [/\bhow many credits\b[^?]*\bfinancial aid\b/i, "enrollment status half time minimum"],
  [/\battendance[- ]taking\b|\brequired to take attendance\b/i, "date of determination institutions required to take attendance"],
  [/\bloans?\b[^?]*\bi transfer\b|\b(transfer|switch(ing)? schools?)\b[^?]*\b(mid|during|spring|loan|happens)\w*\b/i, "transfers between schools loan limit"],
  [/\binterest rates?\b/i, "charges direct loan program borrowers responsible interest rate"],
  [/\bwhat (is|are) (a |the )?(direct )?plus loans?\b/i, "direct plus loans general eligibility"],
  [/\bendorsers?\b/i, "adverse credit history endorser"],
  [/\b(esl|english as a second|english classes)\b/i, "english second language programs"],
  [/\bmarri(age|ed)\b[^?]*\baid\b/i, "student current marital status"],
  [/\b(who|what)\b[^?]*\b(is|counts as|makes)\b[^?]*\bdependent student\b/i, "student personal circumstances independent"],
  [/^(?![^?]*less than)[^?]*\b(what|how many)\b[^?]*\b(considered|counts? as|is|for)\b[^?]*\bhalf[- ]?time\b/i, "enrollment status half time full"],
  [/\bpost[- ]?withdrawal disbursement/i, "part 1 post withdrawal disbursements pwd"],
  [/\bassets?\b[^?]*\bfafsa\b|\bfafsa\b[^?]*\bassets?\b/i, "student assets"],
  [/\bdebit cards?\b/i, "direct disbursement student stored value cards"],
  [/\b(when|how soon)\b[^?]*\b(start|begin)\w*\b[^?]*\b(repay\w*|pay(ing)?)\b|\bgrace period\b/i, "obligation repay direct subsidized loan repayment grace period"],
  [/^(?![^?]*teach)[^?]*\bexit counseling\b/i, "direct loan student borrowers"],
  [/\bschool\b[^?]*\b(lower|reduce|cut)\w*\b[^?]*\bloans?\b/i, "refusing to originate a loan or originating for less than a borrower's maximum eligibility"],
  [/\bwhat\b[^?]*\b(60|sixty) ?(%|percent)[^?]*\brule\b/i, "percentage title iv aid earned withdrawal step"],
  [/\b(in|still in|while in|during) high school\b|\bdual(ly)? enroll/i, "elementary secondary enrollment prohibition"],
  [/\bparents?\b[^?]*\bborrow\b[^?]*\bindependent\b/i, "parent plus loans dependent undergraduate"],
  [/\bcharge\w*\b[^?]*\bbefore\b[^?]*\baid\b/i, "disbursements payment period early"],
  [/\bpell\b[^?]*\b(less than|not|under|below) (full|half)[- ]?time\b|\b(less than|not|under|below) (full|half)[- ]?time\b[^?]*\bpell\b/i, "pell grants enrollment intensity"],
  [/\bfafsa\b[^?]*\b(due|late|last day)\b|\b(due|late|last day)\b[^?]*\bfafsa\b/i, "deadlines application processing cycle"],
  [/^(?![^?]*\b(limit|max|aggregate|parent|refus|withdr|difference|how much|year))[^?]*\b(what is|what's)\b[^?]*\b(un)?sub(sidized)?\b[^?]*\bloans?\b/i, "william ford federal direct loan program secretary subsidizes interest"],
  [/\bschool\b[^?]*\bnotif\w*\b[^?]*\bloans?\b/i, "direct loan teach grant notification"],
  [/schedule of reductions|\bsor\b/i, "reducing annual loan limits less-than-full-time enrollment"],
  [/(schedule of reductions|\bsor\b|reduc\w*)[^?]*(clock|non-?term|nonstandard|bbay|calendar|quarter|trimester)/i, "academic calendar programs require reduced less-than-full-time"],
  [/^(?!.*\bpell\b).*(less than|below|under) half[- ]time[^?]*\b(term|semester|quarter|fall|spring|summer)\b/i, "existing awarding disbursement rules reducing annual loan less-than-full-time disbursement methods"],
  [/^(?!.*\bpell\b).*\b(drop\w*|chang\w*|reduc\w*|fall\w*|goes)\b[^?]*\b(class|classes|course|courses|credits?|enrollment|full[- ]time)\b/i, "enrollment status changes after loan disbursement reduced annual loan limits"],
  [/less than full[- ]time/i, "less-than-full-time reduced annual loan limits"],
  [/\breduc\w*\b[^?]*\bloans?\b|\bloans?\b[^?]*\breduc\w*/i, "reducing annual loan limits less-than-full-time"],
  [/\b(split|divid\w+|spread)\b|between (the )?(terms|semesters)/i, "disbursement equal proportional uneven payment period"],
  [/grad(uate)? plus/i, "direct plus loan graduate professional student"],
  [/interim exception|grandfather|legacy/i, "interim exception expected time to credential loan limits"],
  [/workforce/i, "eligible workforce program"],
  [/\bsap\b/i, "satisfactory academic progress"],
  [/verif(y|ication)/i, "verification acceptable documentation"],
  [/\bsai\b/i, "student aid index"],
  [/lifetime limit.*pell|pell.*lifetime|\bleu\b/i, "lifetime eligibility used"],
  [/\breport\w*\b[^?]*\bdisburs\w*|\bdisburs\w*[^?]*\breport\w*|\bcod\b/i, "submission report prompt disbursement cod 15 days"],
  [/aggregate|total (loan )?limit/i, "aggregate loan limits direct subsidized unsubsidized effective july 1 2026"],
  [/professional (degree|program)|(count|qualif)\w* as professional/i, "annual loan limit graduate professional students definition"],
  [/\bloans?\b[^?]*(below|less than|under) half[- ]time/i, "obligation repay grace period direct loan"],
  [/lifetime limit[^?]*pell/i, "duration of eligibility"],
  [/\bpell\b[^?]*\b(max\w*|limit|number of)\b[^?]*\b(semesters?|years?)\b/i, "duration of eligibility lifetime eligibility used"],
  [/\bpell\b[^?]*\b(cut|less|part|credits?|reduc\w*)\b|\bcredits?\b[^?]*\bpell\b/i, "pell grant enrollment intensity term-based programs"],
  [/\bwarning\b|\bgpa\b/i, "financial aid warning status satisfactory academic progress"],
  [/verif\w*[^?]*\b(don'?t|do not|didn'?t|never|fail\w*|refuse\w*|miss\w*)\b/i, "deadlines failure to submit documentation consequences failing provide"],
  [/credit balance[^?]*\b(deadline|days|when|how long|time)\b|\b(deadline|days|when|how long)\b[^?]*credit balance/i, "disbursing funds title iv hea credit balances paying"],
  [/\b(authority|regulation|cfr)\b[^?]*\bloan/i, "additional rules loan limits less than full-time enrollment"],
  [/consumer information|disclos/i, "consumer information disclosure"],
  [/\birs\b|tax information/i, "federal tax information fti direct data exchange"],
  [/tax return|w-?2\b/i, "verification acceptable documentation tax return transcript"],
  [/credit balance/i, "title iv credit balance 14 days"],
  [/below half|less than half/i, "half-time enrollment grace period"],
  [/repayment assistance|\brap\b/i, "repayment assistance plan"],
  [/first[- ]time borrower|30[- ]days?/i, "first-year first-time borrower 30-day delayed disbursement"],
  [/\bborrow\b/i, "annual loan limits"],
  [/\bloans?\b.*\b\d+ (credits?|hours|units)\b|\b\d+ (credits?|hours|units)\b.*\bloans?\b/i, "half-time enrollment eligibility direct loan"],
  [/withdraw|r2t4/i, "return of title iv funds withdrawal"],
  [/\bcoa\b/i, "cost of attendance"],
  [/\befc\b/i, "student aid index"],
  [/\bcitizens?\b|\bgreen card\b/i, "citizenship eligible noncitizens"],
  [/\b(bad|poor|low) credit\b/i, "adverse credit history"],
  [/\b150 ?(%|percent)/i, "maximum timeframe measure"],
  [/\bhow many (credits?|hours|units|classes)\b[^?]*\bloans?\b/i, "general eligibility half-time enrollment direct subsidized unsubsidized"],
  [/\bhow long\b[^?]*\brecords?\b/i, "record retention periods"],
  [/\bacademic year\b/i, "academic year definition"],
  [/\b(left ?over|extra|refund)\b[^?]*\b(aid|money|check)\b|\brefund check\b/i, "title iv credit balances exceeds allowable charges"],
  [/\bcancel\w*\b[^?]*\bloans?\b|\b(give|send|return)\b[^?]*\bloan\b[^?]*\bback\b/i, "right to cancel all or a portion of loan disbursement notification"],
  [/\bmpn\b|promissory/i, "master promissory note multiple academic years definitions"],
  [/\b(repeat\w*|retak\w*)\b/i, "retaking coursework enrollment status previously passed course"],
  [/\bonline\b|remote/i, "distance education program eligible"],
  [/scholarship/i, "other financial assistance ofa"],
  [/\bteach\b[^?]*\bloan/i, "agreement to serve or repay converted direct unsubsidized loan service obligation"],
  [/second (bachelor|degree|baccalaureate)/i, "returning second baccalaureate degree"],
  [/\bindependent\b[^?]*\bparents?\b|\b(am i|become|count as|considered) (an? )?(in)?dependent\b/i, "student personal circumstances dependency status unusual circumstances"],
  [/dependency override/i, "unusual circumstances dependency overrides"],
  [/\b(without|no|don'?t have a?)\b[^?]*\bhigh school\b|\bged\b/i, "academic qualifications recognized equivalent high school diploma"],
  [/\b(jail|prison|incarcerat\w*|inmate)\b/i, "confined or incarcerated individuals prison education programs"],
  [/\b(dreamers?|daca|undocumented)\b/i, "ineligible statuses documents deferred action childhood arrivals"],
  [/\bage limit\b|\btoo old\b|\bhow old\b/i, "no minimum age direct loan"],
  [/\b60 ?(%|percent)/i, "withdrawals earned percentage"],
  [/\bhow many hours\b[^?]*\bwork[- ]study\b/i, "fws establishing wage rates hours per week"],
  [/\bfraud\b/i, "referral of fraud cases oig"],
  [/\bstudent withdraws\b/i, "withdrawals earned considered to have withdrawn"],
  [/\bgrad(uate)?\b[^?]*\bpell\b/i, "general eligibility requirements federal undergraduate course of study"],
  [/\b(paid out|pay out)\b/i, "disbursement timing term-based programs credit hours payment period"],
  [/\bloans?\b[^?]*\b(chang|switch)\w*\b[^?]*\bschools?\b/i, "transfers between schools annual loan limit"],
  [/\balready have a (masters?|graduate|doctoral|law)\b/i, "incoming graduate student prior graduate degree annual limit"],
  [/\bmodules?\b[^?]*\b(r2t4|withdraw\w*)\b/i, "examples using six questions determine scheduled complete two courses modules withdrawn"],
  [/\bunofficial(ly)?\b/i, "part 1 withdrawal date midpoint without providing notification"],
  [/\b(two|2|both|more than one|multiple) (schools|colleges|institutions)\b/i, "concurrent enrollment prohibition receiving two pell grant payments"],
  [/\bmade (up )?of\b[^?]*|\b(computer|laptop)\b/i, "books course materials supplies equipment components"],
  [/\bcost of attendance\b|\bcoa\b/i, "budget"],
  [/\bfoster\b|\bveteran\b[^?]*\bindependent\b|\bmarried\b/i, "student personal circumstances independent dependency status"],
  [/\b(which|what) (tax )?year\b[^?]*\b(fafsa|tax)\b|\b(which|what) tax year\b/i, "federal tax information award year based on tax year"],
  [/\bproration\b|\bprorat\w*/i, "prorating loan limits remaining periods shorter than an academic year"],
  [/\bincrease\b[^?]*\bloan\b/i, "increasing loan amount grade level dependency status changes"],
  [/\bschool closes?\b|\bclosed school\b/i, "closed school discharge borrower qualification"],
  [/\boverpayment\b/i, "student is responsible loses eligibility"],
  [/too much (aid|money|loan)|over[- ]?award/i, "overaward overpayment"],
  [/\bchang\w*\b[^?]*\bmajors?\b[^?]*\baid\b|\baid\b[^?]*\bchang\w*\b[^?]*\bmajors?\b/i, "quantitative qualitative sap standards satisfactory academic progress"],
  [/\bwhen\b[^?]*\b(start|begin|have to)\b[^?]*\b(pay\w*[^?]*\bloans? back|repay\w*)\b|\bwhen\b[^?]*\brepayment\b[^?]*\b(start|begin)s?\b/i, "obligation to repay direct subsidized unsubsidized loan repayment grace period"],
  [/\bstudent\w*\b[^?]*\b(death|dies|died|passed away|deceased)\b/i, "when student receiving title iv aid dies federal student loan borrower teach grant recipient"],
  [/\bfelon(s|y|ies)?\b/i, "confined or incarcerated individuals prison education programs"],
  [/\btax(es|able|ed)?\b[^?]*\b(pell|grants?|scholarships?)\b|\b(pell|grants?|scholarships?)\b[^?]*\btax(es|able|ed)?\b/i, "irs forms 1042 1042-s taxable qualified tuition"],
  [/\bstatute of limitations?\b/i, "perkins litigation"],
  [/\b(international|foreign) students?\b/i, "ineligible statuses documents eligible noncitizens documentation"],
  [/\b(bad|low|poor|failing) grades?\b/i, "satisfactory academic progress quantitative qualitative sap standards"],
  [/\b(correct|fix|update|change|mistake|error)\w*\b[^?]*\bfafsa\b|\bfafsa\b[^?]*\b(mistake|error|wrong)/i, "correcting errors how to submit corrections and updates updating information"],
  [/\bmarried\b[^?]*\bafter\b[^?]*\bfafsa\b/i, "updating information marital status"],
  [/\b(stipends?|wages|job|earnings)\b[^?]*\b(aid|fafsa)\b/i, "other financial assistance ofa"],
  [/\bgrants?\b[^?]*\bwithdr\w*/i, "step 10 return of title iv grant funds by the student"],
  [/\bpart[- ]?time\b[^?]*\b(aid|loans?|student)\b|\b(aid|loans?)\b[^?]*\bpart[- ]?time\b|\bget\b[^?]*\bloans?\b[^?]*\bhalf[- ]time\b/i, "borrower eligibility student direct subsidized unsubsidized half-time basis enrollment intensity"],
  [/\bwhat\b[^?]*\bisirs?\b|\bc[- ]?(flag|code)s?\b/i, "output documents institutional student information record comment codes associated"],
  [/\bhow (many|long)\b[^?]*\bpell\b/i, "duration of eligibility pell grant lifetime eligibility used"],
  [/\bhousing\b|\brent\b/i, "living expenses food housing"],
  [/\bsub\w*\b[^?]*\bhow many years\b|\bhow many years\b[^?]*\bsub\w*\b/i, "aggregate loan limits direct subsidized unsubsidized"],
  [/\bdisburse\b[^?]*\bafter receiving\b/i, "prompt disbursement three-day rule business days"],
  [/\bgrad(uate)?\b[^?]*\bindependent\b/i, "student college career school plans graduate professional student independent"],
  [/\b(package|award|originate|disburse|pay|paid|release)\w*\b[^?]*\bbefore\b[^?]*\bverification\b/i, "interim disbursements prior to completing verification"],
  [/\bin default\b|defaulted/i, "default overpayment resolving regain eligibility"],
];

// A section about a special case is not the general answer unless the question names that case.
const SPECIAL = [/correspondence/i, /consortium/i, /incarcerat|prison/i, /perkins|ndsl/i, /teach grant/i, /\bfseog\b/i, /work[- ]study/i, /deceased|died|death/i, /foreign/i, /transfer/i, /teacher/i, /health profession/i, /dual[- ]degree/i, /test-based/i, /school-selected/i, /professional judgment|\bpj\b/i];
// Still printed in the regulations, but the FAFSA Simplification Act ended it (Dear Colleague Letter GEN-21-04).
const ENDED = /section-668\.(37|40)\b/;
const ENDED_PART = /Selective Service registration/;
const CAMPUS_BASED = /campus[- ]based|perkins|fseog|work[- ]study|\bfws\b/i;

/** Common questions whose own section shares too few words with the way people ask, and the section that answers each. */
const ANSWERED_IN: [RegExp, RegExp, RegExp?][] = [
  [/\bpell\b[^?]*\b(max\w*|limit|how many|number of)\b[^?]*\b(semesters?|years?|terms?)\b|\bhow (many|long)\b[^?]*\b(years?|semesters?|terms?)\b[^?]*\bpell\b|\bpell\b[^?]*\blifetime (limit|maximum)\b|\blifetime (limit|maximum)\b[^?]*\bpell\b/i, /^Duration of Eligibility$/],
  [/\b(deadline|how (long|many days|soon)|by when|time ?frame)\b[^?]*\breturn\w*\b[^?]*\b(funds|aid|money|title iv)\b/i, /^Time Frame for the Return of Title IV Funds$/, /credit balance|unclaimed|excess cash/i],
  [/\bpell\b[^?]*\b(bachelor|baccalaureate|already have a degree)|\b(bachelor|baccalaureate|already have a degree)[^?]*\bpell\b/i, /^General Eligibility Requirements for Federal Pell Grants$/, /workforce|teach(er|ing) cert/i],
  [/\bfirst[- ]time (borrower|student)s?\b[^?]*\b(wait|delay|30|days|how long|when)\b|\b(wait|delay|30|days|how long|when)\b[^?]*\bfirst[- ]time borrower/i, /^Processing loan proceeds$/],
  [/\b(citizens?|citizenship|noncitizens?|green card|permanent resident)\b/i, /^U\.S\. Citizenship & Eligible Noncitizens$/, /\bmatch|document\w*|afghan|ukrain\w*|parole\w*|cuban/i],
  [/\b(parents?|plus)\b[^?]*\b(bad|poor|adverse|low) credit\b|\b(bad|poor|adverse) credit\b[^?]*\bplus\b/i, /^Adverse Credit History$/],
  [/\b150 ?(%|percent)[^?]*\bsap\b|\bsap\b[^?]*\b150 ?(%|percent)|\bmax\w* time ?frame\b(?![^?]*\b(gpa|pace)\b)/i, /^Maximum Timeframe Measure for SAP$/],
  [/\b(how (long|fast|soon|quickly|many days)|when|deadline)\b[^?]*\bcredit balance\b/i, /^Paying Title IV Credit Balances$/, /withdr|unclaimed|check|eft|hold/i],
  [/\bwhat\b[^?]*\b(counts as|is|makes)\b[^?]*\bacademic year\b/i, /^Academic Year Definition and Effect on Awards$/, /loan|limit|pell/i],
  [/\bhow long\b[^?]*\b(keep|retain|store)\w*\b[^?]*\brecords?\b/i, /^Record Retention Periods$/],
  [/\bhow many (credits?|hours|units|classes)\b[^?]*\b(need|get|qualify|eligible)\b[^?]*\bloans?\b/i, /^Effects of Enrollment Status on Direct Loan Eligibility$/],
  [/\b(origination|loan) fees?\b/i, /: Loan fee for Direct Subsidized/],
  [/\b(selected|picked|chosen|flagged)\b[^?]*\bverif\w*[^?]*\b(what (now|next|do i|should i|happens)|now what)\b/i, /^Deadlines for submitting documentation and the consequences of failing/, /\bV[1-6]\b/i],
  [/\bdefault(ed)?\b/i, /^Resolving Default Status$/, /rate|perkins|prevention|plan\b|\bcdr\b|verif/i],
  [/\bdependency override\b|\boverride\b[^?]*\bdependen/i, /^Unusual Circumstances$/],
  [/\bindependent\b[^?]*\bparents?\b|\bparents?\b[^?]*\bindependent\b|\b(am i|become|count as|considered|makes? (me|you|a student)) (an? )?independent\b/i, /^Student Personal Circumstances \(5\)/, /limit|loan|plus/i],
  [/\bpell\b[^?]*\b(summer|year[- ]round)\b|\b(summer|year[- ]round)\b[^?]*\bpell\b/i, /^Year-Round Pell Grant$/, /cost of attendance|\bcoa\b|formula|crossover|module/i],
  [/\bsecond (bachelor|baccalaureate|undergrad)/i, /^Students Returning for a Second Baccalaureate Degree$/, /pell/i],
  [/\b(without|no|need|have|get)\b[^?]*\bhigh school (diploma|degree)\b|\bged\b/i, /^Academic Qualifications$/, /foreign|valid|check|home ?school/i],
  [/\b(left ?over|extra)\b[^?]*\b(aid|money)\b|\brefund check\b/i, /^Title IV Credit Balances$/],
  [/\bcancel\w*\b[^?]*\bloans?\b|\b(give|send|return)\b[^?]*\bloan\b[^?]*\bback\b/i, /^Direct Loan and TEACH Grant Notification$/, /perkins|forgiv|teacher|disabilit/i],
  [/\b(mpn|promissory notes?)\b/i, /^Definitions$/, /perkins/i],
  [/\b(repeat\w*|retak\w*)\b[^?]*\b(class|classes|course\w*|credits?)\b/i, /^Eligibility and Enrollment Status for Retaking Coursework$/, /clock|non-?term/i],
  [/\bonline\b[^?]*\b(class|classes|course\w*|program|school|degree)\b/i, /^Distance Education$/],
  [/\bscholarships?\b/i, /^Other Financial Assistance \(OFA\)$/, /pell/i],
  [/\bteach grants?\b[^?]*\bloans?\b/i, /^Agreement to Serve or Repay$/],
  [/\bstudent withdraws\b|\bstop\w*\b[^?]*\b(class|classes|attending|school)\b/i, /^(Withdrawals|Treatment of title IV funds when a student withdraws: General)$/, /\b(days?|deadline|return\w*|refund|overpay\w*|owe|re-?ent\w*|calculat\w*|summer|module\w*|clock|formula|date|loan limit|sor|reduc\w*)\b/i],
  [/\b(jail|prison|incarcerat\w*|inmate)\b/i, /^Confined or Incarcerated Individuals and Prison Education Programs$/, /pell|cost|\bcoa\b|verif/i],
  [/\b(dreamers?|daca|undocumented)\b/i, /^Ineligible Statuses and Documents$/],
  [/\bage limit\b|\btoo old\b|\bhow old\b/i, /^No Minimum Age To Receive a Direct Loan$/],
  [/\b(how|steps?)\b[^?]*\b(calculat\w*|do|figure)\b[^?]*\b(r2t4|return of title iv)\b/i, /^The Steps in a Return of Title IV Aid Calculation/, /module|clock|round|correct|chang|grant|fund\w* to include/i],
  [/\b60 ?(%|percent)/i, /^Withdrawals$/, /calculat|round/i],
  [/\bgrad(uate)?\b[^?]*\bpell\b/i, /^General Eligibility Requirements for Federal Pell Grants$/, /teach|graduate early/i],
  [/\bwhat is\b[^?]*\bwork[- ]study\b/i, /^The Federal Work-Study Program$/],
  [/\bhow many hours\b[^?]*\bwork[- ]study\b|\bwork[- ]study\b[^?]*\bhow many hours\b/i, /^Establishing Wage Rates$/],
  [/\b(when|how early|how soon)\b[^?]*\b(financial aid|aid|loans?)\b[^?]*\b(paid out|disburs\w*|arrive|come in)\b/i, /^Disbursement Timing in Term-Based Programs/, /clock|non-?term|subscription|first[- ]time|report/i],
  [/\b(school|college|aid office)\b[^?]*\b(refuse|deny|reduce|say no)\b[^?]*\bloans?\b/i, /^(Refusing or Reducing a Loan|Refusing To Originate a Loan)/, /less than full|sor|half[- ]time/i],
  [/\b(how|formula)\b[^?]*\b(student aid index|sai)\b[^?]*\b(calculat\w*|figured|work\w*)\b/i, /^Student Aid Index \(SAI\) Formulas$/],
  [/\bparents?\b[^?]*\b(refuse|won'?t|will not)\b/i, /^(Dependent Students Without Parent Support|Direct Unsubsidized Loans for Students Whose Parents)/],
  [/\b(loans?)\b[^?]*\b(chang|switch|transfer)\w*\b[^?]*\bschools?\b|\btransfer\w*\b[^?]*\bschools?\b[^?]*\bloans?\b/i, /^Transfers Between Schools$/, /exception|legacy|grandfather/i],
  [/\balready have a (masters?|graduate|doctoral|law)\b/i, /^GPSLL-Q2/, /pell/i],
  [/\bmodules?\b[^?]*\b(r2t4|withdraw\w*)\b/i, /^Examples of Using the Six Questions/, /exempt/i],
  [/\bunofficial(ly)?\b/i, /^Part 1\u2014Withdrawal Date$/],
  [/\b(two|2|both|more than one|multiple) (schools|colleges|institutions)\b/i, /^Prohibition on Receiving Two Pell Grant Payments/, /plus|loan|exception|consortium/i],
  [/\bwhat\b[^?]*\b(cost of attendance|coa)\b[^?]*\b(made|include\w*|cover\w*|consist\w*)\b|\bwhat\b[^?]*\b(in|is) (the |my )?(cost of attendance|coa)\b/i, /^Cost of Attendance \(Budget\)$/, /pell|incarcerat|online|distance/i],
  [/\b(computer|laptop)\b/i, /^Books, Course Materials, Supplies, and Equipment$/],
  [/\bfoster\b|\b(veteran|married)\b[^?]*\b(independent|dependent|parents?)\b/i, /^Student Personal Circumstances \(5\)/, /benefit/i],
  [/\b(which|what) (tax )?year\b[^?]*\b(fafsa|tax)\b|\b(which|what) tax year\b/i, /^Federal Tax Information$/],
  [/\bprorat\w*\b[^?]*\b(graduat\w*|seniors?|final|last|remaining)\b|\b(graduat\w*|seniors?|final|last|remaining)\b[^?]*\bprorat\w*/i, /^Prorating Loan Limits for Remaining Periods/, /early/i],
  [/\bincrease\b[^?]*\bloan\b/i, /^Increasing the Loan Amount When a Student.s Grade Level/, /health|parent|plus/i],
  [/\b(school|college) clos(es?|ed|ing)\b|\bclosed school\b/i, /^Closed school discharge: Borrower qualification/, /exception|record/i],
  [/\boverpayment\b[^?]*\b(get|eligible|receive|qualify|aid)\b/i, /^Overpayments for Which the Student Is Responsible$/, /return|report|refer|school/i],
  [/\bwhat\b[^?]*\bcohort default rates?\b/i, /^Cohort Default Rates$/, /calculat|appeal|consequence/i],
  [/\bcalculat\w*\b[^?]*\bcohort default/i, /cohort default rates: Calculate the cohort/],
  [/\bpell\b[^?]*\bclock[- ]?hour\b|\bclock[- ]?hour\b[^?]*\bpell\b/i, /^Pell Formula 4/, /graduate early|enrollment intensity|payment period/i],
  [/\bwhat is\b[^?]*\bnslds\b/i, /^NSLDS Financial Aid History$/],
  [/\bdifference\b[^?]*\bsubsidized\b/i, /^Direct Subsidized Loans and Direct Unsubsidized Loans . General Eligibility$/],
  [/\blate\b[^?]*\bdisburs\w*/i, /^Late Disbursements$/, /post-?withdr|verif/i],
  [/\b(borrower[- ]based academic year|bbay)\b/i, /^Borrower-Based Academic Year$/, /exception|credential|reduc|sor\b/i],
  [/\b(parent|contributor|spouse)\b[^?]*\b(without|no|doesn'?t have)\b[^?]*\b(social security|ssn)\b/i, /^Contributors with No Social Security Number$/],
  [/\bchang\w*\b[^?]*\bmajors?\b[^?]*\baid\b|\baid\b[^?]*\bchang\w*\b[^?]*\bmajors?\b/i, /^Quantitative and Qualitative SAP Standards$/, /exception|loan limit|plus/i],
  [/\bcertificate (program|course)s?\b/i, /^(Regular Student in an Eligible Program|Basic Types of Eligible Programs)$/, /teach|workforce|prorat|loan limit|exception|post-?bac|graduate/i],
  [/\b(what|which)\b[^?]*\b(documents?|documentation|paperwork)\b[^?]*\bverif\w*/i, /^Acceptable Documentation$/, /citizen|identity|perkins|homeless|high school/i],
  [/\bwhen\b[^?]*\b(start|begin|have to)\b[^?]*\b(pay\w* (back|off)|pay\w*[^?]*\bloans? back|repay\w*)\b|\bwhen\b[^?]*\brepayment\b[^?]*\b(start|begin)s?\b/i, /^Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/, /perkins|plus|parent|teach|consolidat|grant|overpay|pell|idr|income/i],
  [/\bstudent\w*\b[^?]*\b(death|dies|died|passed away|deceased)\b/i, /^When a (Federal Student Loan Borrower or TEACH Grant Recipient Dies|Student Receiving Title IV Aid Dies)/, /parent|service ?member|match|flag|perkins/i],
  [/\bfelon(s|y|ies)?\b/i, /^Confined or Incarcerated Individuals and Prison Education Programs$/],
  [/\b(charge|fees?|cost|pay)\b[^?]*\b(process\w*|submit\w*|fill\w*|help\w*|for)\b[^?]*\b(fafsa|verification)\b/i, /^Prohibitions on Charging Fees and Penalties$/, /origination|direct loan|plus|tuition|collection|return/i],
  [/\btax(es|able|ed)?\b[^?]*\b(pell|grants?|scholarships?)\b|\b(pell|grants?|scholarships?)\b[^?]*\btax(es|able|ed)?\b/i, /^IRS Forms 1042 and 1042-S$/, /fafsa|report\w* on|verif|return information/i],
  [/\bstatute of limitations?\b/i, /^Perkins Litigation$/],
  [/\b(international|foreign) students?\b/i, /^(Eligible Noncitizens and Documentation|Ineligible Statuses and Documents)$/, /foreign school/i],
  [/\b(bad|low|poor|failing) grades?\b/i, /^Quantitative and Qualitative SAP Standards$/],
  [/\b(correct|fix|update|change|mistake|error)\w*\b[^?]*\bfafsa\b|\bfafsa\b[^?]*\b(mistake|error|wrong)/i, /^(Correcting Errors|How to Submit Corrections and Updates)$/],
  [/\bmarried\b[^?]*\bafter\b[^?]*\bfafsa\b/i, /^(Updating Information|Student Current Marital Status \(3\))$/],
  [/\bpell\b[^?]*\bsecond (degree|bachelor\w*|baccalaureate)\b/i, /^General Eligibility Requirements for Federal Pell Grants$/],
  [/\bgrants?\b[^?]*\bwithdr\w*/i, /^Step 10: Return of Title IV Grant Funds by the Student$/, /teach|days|deadline|calculat/i],
  [/\bpart[- ]?time\b[^?]*\b(aid|loans?|student)\b|\bget\b[^?]*\bloans?\b[^?]*\bhalf[- ]time\b/i, /^Borrower eligibility: Student Direct Subsidized or Direct Unsubsidized borrower$/, /pell|plus|reduc|sor|limit|perkins|work/i],
  [/\bwhat is (an |the )?isirs?\b|\bc[- ]?(flag|code)s?\b/i, /^Output Documents$/],
  [/\b(housing|rent)\b/i, /^Living Expenses \(Food and Housing\)$/, /status|homeless/i],
  [/\bhow many years\b[^?]*\bsub\w*\b/i, /^Aggregate Loan Limits for Direct Subsidized Loans and Direct Unsubsidized Loans/],
  [/\bdisburse\b[^?]*\bafter receiving\b/i, /^Prompt Disbursement \(Three-Day\) Rule$/],
  [/\bgrad(uate)?\b[^?]*\bindependent\b/i, /^Student College or Career School Plans \(4\)$/, /limit/i],
  [/\b(package|award|originate|disburse|pay|paid|release)\w*\b[^?]*\bbefore\b[^?]*\bverification\b/i, /^Interim Disbursements$/i],
  [/\bhow (many|long)\b[^?]*\bpell\b/i, /^Duration of Eligibility$/, /workforce|process|take/i],
  [/\bchild support\b[^?]*\b(income|count|fafsa|received?)\b/i, /^Annual Child Support Received \(21\)$/, /\bpaid\b|\bi pay\b|parent/i],
  [/\bwhat (is|are|does)\b[^?]*\b(satisfactory academic progress|sap)\b/i, /^Satisfactory Academic Progress \(SAP\)$/, /appeal|probation|warning|max|pace|gpa|150|polic/i],
  [/\b(what is|who (can|is)|how (do|can)|qualify|eligib\w*)\b[^?]*\bteach grants?\b/i, /^Eligibility for TEACH Grants$/, /repay|convert|loan|obligation|packag|program|cancel|withdr/i],
  [/\bfafsa\b[^?]*\b(deadline|due|last day|late|by when)\b|\b(deadline|due|last day|late|by when)\b[^?]*\bfafsa\b/i, /^Deadlines$/, /verif|correct|married/i],
  [/\bpell\b[^?]*\b(less than|not|under|below) (full|half)[- ]?time\b|\b(less than|not|under|below) (full|half)[- ]?time\b[^?]*\bpell\b/i, /^(Pell Grants and Enrollment Intensity|Pell Grant Enrollment Intensity for Term-Based Programs)$/, /clock|non-?term|consortium|correspondence|summer|transfer/i],
  [/\b(what is|what's)\b[^?]*\b(un)?sub(sidized)?\b[^?]*\bloans?\b/i, /^The William D\. Ford Federal Direct Loan Program: Under/, /limit|max|aggregate|parent|refus|withdr|difference/i],
  [/\bschool\b[^?]*\bnotif\w*\b[^?]*\bloans?\b/i, /^Direct Loan and TEACH Grant Notification$/],
  [/\b(when|how soon)\b[^?]*\b(start|begin)\w*\b[^?]*\b(repay\w*|pay(ing)?)\b|\bgrace period\b/i, /^Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/, /perkins|plus|teach|consolidat/i],
  [/\bexit counseling\b/i, /^(Exit Counseling|Counseling borrowers: Exit counseling)$/, /teach/i],
  [/\bwhat is\b[^?]*\b(return of title iv|r2t4)\b/i, /^General Requirements for Withdrawals and the Return of Title IV Funds$/],
  [/\bschool\b[^?]*\b(lower|reduce|cut)\w*\b[^?]*\bloans?\b/i, /^Refusing To Originate a Loan/, /full[- ]?time|credits|sor\b|program|limit|deny/i],
  [/\bwhat\b[^?]*\b(60|sixty) ?(%|percent)[^?]*\brule\b/i, /^Step 2: Percentage of Title IV Aid Earned$/, /perkins|clock/i],
  [/\b(in|still in|while in|during) high school\b|\bdual(ly)? enroll/i, /^Elementary or Secondary Enrollment Prohibition$/],
  [/\bparents?\b[^?]*\bborrow\b[^?]*\bindependent\b/i, /^Parent PLUS Loans$/],
  [/\bwhat is a payment period\b/i, /^Payment Periods$/],
  [/\bloans?\b[^?]*\bi transfer\b|\b(transfer|switch(ing)? schools?)\b[^?]*\b(mid|during|spring|loan|happens)\w*\b/i, /^Transfers Between Schools$/, /pell|credit|teach|monitor|gpa|full[- ]?time/i],
  [/\binterest rates?\b/i, /^Charges for which Direct Loan Program borrowers are responsible$/, /consolidat|perkins/i],
  [/\bwhat (is|are) (a |the )?(direct )?plus loans?\b/i, /^Direct PLUS Loans – General Eligibility$/],
  [/\bendorsers?\b/i, /^Adverse Credit History$/],
  [/\b(esl|english as a second|english classes)\b/i, /^English as a Second Language Programs$/],
  [/\bmarri(age|ed)\b[^?]*\baid\b/i, /^Student Current Marital Status \(3\)$/, /parent/i],
  [/\b(who|what)\b[^?]*\b(is|counts as|makes)\b[^?]*\bdependent student\b/i, /^Student Personal Circumstances/, /limit|borrow/i],
  [/^(?![^?]*less than)[^?]*\b(what|how many)\b[^?]*\b(considered|counts? as|is|for)\b[^?]*\bhalf[- ]?time\b/i, /^Enrollment Status$/, /loan|pell|r2t4/i],
  [/\bpost[- ]?withdrawal disbursement/i, /^Part 1.Post-Withdrawal Disbursements/, /die|death|dead/i],
  [/\bassets?\b[^?]*\bfafsa\b|\bfafsa\b[^?]*\bassets?\b/i, /^Student Assets \(22\)$/, /parent/i],
  [/\bdebit cards?\b/i, /^Direct Disbursement to the Student or Parent$/, /book/i],
  [/\bbachelor'?s?\b[^?]*\b(aid|loan)|\b(aid|loans?)\b[^?]*\bbachelor'?s?\b/i, /^General Eligibility Requirements for Federal Pell Grants$/, /workforce|teach|limit/i],
  [/\bdifference\b[^?]*\bcost of attendance\b|\bcost of attendance\b[^?]*\b(vs|versus)\b/i, /^Cost of Attendance \(Budget\)$/],
  [/\bpell\b[^?]*\band\b[^?]*\bloans?\b[^?]*\b(same time|together|both)\b|\bboth\b[^?]*\bpell\b[^?]*\bloans?\b/i, /^Packaging Overview$/],
  [/\bspecial circumstances?\b|\b(lost|lose|losing)\b[^?]*\bjob\b|\blaid off\b/i, /^Special Circumstances$/],
  [/\bwhat (is|are) (a )?correspondence (course|class|program|stud)/i, /^Correspondence Courses$/],
  [/\bwork[- ]?study\b[^?]*\bgrad(uate)?\b|\bgrad(uate)?\b[^?]*\bwork[- ]?study\b/i, /^Federal Work-Study \(FWS\) Program$/, /wage|paid|pay|salary|hours/i],
  [/\bschool codes?\b/i, /^Colleges \(23\)$/],
  [/\bwho\b[^?]*\bsigns?\b[^?]*\bfafsa\b/i, /^Signatures$/, /verif/i],
  [/\bconsent\b[^?]*\btax\b/i, /^Consent and Approval$/],
  [/\bwhat (is|makes)\b[^?]*\bnon-?\s?term\b(?![^?]*\b(loan|payment|pell|disburs))/i, /^Non-Term Characteristics$/, /pell|disburs|payment period|loan/i],
  [/\bhow (do|can|to)\b[^?]*\bapply\b[^?]*\b(aid|fafsa)\b/i, /^Filling Out the FAFSA Form$/, /plus/i],
  [/\bwhat (is|are) (a )?clock[- ]?hours?\b(?! (program|school))/i, /^Definition of a Clock Hour$/],
  [/\bwhat (is|are) (a |title iv )*credit balances?\b|\bwhen\b[^?]*\bschool\b[^?]*\bgive\b[^?]*\brefund\b/i, /^Title IV Credit Balances$/, /withdr/i],
  [/\bhow much is\b[^?]*\bpell\b/i, /^Scheduled Award, Award Year, and Annual Award$/],
  [/\bwhat is (an |the )?fseog\b/i, /^Federal Supplemental Educational Opportunity Grant \(FSEOG\) Program$/],
  [/\bschool clos(es|ed|ing|ure)\b|\bclosed school\b/i, /^Closed school discharge: Borrower qualification for discharge$/, /exception|tuition recovery/i],
  [/\bwhat is (a |loan )?deferment\b/i, /^Deferment: General$/],
  [/\bwhat is (a |loan )?forbearance\b/i, /^Forbearance: General$/],
  [/\bhow many credits\b[^?]*\bfinancial aid\b/i, /^Enrollment Status$/],
  [/\battendance[- ]taking\b|\brequired to take attendance\b/i, /^Date of Determination at Institutions Required to Take Attendance$/, /not required/i],
  [/\bfail(ed|ing)?\b[^?]*\b(all|every)\b[^?]*\b(class|course)/i, /^Part 1.Withdrawal Date$/],
  [/\b(gap|break) in (my )?(enrollment|school)\b[^?]*\bloans?\b/i, /^Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/, /exception|legacy|plus|perkins/i],
  [/\bmistakes?\b[^?]*\bfafsa\b|\bfafsa\b[^?]*\bmistakes?\b/i, /^(Correcting Errors|How to Submit Corrections and Updates)$/],
  [/\bhow long\b[^?]*\bto get\b[^?]*\b(aid|loan|money)\b/i, /^Disbursement Timing in Term-Based Programs Using Credit Hours/, /clock|nonterm|non-term|subscription/i],
  [/\b(in|from) (prison|jail)\b/i, /^Confined or Incarcerated Individuals and Prison Education Programs$/],
  [/\bwho counts\b[^?]*\b(household|family)\b|\b(household|family) size\b[^?]*\bfafsa\b/i, /^Family Size \(9\)$/, /parent|verif/i],
  [/\bschools?\b[^?]*\bdeny\b[^?]*\b(aid|loans?)\b/i, /^Refusing To Originate a Loan/],
  [/\bwhat is (unmet |financial )need\b/i, /^Packaging Overview$/],
  [/\bparents?\b[^?]*\bdenied\b[^?]*\bplus\b|\bplus\b[^?]*\bdenied\b/i, /^General Guidelines for Determining That a Dependent Student May Receive Addition/, /appeal|endorser/i],
  [/\bgrad(uate)? plus\b[^?]*\blimits?\b/i, /^Annual Loan Limits for Direct PLUS Loans$/, /reduc|full[- ]?time|exception|legacy|count|professional|lifetime|aggregate/i],
  [/\b(medical|law|dental|pharmacy|graduate|grad) school\b[^?]*\bloans?\b|\bloans?\b[^?]*\b(medical|law|dental|pharmacy|graduate|grad) school\b/i, /^Annual Loan Limit for Graduate and Professional Students$/, /plus|foreign|reduc|full[- ]?time|exception|transfer|repay/i],
  [/\bteach grants?\b[^?]*\b(don'?t|didn'?t|not|stop)\b|\b(don'?t|didn'?t|not|stop)\b[^?]*\bteach grants?\b/i, /^Agreement to Serve or Repay$/, /eligible/i],
  [/\bwhat happens\b[^?]*\bdefault\b/i, /^Miscellaneous repayment provisions: Default/, /school|rate|perkins/i],
  [/\baid\b[^?]*\bless than half[- ]?time\b/i, /^Enrollment Status$/, /loan|exception|pell/i],
  [/\bpell\b[^?]*\b(paid|pay) (it )?back\b|\b(repay|pay back)\b[^?]*\bpell\b/i, /^Overpayments for Which the Student Is Responsible$/, /withdr|drop/i],
  [/\bwhat is (a )?borrower defense\b/i, /^Borrower defense-general$/],
  [/\bcan i get a teach grant\b/i, /^Eligibility for TEACH Grants$/],
  [/\brepayment assistance plan\b|\brap (plan|payment)/i, /^Income-driven repayment plans: (Monthly payment amounts|General)$/],
  [/\bappeal\b[^?]*\b(aid|fafsa)\b/i, /^Special Circumstances$/, /\bsap\b|progress|academic|grades|gpa|suspen|probation/i],
  [/\broommates?\b/i, /^Contributors$/],
  [/\b(pause|postpone|stop)\b[^?]*\b(loan|payments?)\b|\bdeferment\b[^?]*\bforbearance\b|\bforbearance\b[^?]*\bdeferment\b/i, /^(Deferment|Forbearance): General$/, /perkins|garnish|school/i],
  [/\breturn\b[^?]*\bloan money\b|\bgive back\b[^?]*\bloan\b/i, /^Direct Loan and TEACH Grant Notification$/, /school|withdr/i],
  [/\bforgive\w*\b[^?]*\bteachers?\b|\bteachers?\b[^?]*\bforgive\w*\b/i, /^Teacher loan forgiveness program: (General|Forgiveness amount)$/, /perkins/i],
  [/\bloans?\b[^?]*\b(if|when) (i|the borrower|a borrower|someone) (die|dies)\b/i, /^Discharge of a loan obligation: Death$/, /perkins/i],
  [/\baid\b[^?]*\bsummer (class|classes|school|courses?)\b/i, /^Summer Terms, Crossover Payment Periods/, /full[- ]?time|reduc/i],
  [/^\s*what is verification\b/i, /^Verification, Updates, and Corrections$/],
  [/\bparents are (divorced|separated)\b/i, /^Who Counts as a Parent on the FAFSA/],
  [/^\s*what happens if i withdraw\s*\??$/i, /^Withdrawals$/],
  [/\bparents?'?\b[^?]*\bif (i'?m|i am|a student is|the student is) married\b|\bif (i'?m|i am) married\b[^?]*\bparents?\b|\bmarried\b[^?]*\bindependent\b/i, /^Student Personal Circumstances \(5\)/, /tax|verif/i],
  [/^\s*(what is (a |the )?(federal )?pell grant|who (is eligible|qualifies) for (a |the )?(federal )?pell( grant)?)\s*\??$/i, /^General Eligibility Requirements for Federal Pell Grants$/],
  [/\bfsa id\b/i, /^StudentAid\.gov Account Username and Password$/],
  [/\bfile (my |a )?tax(es)?( return)?\b[^?]*\b(aid|fafsa)\b/i, /^Student Tax Filing Status \(19\)$/],
  [/\bparents?\b[^?]*\b(get|take out|borrow) a loan for me\b/i, /^Parent PLUS Loans$/],
  [/^\s*what is a clock[- ]hour( program)?\s*\??$/i, /^Definition of a Clock Hour$/],
  [/\btransfer my (financial )?aid\b/i, /^(Checking the Financial Aid History of Transfer Students|Transfers Between Schools)$/],
  [/\baid\b[^?]*\bfail(ed)? (a|one|my) (class|course)\b/i, /^Quantitative and Qualitative SAP Standards$/],
  [/^\s*what happens if i drop below half[- ]?time\s*\??$/i, /^Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/],
  [/\bpay\b[^?]*\bloans?\b[^?]*\b(while|when) (i'?m |i am )?(still )?in school\b/i, /^Obligation to repay: Direct (Subsidized|Unsubsidized) Loan repayment$/],
  [/\bhow much can (i|a student) borrow (in total|altogether|overall)\b/i, /^Aggregate Loan Limit Overview$/],
  [/\baid\b[^?]*\balready have a (degree|bachelor\w*)\b/i, /^(Students Returning for a Second Baccalaureate Degree|General Eligibility Requirements for Federal Pell Grants)$/],
  [/^\s*(what is an independent student|who is an? independent student|am i an independent student)\s*\??$/i, /^Student Personal Circumstances \(5\)/],
  [/\bhow much can (my |the |a )?parents? borrow\b|\bparent plus\b[^?]*\b(max\w*|annual limit|limit)\b/i, /^Annual Loan Limits for Direct PLUS Loans$/, /other aid|both|each parent|life|aggregate|total|independent/i],
  [/^\s*what (is|are) the (annual )?(grad|graduate)( student| school)? loan limits?\s*\??$/i, /^Annual Loan Limit for Graduate and Professional Students$/],
  [/\b(aid|loans?)\b[^?]*\bfor (a |my )?(phd|ph\.d\.?|doctorate|doctoral|masters?|master's)( degree| program)?\s*\??$/i, /^Annual Loan Limit for Graduate and Professional Students$/, /teach|pell|already/i],
  [/\borphan\b|^\s*what if i have (a child|kids|children)\s*\??$/i, /^Student Personal Circumstances \(5\)/],
  [/\b(last|prior|previous) year'?s?\b[^?]*\b(balance|bill|charges)\b/i, /^Paying Prior-Year Charges$/, /credit balance/i],
  [/\bhow\b[^?]*\b(r2t4|return of title iv( funds)?)\b[^?]*\bcalculated\b/i, /^The Steps in a Return of Title IV Aid Calculation/, /module|clock|round/i],
  [/\bconsolidat\w*\b[^?]*\bparent plus\b|\bparent plus\b[^?]*\bconsolidat\w*\b/i, /^Consolidation: Loans eligible for consolidation$/],
  [/\badd (a|another) (school|college)\b[^?]*\bfafsa\b/i, /^Colleges \(23\)$/],
  [/\btwo pells?\b( grants?)?/i, /^Prohibition on Receiving Two Pell Grant Payments for Concurrent Enrollment$/],
  [/\bhow is (my|the|a) (sai|student aid index) calculated\b/i, /^Student Aid Index \(SAI\) Formulas$/],
  [/\b(coa|cost of attendance)\b[^?]*\b(increas\w*|rais\w*|adjust\w*|chang\w*)\b|\b(increas\w*|rais\w*|adjust\w*)\b[^?]*\b(coa|cost of attendance)\b/i, /^Adjustments for Special Circumstances$/, /pell|recalculat/i],
  [/^\s*what is (a )?(direct )?loan origination\s*\??$/i, /^Origination Overview$/],
  [/\bwhen (does|will|did)\b[^?]*\bfafsa\b[^?]*\b(open|come out|available|start)\w*\b/i, /^Deadlines$/],
  [/^\s*when (is|are|will) (my|the|a) (student )?loans? (be )?(disbursed|paid( out)?|released)\s*\??$/i, /^(Timing of Disbursements|Direct Loan Disbursement Requirements)$/],
  [/\bhow (fast|soon|quickly)\b[^?]*\bschools?\b[^?]*\brefund me\b/i, /^Title IV Credit Balances$/, /withdr|perkins|work/i],
  [/\b(decline|turn down|cancel|reject)\b[^?]*\b(part of|some of|all of)?\s*(my|a|the) (student )?loans?\b/i, /^Direct Loan and TEACH Grant Notification$/, /forgiv|discharg|perkins|closes|die|disab/i],
  [/\bhigh school students?\b|\bstill in high school\b/i, /^Elementary or Secondary Enrollment Prohibition$/],
  [/\bfraud\b/i, /^Referral of Fraud Cases$/, /ring|identity/i],
];
/** Long paragraphs where the answer is a numbered part further down. */
const STARTS_AT: [RegExp, RegExp, string][] = [
  [/\bfirst[- ]time\b/i, /^Processing loan proceeds$/, "(5)"],
  [/\b(mpn|promissory notes?)\b/i, /^Definitions$/, "Master Promissory Note (MPN):"],
];
export function startsAt(q: string, heading: string, text: string) {
  const label = STARTS_AT.find(([asks, section]) => asks.test(q) && section.test(heading))?.[2];
  if (!label) return null;
  const parts = text.split(/\n\s*\n/).map((p) => p.trim());
  const from = parts.findIndex((p) => p.startsWith(label));
  if (from < 0) return null;
  // A numbered part ends at the next number. A definition ends at the next line that is not one of its numbered parts.
  const numbered = label.startsWith("(");
  const next = parts.findIndex((p, i) => i > from && (numbered ? p.startsWith(`(${Number(label.slice(1, -1)) + 1})`) : !p.startsWith("(")));
  return { label: numbered ? label : `, ${label.slice(0, -1)}`, text: parts.slice(from, next < 0 ? undefined : next).join("\n\n") };
}
function rightSection(q: string, heading: string) {
  // One named verification group: its section lists the items. Two or more: the overview fits better.
  const groups = new Set(q.toUpperCase().match(/\bV[1-6]\b/g));
  if (groups.size === 1 && heading.startsWith(`${[...groups][0]}\u2014`)) return true;
  return ANSWERED_IN.some(([asks, section, except]) => section.test(heading) && asks.test(q) && !except?.test(q));
}

export type RuleHit = { source: RuleSource; heading: string; paragraph: string; score: number };

let postings: { of: RuleIndex; map: Map<string, [number, number][]> } | null = null;
function open(ix: RuleIndex, w: string) {
  if (postings?.of !== ix) postings = { of: ix, map: new Map() };
  let list = postings.map.get(w);
  if (!list) {
    let at = 0;
    const raw = Object.hasOwn(ix.p, w) ? ix.p[w] : "";
    list = raw ? raw.split(" ").map((x) => { const [g, c] = x.split("."); at += parseInt(g, 36); return [at, c ? parseInt(c, 36) : 1] as [number, number]; }) : [];
    postings.map.set(w, list);
  }
  return list;
}

/** The rules never answer these, so an unrelated match would mislead. */
const NOT_IN_RULES = /\bdifference\b[^?]*\bgrants?\b[^?]*\bloans?\b|\bdifference\b[^?]*\bloans?\b[^?]*\bgrants?\b|\bgap year\b/i;

export function searchRules(ix: RuleIndex, typed: string, limit = 3): RuleHit[] {
  if (NOT_IN_RULES.test(typed) && !/\bteach\b/i.test(typed)) return [];
  // Students say "drop out" and "pay back"; the rules say "withdraw" and "return".
  const q = typed.replace(/\b(drop(s|ped|ping)? (out|(from )?(all|every)( of)?( (the|their|my))? class(es)?)|stop(s|ped)? (attending|going to (class|school)))\b/gi, "student withdraws")
    .replace(/schedule of reductions(?=[^?]*(clock|non-?term|nonstandard|bbay|calendar))/gi, "SOR").replace(/\bpay back\b/gi, "return funds");
  const asked = new Set(words(q));
  const weights = new Map<string, number>([...asked].map((w) => [w, 1]));
  for (const [re, more] of ALSO) if (re.test(q)) for (const w of words(more)) if (!weights.has(w)) weights.set(w, 0.6);
  const n = ix.d.length;
  const avg = ix.d.reduce((a, d) => a + d[2], 0) / n;
  const scores = new Map<number, number>();
  for (const [w, weight] of weights) {
    const list = open(ix, w);
    if (!list.length) continue;
    const idf = Math.log(1 + (n - list.length + 0.5) / (list.length + 0.5));
    for (const [i, tf] of list) scores.set(i, (scores.get(i) ?? 0) + (weight * idf * tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * ix.d[i][2]) / avg)));
  }
  const ranked = [...scores].filter(([i]) => !ENDED.test(ix.sources[ix.d[i][0]].url) && !ENDED_PART.test(ix.d[i][1])).map(([i, s]) => {
    const head = new Set(words(ix.d[i][1]));
    let bonus = 0, named = 0;
    for (const [w, weight] of weights) if (head.has(w)) { named++; bonus += weight * Math.log(1 + n / open(ix, w).length); }
    const [src, heading] = ix.d[i];
    const narrow = SPECIAL.some((re) => re.test(heading) && !re.test(q))
      || (/\/vol6\/|section-67[456]\./.test(ix.sources[src].url) && !CAMPUS_BASED.test(q));
    return { i, score: (rightSection(q, heading) ? 2.2 : 1) * (s + bonus * (0.5 + (0.5 * named) / Math.max(1, head.size))) * (narrow ? 0.6 : 1)
      // Someone who asks for the regulation should see the regulation.
      * (/\b(regulat\w+ (authority|citation)|cfr|which regulation)\b/i.test(q) && ix.sources[src].kind === "cfr" ? 1.4 : 1) };
  }).sort((a, b) => b.score - a.score);
  // The best section must hold enough of what the visitor typed (rare words count more), or nothing is shown.
  if (!asked.size || !ranked.length) return [];
  if (!ALSO.some(([re]) => re.test(q))) {
    const rarity = (w: string) => Math.log(1 + n / Math.max(1, open(ix, w).length));
    const all = [...asked].reduce((a, w) => a + rarity(w), 0);
    const held = [...asked].filter((w) => open(ix, w).some(([i]) => i === ranked[0].i)).reduce((a, w) => a + rarity(w), 0);
    if (held / all < 0.4) return [];
  }
  const out: RuleHit[] = [];
  const perSource = new Map<number, number>();
  for (const { i, score } of ranked) {
    if (out.length >= limit || score < ranked[0].score * 0.45) break;
    const [s, heading, , paragraph] = ix.d[i];
    if ((perSource.get(s) ?? 0) >= 2) continue;
    perSource.set(s, (perSource.get(s) ?? 0) + 1);
    out.push({ source: ix.sources[s], heading, paragraph, score: Math.round(score * 10) / 10 });
  }
  return out;
}

/** The lettered paragraph of a regulation: (a), (b), ... in order. */
export function letteredParagraphs(full: string) {
  const groups: { letter: string; text: string }[] = [];
  let next = "a";
  for (const p of full.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)) {
    const m = p.match(/^\(([a-z])\)/);
    // "(i)" after "(h)" is the letter only when a "(2)"-style or "(j)" paragraph follows it, so it is kept with (h).
    if (m && m[1] === next) { groups.push({ letter: next, text: p }); next = String.fromCharCode(next.charCodeAt(0) + 1); }
    else if (groups.length) groups[groups.length - 1].text += `\n\n${p}`;
  }
  return groups;
}
export function paragraphText(full: string, letter: string): string | null {
  const groups = letteredParagraphs(full);
  const i = groups.findIndex((g) => g.letter === letter);
  if (i < 0) return null;
  return groups[i].text + (letter === "h" && groups[i + 1] ? `\n\n${groups[i + 1].text}` : "");
}

// A dated copy of the student aid regulations, used only when eCFR does not answer. Built by scripts/save-regulations.ts.
type Saved = { as_of: string; sections: Record<string, { title: string; text: string }> };
const load: Record<string, () => Promise<unknown>> = {
  600: () => import("./cfr/600.json"), 668: () => import("./cfr/668.json"), 674: () => import("./cfr/674.json"), 675: () => import("./cfr/675.json"),
  676: () => import("./cfr/676.json"), 685: () => import("./cfr/685.json"), 686: () => import("./cfr/686.json"), 690: () => import("./cfr/690.json"),
};
export const SAVED_PARTS = Object.keys(load);
export async function savedSection(section: string) {
  const part = section.split(".")[0];
  if (!Object.hasOwn(load, part)) return null;
  const { as_of, sections } = ((await load[part]()) as { default: Saved }).default;
  return Object.hasOwn(sections, section) ? { as_of, ...sections[section] } : null;
}

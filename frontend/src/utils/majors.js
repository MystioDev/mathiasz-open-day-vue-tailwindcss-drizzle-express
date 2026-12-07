export const SCHOOL_MAJORS = [
  {
    name: "Gyermek- és ifjúsági felügyelő",
    sector: "Szociális",
    dotClass: "bg-rose-400",
  },
  {
    name: "Informatikai rendszer- és alkalmazás-üzemeltető technikus",
    sector: "Informatika és távközlés",
    dotClass: "bg-sky-500",
  },
  {
    name: "Kertész",
    sector: "Mezőgazdaság és erdészet",
    dotClass: "bg-emerald-500",
  },
  {
    name: "Mezőgazdasági gépész",
    sector: "Mezőgazdaság és erdészet",
    dotClass: "bg-lime-600",
  },
  {
    name: "Sportedző (a sportág megjelölésével) - sportszervező",
    sector: "Sport",
    dotClass: "bg-amber-500",
  },
  {
    name: "Szoftverfejlesztő és -tesztelő",
    sector: "Informatika és távközlés",
    dotClass: "bg-cyan-500",
  },
  {
    name: "Szőlész-borász",
    sector: "Élelmiszeripar",
    dotClass: "bg-purple-500",
  },
  {
    name: "Vállalkozási ügyviteli ügyintéző",
    sector: "Gazdálkodás és menedzsment",
    dotClass: "bg-indigo-500",
  },
];

export const SCHOOL_MAJOR_NAMES = SCHOOL_MAJORS.map((m) => m.name);

export const GENERAL_MAJOR = "Általános";

const MAJOR_META_MAP = new Map(SCHOOL_MAJORS.map((m) => [m.name, m]));

export function getMajorMeta(majorName) {
  const found = MAJOR_META_MAP.get(majorName);
  if (found) return found;
  if (!majorName) {
    return { name: "", sector: "Összes szak megjelenítése", dotClass: "bg-emerald-600" };
  }
  return { name: majorName, sector: "Általános képzés", dotClass: "bg-slate-400" };
}

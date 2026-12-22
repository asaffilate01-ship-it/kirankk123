// A primary operating division is independent of the market, sector and legal issuer.
export const members = {
  "iTech Education": [
    "skillfinch",
    "stemcoach",
    "unipathway",
    "traindirekt",
    "lessonahead",
    "ilmvero",
  ],
  "iTech Automotive": [
    "zivvo",
    "zivvouk",
    "autohashi",
    "fleetsora",
    "motoresq",
    "viazeno",
    "parkpunkt",
    "depotmesh",
    "yetkiva",
  ],
  "iTech Compliance": [
    "haccora",
    "haccora-uk",
    "marktpass",
    "docuvera-de",
    "docuvera-uk",
    "tareevo",
  ],
  "iTech Care": [
    "amityos",
    "kinderstars",
    "kinderstarsuk",
    "beinstandplus",
    "nafsi",
    "saathera",
    "dearnext",
    "nearcura",
  ],
  "iTech Hospitality": ["dishbee", "eventplanrger", "eventplanruk", "rettio", "onyngo", "nimah"],
  "iTech Commerce": [
    "merqano",
    "zoryn",
    "bidlumo",
    "merqora",
    "pawivon",
    "deskivon",
    "formevyn",
    "glowevyn",
    "fixorlyn",
    "tripenvo",
    "drivaryn",
    "kidevia",
    "gearivon",
    "avenesto",
    "affivon",
  ],
  "iTech Finance": ["taxnuvia", "traderos", "zorynnexus", "taxcenda", "recovrable"],
  "iTech Property": [
    "immoviq",
    "gabley",
    "sharedbricks",
    "hmoflow",
    "gableyretrofit",
    "premisora",
    "craftvaro-uk",
    "craftvaro-de",
  ],
  "iTech Travel": [
    "dubaitrips",
    "marocways",
    "uzvoya",
    "hexareve",
    "bosporiva",
    "eastamira",
    "corazora",
    "fiftyroam",
    "canavelle",
    "rangvaya",
    "oceavela",
    "savansea",
    "nilevella",
    "adrilume",
    "marelyra",
    "iberaviva",
    "euralume",
    "farenivo",
    "niyyahnoor",
    "travenexa",
    "auvaneone",
  ],
  "iTech Sport": ["criclume", "kalethon"],
  "iTech Systems": ["omniqora"],
  "iTech Business Services": [
    "beratermarkt",
    "stellenxpert",
    "xpertjobs",
    "formationgenie",
    "lawquo",
    "cirqiva",
    "qiyavo",
    "tendryva",
  ],
  "iTech Creative": ["syndriva"],
  "iTech Community & Lifestyle": ["kiezio", "stylesyncuk", "stylesyncger", "baytcircle"],
} as const;
export type Division = keyof typeof members;
export const divisions = Object.keys(members) as Division[];
const index = new Map<string, Division>();
for (const division of divisions) {
  for (const id of members[division]) {
    if (index.has(id)) throw new Error("Duplicate primary division for " + id);
    index.set(id, division);
  }
}
export function divisionOf(id: string) {
  return index.get(id) ?? "Unassigned";
}
export function conflicts(
  titles: string[],
  catalogue: ReadonlyArray<{ title: string; division: string }>,
) {
  const selected = new Set(titles);
  return catalogue.some((row) => selected.has(row.title) && selected.has(row.division));
}

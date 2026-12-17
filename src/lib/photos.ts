// Photos from the Figma Archive (file j8iifitHBQPFGrSHbx649x, credits frame 52:10193).
// kg-* = the owner's own photos from krakowguide.info / .pro / .app (full rights).
// us-* = Unsplash License; shown as "Name / Unsplash".
// Keys that are not here fall back to the first photo of the Site with that slug.
import type { Site } from './data';

export type PhotoRef = { file: string; alt: string; credit: string; creditUrl?: string };

const OWN = 'Kraków Guide';
const own = (file: string, alt: string): PhotoRef => ({ file: `/photos/krakow/hb/${file}.jpg`, alt, credit: OWN, creditUrl: 'https://krakowguide.info' });
const unsplash = (file: string, alt: string, name: string, id: string): PhotoRef => ({
  file: `/photos/krakow/hb/${file}.jpg`,
  alt,
  credit: `${name} / Unsplash`,
  creditUrl: `https://unsplash.com/photos/${id}`,
});

export const PHOTOS: Record<string, PhotoRef> = {
  wieliczka: own('wieliczka-st-kinga-chapel', "St Kinga's Chapel in the Wieliczka Salt Mine: a carved salt altar under a chandelier"),
  auschwitz: own('auschwitz-birkenau-gate', 'The gate building of Auschwitz II-Birkenau with the railway track leading into it'),
  zakopane: own('zakopane', 'Wooden huts on a green meadow below the Tatra Mountains near Zakopane'),
  ojcow: own('ojcow-pieskowa-skala', 'Pieskowa Skała castle with white walls and red roofs above the wooded Prądnik valley'),
  'food-obwarzanek': own('food-obwarzanek', 'A hand holding an obwarzanek, a ring of bread with seeds, in front of Wawel'),
  'food-pierogi': own('food-pierogi-kompot', 'A plate of pierogi with sour cream on a blue dish'),
  'food-oscypek': own('food-oscypek-and-beer', 'Grilled oscypek cheese with cranberry and a glass of beer'),
  'food-street-food': own('food-street-food', 'Food stalls with yellow fronts and tables around a square in Kazimierz'),
  'food-cafe': own('food-cafe', 'A slice of fruit tart and a cup of tea on a café table'),
  'royal-route': own('royal-route', "Floriańska Street on the Royal Route, with St Mary's towers at the far end"),
  kazimierz: own('kazimierz', 'Café tables under old house fronts on a corner in Kazimierz'),
  'slowacki-theatre-stage': own('slowacki-theatre-stage', 'The red and gold auditorium of the Juliusz Słowacki Theatre'),
  'nowa-huta': own('nowa-huta-tour', 'An old Polish police car parked on a tree-lined street in Nowa Huta in autumn'),
  podgorze: own('podgorze', "St Joseph's Church in Podgórze, a brick neo-Gothic church with a tall spire"),
  'us-christmas-market': unsplash('us-christmas-market', 'A lit Christmas tree beside the Cloth Hall on the Main Market Square at night', 'Trudi Stevens', 'tJG3_uUfLC4'),
  'us-st-marys-christmas': unsplash('us-st-marys-christmas', "St Mary's Basilica towers behind Christmas lights on the Main Market Square", 'Yevhenii Dubrovskyi', 'lpeOGbQ7eqg'),
  'us-paczki': unsplash('us-paczki', 'Three pączki, Polish filled doughnuts dusted with sugar, one bitten open', 'Karolina Kołodziejczak', 'r22iesHiNC4'),
  'us-easter-painted-eggs': unsplash('us-easter-painted-eggs', 'A basket of hand-painted Easter eggs', 'Lidia Stawinska', 'XdZNb_wOCzI'),
};

/** A photo by key: an Archive photo, or the first photo of the Site with that slug. */
export function photoFor(key: string | undefined, sites: Site[]): PhotoRef | null {
  if (!key) return null;
  if (PHOTOS[key]) return PHOTOS[key];
  const p = sites.find((s) => s.data.slug === key)?.data.photos[0];
  return p ? { file: p.file, alt: p.alt, credit: p.credit, creditUrl: p.creditUrl } : null;
}

/** Credits for the illustrated hero maps (photo cards inside the map image). */
export const MAP_CREDITS: Record<string, string> = {
  home: "Map photos: Wikimedia Commons contributors (see each Site's page and Photo credits)",
  kazimierz: "Map photos: Wikimedia Commons contributors (see each Site's page and Photo credits)",
  sites: 'Map photos: Kraków Guide',
  explore: 'Map photos: Kraków Guide; Dominic Chasse, Svitlana and Aga Silva / Unsplash',
  food: 'Map photos: Kraków Guide',
  plan: 'Map photos: Kraków Guide; Carl Malmer, Karol, Anton Tseiko and Jan Ryszka / Unsplash',
  events: 'Map photos: Kraków Guide; Trudi Stevens, Yevhenii Dubrovskyi, Carlos Cantero, Anton Tseiko, Ian Stauffer, Karolina Kołodziejczak and Lidia Stawinska / Unsplash',
  'day-trips': 'Map photos: Kraków Guide',
};

/** Card photo for a district: a Site photo for the Old Town and Wawel Hill, an Archive photo for the rest. */
export function districtPhoto(slug: string, sites: Site[]): PhotoRef | null {
  const key = slug === 'old-town' ? 'main-market-square' : slug === 'wawel-hill' ? 'wawel-castle' : slug;
  return photoFor(key, sites);
}

/** Hero map per district; districts without their own map yet use the city map. */
export const DISTRICT_MAP: Record<string, string> = { kazimierz: 'kazimierz' };

type GuideLike = { data: { slug: string; photos: { file: string; alt: string; credit: string; creditUrl?: string }[]; sites: string[] } };
/** Photo for a guide card: its own photo, else the photo of the day trip it plans, else the first linked Site photo. */
export function guidePhoto(g: GuideLike, sites: Site[], dayTrips: { guide?: string; photo: string }[] = []): PhotoRef | null {
  if (g.data.photos[0]) return g.data.photos[0];
  const trip = dayTrips.find((t) => t.guide === g.data.slug);
  if (trip) return photoFor(trip.photo, sites);
  for (const s of g.data.sites) {
    const p = photoFor(s, sites);
    if (p) return p;
  }
  return null;
}

/** Kinds of the branded photo placeholder (Figma Photo / Placeholder 41:2558). */
export type Placeholder = 'site' | 'food' | 'district' | 'trip' | 'event';

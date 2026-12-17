// Home hero background: four Pexels photos (Barcelona, Paris, Rome, Lisbon) joined side by side with soft
// seams and a navy fade on the left for the headline. Real photos, only crops, scaling, a warm tone and fades
// (no generated or altered landmarks). Chosen by the user on 2026-10-30. Each photo is credited on /credits.
export const HOME_HERO = {
  file: '/photos/home/hero-cities.jpg',
  alt: 'A Paris street, the Colosseum in Rome, Barcelona from above with the Sagrada Família, and a yellow tram in Lisbon',
  credit: 'Photos: Rockwell branding agency, detait, Image Hunter, Marcelo Verfe / Pexels',
};

export const HOME_HERO_PARTS = [
  { used: 'Home: Barcelona', credit: 'Rockwell branding agency / Pexels', creditUrl: 'https://www.pexels.com/@rockwell-branding-agency-85164430/', sourceUrl: 'https://www.pexels.com/photo/aerial-view-of-city-buildings-9022621/', alt: 'Aerial view of the Eixample grid with the Sagrada Família' },
  { used: 'Home: Paris', credit: 'detait / Pexels', creditUrl: 'https://www.pexels.com/@detait/', sourceUrl: 'https://www.pexels.com/photo/eiffel-tower-and-building-23938418/', alt: 'Paris buildings with the Eiffel Tower in the distance' },
  { used: 'Home: Rome', credit: 'Image Hunter / Pexels', creditUrl: 'https://www.pexels.com/@image-hunter-281453274/', sourceUrl: 'https://www.pexels.com/photo/brown-concrete-building-13092365/', alt: 'Arches of the Colosseum in Rome' },
  { used: 'Home: Lisbon', credit: 'Marcelo Verfe / Pexels', creditUrl: 'https://www.pexels.com/@marceloverfe/', sourceUrl: 'https://www.pexels.com/photo/tram-on-city-street-19513514/', alt: 'Yellow tram 28 on a Lisbon street' },
].map((p) => ({ ...p, href: '/', photo: { file: '/photos/home/hero-cities.jpg', alt: p.alt, credit: p.credit, creditUrl: p.creditUrl, source: 'pexels', sourceUrl: p.sourceUrl, license: 'pexels' } }));

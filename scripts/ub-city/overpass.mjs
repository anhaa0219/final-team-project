// Downloads central Ulaanbaatar from the Overpass API (data © OpenStreetMap contributors, ODbL).
const BOX = '(47.9115,106.8965,47.9245,106.9335)';
const MIRRORS = ['https://overpass-api.de', 'https://overpass.private.coffee'];
const QUERY = `[out:json][timeout:180];(
  way["building"]${BOX};relation["building"]${BOX};way["highway"]${BOX};
  way["leisure"]${BOX};way["landuse"]${BOX};way["amenity"="parking"]${BOX};
  way["place"="square"]${BOX};relation["type"="multipolygon"]${BOX};
  node["historic"="memorial"]${BOX};node["natural"="tree"]${BOX};node["highway"="crossing"]${BOX};
);out geom;`;

/** Every element the bake needs, with geometry, retried across mirrors when busy. */
export async function download() {
  for (let attempt = 0; attempt < 6; attempt++) {
    const mirror = MIRRORS[attempt % MIRRORS.length];
    try {
      const response = await fetch(`${mirror}/api/interpreter`, {
        method: 'POST',
        headers: { 'User-Agent': 'city-backdrop-bake/1.0' },
        body: new URLSearchParams({ data: QUERY }),
      });
      if (response.ok) return (await response.json()).elements;
      console.error(`${mirror}: ${response.status}, retrying`);
    } catch (error) {
      console.error(`${mirror}: ${error.message}, retrying`);
    }
    await new Promise((resolve) => setTimeout(resolve, 10000 * (attempt + 1)));
  }
  throw new Error('Overpass is unavailable; try again later.');
}

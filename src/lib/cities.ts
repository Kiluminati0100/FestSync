// Indian cities supported by FestSync.
export type CityCoord = { name: string; lat: number; lng: number };

export const CITY_COORDS: CityCoord[] = [
  { name: "Delhi", lat: 28.6139, lng: 77.209 },
  { name: "New Delhi", lat: 28.6139, lng: 77.209 },
  { name: "Mumbai", lat: 19.076, lng: 72.8777 },
  { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { name: "Hyderabad", lat: 17.385, lng: 78.4867 },
  { name: "Pune", lat: 18.5204, lng: 73.8567 },
  { name: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
  { name: "Jaipur", lat: 26.9124, lng: 75.7873 },
  { name: "Lucknow", lat: 26.8467, lng: 80.9462 },
  { name: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  { name: "Kochi", lat: 9.9312, lng: 76.2673 },
  { name: "Indore", lat: 22.7196, lng: 75.8577 },
  { name: "Bhopal", lat: 23.2599, lng: 77.4126 },
  { name: "Surat", lat: 21.1702, lng: 72.8311 },
  { name: "Vadodara", lat: 22.3072, lng: 73.1812 },
  { name: "Coimbatore", lat: 11.0168, lng: 76.9558 },
  { name: "Nagpur", lat: 21.1458, lng: 79.0882 },
  { name: "Visakhapatnam", lat: 17.6868, lng: 83.2185 },
  { name: "Patna", lat: 25.5941, lng: 85.1376 },
  { name: "Guwahati", lat: 26.1445, lng: 91.7362 },
];

export const HOME_CITIES: string[] = [
  "Delhi", "Mumbai", "Bengaluru", "Chennai", "Kolkata", "Hyderabad",
  "Pune", "Jaipur", "Ahmedabad", "Chandigarh", "Kochi", "Lucknow",
  "Indore", "Surat", "Bhopal",
];

export const ALL_CITIES: string[] = CITY_COORDS.map((c) => c.name).sort((a, b) => a.localeCompare(b));

const EARTH_RADIUS_KM = 6371;

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function toRad(deg: number) { return (deg * Math.PI) / 180; }

export function nearestCity(lat: number, lng: number): CityCoord | null {
  let best: CityCoord | null = null;
  let bestDist = Infinity;
  for (const c of CITY_COORDS) {
    const d = haversineKm({ lat, lng }, c);
    if (d < bestDist) { bestDist = d; best = c; }
  }
  return best;
}

export function citiesWithinRadius(cityName: string, radiusKm: number): string[] {
  const center = CITY_COORDS.find((c) => c.name === cityName);
  if (!center) return [cityName];
  return CITY_COORDS.filter((c) => haversineKm(center, c) <= radiusKm).map((c) => c.name);
}

export const RADIUS_OPTIONS = [
  { value: 5, label: "5 km" }, { value: 10, label: "10 km" },
  { value: 25, label: "25 km" }, { value: 50, label: "50 km" },
  { value: 100, label: "100 km" },
];
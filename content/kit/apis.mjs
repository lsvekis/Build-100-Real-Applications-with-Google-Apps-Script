// Prepared API responses for Collection 7. Each follows the documented shape of a real,
// documented API (checked 17 December 2026); the values are sample data written for the
// academy, so lessons are reproducible and never depend on the network.
export const JP = "https://jsonplaceholder.typicode.com";
export const METEO = "https://api.open-meteo.com/v1/forecast";
export const GEO = "https://geocoding-api.open-meteo.com/v1/search";
export const FX = "https://api.frankfurter.dev/v1";

const user = (id, name, username, email, city, lat, lng, company, phone, website) => ({
  id, name, username, email,
  address: { street: id * 11 + " Harbour Street", suite: "Suite " + (100 + id), city, zipcode: "M5V " + id + "A" + id, geo: { lat, lng } },
  phone, website, company: { name: company, catchPhrase: "Practical tools for teams", bs: "sample data" },
});
export const USERS = [
  user(1, "Ana Silva", "anasilva", "ana@example.com", "Toronto", "43.6532", "-79.3832", "Northwind Studio", "416-555-0101", "northwind.example"),
  user(2, "Ben Okafor", "benok", "ben@example.org", "Ottawa", "45.4215", "-75.6972", "Contoso Supplies", "613-555-0102", "contoso.example"),
  user(3, "Keiko Tanaka", "keikot", "keiko@example.net", "Montreal", "45.5019", "-73.5674", "Fabrikam Labs", "514-555-0103", "fabrikam.example"),
  user(4, "Dana Roy", "danaroy", "dana@example.com", "Halifax", "44.6488", "-63.5752", "Northwind Studio", "902-555-0104", "northwind.example"),
  user(5, "Omar Haddad", "omarh", "omar@example.org", "Calgary", "51.0447", "-114.0719", "Tailspin Toys", "403-555-0105", "tailspin.example"),
];
export const MORE_USERS = [
  user(6, "Priya Nair", "priyan", "priya@example.com", "Winnipeg", "49.8951", "-97.1384", "Fabrikam Labs", "204-555-0106", "fabrikam.example"),
  user(7, "Sam Rivera", "samr", "sam@example.net", "Vancouver", "49.2827", "-123.1207", "Contoso Supplies", "604-555-0107", "contoso.example"),
  Object.assign(user(8, "Lee Chen", "leec", "lee@example.com", "Regina", "50.4452", "-104.6189", "", "306-555-0108", ""), { company: null, website: null }),
];

export const fixture = (url, body, extra) => Object.assign({ url, body }, extra || {});

// JSONPlaceholder /todos shape: { userId, id, title, completed } (sample titles).
const todo = (userId, id, title, completed) => ({ userId, id, title, completed });
export const TODOS = [
  todo(1, 1, "Order printer paper", false),
  todo(1, 2, "Book the training room", true),
  todo(2, 3, "Send the March invoice", true),
  todo(2, 4, "Update the price list", false),
  todo(3, 5, "Review the lab safety sheet", true),
  todo(3, 6, "Archive last year's reports", false),
  todo(4, 7, "Plan the team lunch", false),
  todo(5, 8, "Check the stock count", true),
];

// Open-Meteo forecast response shape (daily variables), documented at https://open-meteo.com/en/docs.
// days: [date, max, min, precipitation, weather_code]
export function meteo(lat, lng, days, extra) {
  const col = (i) => days.map(d => d[i]);
  return Object.assign({
    url: METEO, query: { latitude: String(lat), longitude: String(lng) },
    body: {
      latitude: lat, longitude: lng, generationtime_ms: 0.1, utc_offset_seconds: -14400,
      timezone: "America/Toronto", timezone_abbreviation: "GMT-4", elevation: 100,
      daily_units: { time: "iso8601", temperature_2m_max: "°C", temperature_2m_min: "°C", precipitation_sum: "mm", weather_code: "wmo code" },
      daily: { time: col(0), temperature_2m_max: col(1), temperature_2m_min: col(2), precipitation_sum: col(3), weather_code: col(4) },
    },
    note: "Open-Meteo forecast (sample values) for " + lat + ", " + lng,
  }, extra || {});
}

// Frankfurter (https://frankfurter.dev) response shapes: /latest and /{start}..{end}.
// Sample reference rates for 1 CAD; the real values differ.
export const FX_RATES = {
  "2026-03-09": { EUR: 0.6421, GBP: 0.5398, USD: 0.6985 },
  "2026-03-10": { EUR: 0.6433, GBP: 0.5405, USD: 0.7002 },
  "2026-03-11": { EUR: 0.6419, GBP: 0.5391, USD: 0.6978 },
  "2026-03-12": { EUR: 0.6410, GBP: 0.5387, USD: 0.6964 },
  "2026-03-13": { EUR: 0.6428, GBP: 0.5402, USD: 0.6991 },
};
export const fxLatest = (date) => ({ url: FX + "/latest", query: { base: "CAD" }, body: { amount: 1, base: "CAD", date, rates: FX_RATES[date] }, note: "Frankfurter /latest (sample rates)" });
export function fxSeries(start, end) {
  const rates = {};
  Object.keys(FX_RATES).filter(d => d >= start && d <= end).forEach(d => { rates[d] = FX_RATES[d]; });
  return { url: FX + "/" + start + ".." + end, query: { base: "CAD" }, body: { amount: 1, base: "CAD", start_date: start, end_date: end, rates }, note: "Frankfurter time series (sample rates)" };
}

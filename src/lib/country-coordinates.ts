/**
 * Country coordinates lookup
 * Maps country names to approximate latitude/longitude for globe markers
 */

export interface CountryCoordinates {
  lat: number;
  lng: number;
  name: string;
}

// Common country coordinates (center points)
export const countryCoordinates: Record<string, CountryCoordinates> = {
  // Africa
  "afghanistan": { lat: 33.9391, lng: 67.7100, name: "Afghanistan" },
  "algeria": { lat: 28.0339, lng: 1.6596, name: "Algeria" },
  "angola": { lat: -11.2027, lng: 17.8739, name: "Angola" },
  "benin": { lat: 9.3077, lng: 2.3158, name: "Benin" },
  "botswana": { lat: -22.3285, lng: 24.6849, name: "Botswana" },
  "burkina faso": { lat: 12.2383, lng: -1.5616, name: "Burkina Faso" },
  "burundi": { lat: -3.3731, lng: 29.9189, name: "Burundi" },
  "cameroon": { lat: 7.3697, lng: 12.3547, name: "Cameroon" },
  "central african republic": { lat: 6.6111, lng: 20.9394, name: "Central African Republic" },
  "chad": { lat: 15.4542, lng: 18.7322, name: "Chad" },
  "congo": { lat: -0.2280, lng: 15.8277, name: "Republic of Congo" },
  "republic of the congo": { lat: -0.2280, lng: 15.8277, name: "Republic of Congo" },
  "democratic republic of the congo": { lat: -4.0383, lng: 21.7587, name: "Democratic Republic of the Congo" },
  "drc": { lat: -4.0383, lng: 21.7587, name: "Democratic Republic of the Congo" },
  "djibouti": { lat: 11.8251, lng: 42.5903, name: "Djibouti" },
  "egypt": { lat: 26.8206, lng: 30.8025, name: "Egypt" },
  "eritrea": { lat: 15.1794, lng: 39.7823, name: "Eritrea" },
  "ethiopia": { lat: 9.1450, lng: 40.4897, name: "Ethiopia" },
  "gabon": { lat: -0.8037, lng: 11.6094, name: "Gabon" },
  "gambia": { lat: 13.4432, lng: -15.3101, name: "Gambia" },
  "ghana": { lat: 7.9465, lng: -1.0232, name: "Ghana" },
  "guinea": { lat: 9.9456, lng: -9.6966, name: "Guinea" },
  "guinea-bissau": { lat: 11.8037, lng: -15.1804, name: "Guinea-Bissau" },
  "kenya": { lat: -0.0236, lng: 37.9062, name: "Kenya" },
  "lesotho": { lat: -29.6100, lng: 28.2336, name: "Lesotho" },
  "liberia": { lat: 6.4281, lng: -9.4295, name: "Liberia" },
  "libya": { lat: 26.3351, lng: 17.2283, name: "Libya" },
  "madagascar": { lat: -18.7669, lng: 46.8691, name: "Madagascar" },
  "malawi": { lat: -13.2543, lng: 34.3015, name: "Malawi" },
  "mali": { lat: 17.5707, lng: -3.9962, name: "Mali" },
  "mauritania": { lat: 21.0079, lng: -10.9408, name: "Mauritania" },
  "morocco": { lat: 31.7917, lng: -7.0926, name: "Morocco" },
  "mozambique": { lat: -18.6657, lng: 35.5296, name: "Mozambique" },
  "namibia": { lat: -22.9576, lng: 18.4904, name: "Namibia" },
  "niger": { lat: 17.6078, lng: 8.0817, name: "Niger" },
  "nigeria": { lat: 9.0820, lng: 8.6753, name: "Nigeria" },
  "rwanda": { lat: -1.9403, lng: 29.8739, name: "Rwanda" },
  "senegal": { lat: 14.4974, lng: -14.4524, name: "Senegal" },
  "sierra leone": { lat: 8.4606, lng: -11.7799, name: "Sierra Leone" },
  "somalia": { lat: 5.1521, lng: 46.1996, name: "Somalia" },
  "south africa": { lat: -30.5595, lng: 22.9375, name: "South Africa" },
  "south sudan": { lat: 6.8770, lng: 31.3070, name: "South Sudan" },
  "sudan": { lat: 12.8628, lng: 30.2176, name: "Sudan" },
  "tanzania": { lat: -6.3690, lng: 34.8888, name: "Tanzania" },
  "togo": { lat: 8.6195, lng: 0.8248, name: "Togo" },
  "tunisia": { lat: 33.8869, lng: 9.5375, name: "Tunisia" },
  "uganda": { lat: 1.3733, lng: 32.2903, name: "Uganda" },
  "zambia": { lat: -13.1339, lng: 27.8493, name: "Zambia" },
  "zimbabwe": { lat: -19.0154, lng: 29.1549, name: "Zimbabwe" },

  // Americas
  "argentina": { lat: -38.4161, lng: -63.6167, name: "Argentina" },
  "bolivia": { lat: -16.2902, lng: -63.5887, name: "Bolivia" },
  "brazil": { lat: -14.2350, lng: -51.9253, name: "Brazil" },
  "canada": { lat: 56.1304, lng: -106.3468, name: "Canada" },
  "chile": { lat: -35.6751, lng: -71.5430, name: "Chile" },
  "colombia": { lat: 4.5709, lng: -74.2973, name: "Colombia" },
  "costa rica": { lat: 9.7489, lng: -83.7534, name: "Costa Rica" },
  "cuba": { lat: 21.5218, lng: -77.7812, name: "Cuba" },
  "dominican republic": { lat: 18.7357, lng: -70.1627, name: "Dominican Republic" },
  "ecuador": { lat: -1.8312, lng: -78.1834, name: "Ecuador" },
  "el salvador": { lat: 13.7942, lng: -88.8965, name: "El Salvador" },
  "guatemala": { lat: 15.7835, lng: -90.2308, name: "Guatemala" },
  "haiti": { lat: 18.9712, lng: -72.2852, name: "Haiti" },
  "honduras": { lat: 15.2000, lng: -86.2419, name: "Honduras" },
  "mexico": { lat: 23.6345, lng: -102.5528, name: "Mexico" },
  "nicaragua": { lat: 12.8654, lng: -85.2072, name: "Nicaragua" },
  "panama": { lat: 8.5380, lng: -80.7821, name: "Panama" },
  "paraguay": { lat: -23.4425, lng: -58.4438, name: "Paraguay" },
  "peru": { lat: -9.1900, lng: -75.0152, name: "Peru" },
  "united states": { lat: 37.0902, lng: -95.7129, name: "United States" },
  "usa": { lat: 37.0902, lng: -95.7129, name: "United States" },
  "uruguay": { lat: -32.5228, lng: -55.7658, name: "Uruguay" },
  "venezuela": { lat: 6.4238, lng: -66.5897, name: "Venezuela" },

  // Asia
  "bangladesh": { lat: 23.6850, lng: 90.3563, name: "Bangladesh" },
  "cambodia": { lat: 12.5657, lng: 104.9910, name: "Cambodia" },
  "china": { lat: 35.8617, lng: 104.1954, name: "China" },
  "india": { lat: 20.5937, lng: 78.9629, name: "India" },
  "indonesia": { lat: -0.7893, lng: 113.9213, name: "Indonesia" },
  "iran": { lat: 32.4279, lng: 53.6880, name: "Iran" },
  "iraq": { lat: 33.2232, lng: 43.6793, name: "Iraq" },
  "japan": { lat: 36.2048, lng: 138.2529, name: "Japan" },
  "jordan": { lat: 30.5852, lng: 36.2384, name: "Jordan" },
  "kazakhstan": { lat: 48.0196, lng: 66.9237, name: "Kazakhstan" },
  "kyrgyzstan": { lat: 41.2044, lng: 74.7661, name: "Kyrgyzstan" },
  "laos": { lat: 19.8563, lng: 102.4955, name: "Laos" },
  "lebanon": { lat: 33.8547, lng: 35.8623, name: "Lebanon" },
  "malaysia": { lat: 4.2105, lng: 101.9758, name: "Malaysia" },
  "myanmar": { lat: 21.9162, lng: 95.9560, name: "Myanmar" },
  "burma": { lat: 21.9162, lng: 95.9560, name: "Myanmar" },
  "nepal": { lat: 28.3949, lng: 84.1240, name: "Nepal" },
  "north korea": { lat: 40.3399, lng: 127.5101, name: "North Korea" },
  "pakistan": { lat: 30.3753, lng: 69.3451, name: "Pakistan" },
  "philippines": { lat: 12.8797, lng: 121.7740, name: "Philippines" },
  "saudi arabia": { lat: 23.8859, lng: 45.0792, name: "Saudi Arabia" },
  "singapore": { lat: 1.3521, lng: 103.8198, name: "Singapore" },
  "south korea": { lat: 35.9078, lng: 127.7669, name: "South Korea" },
  "sri lanka": { lat: 7.8731, lng: 80.7718, name: "Sri Lanka" },
  "syria": { lat: 34.8021, lng: 38.9968, name: "Syria" },
  "taiwan": { lat: 23.6978, lng: 120.9605, name: "Taiwan" },
  "tajikistan": { lat: 38.8610, lng: 71.2761, name: "Tajikistan" },
  "thailand": { lat: 15.8700, lng: 100.9925, name: "Thailand" },
  "turkey": { lat: 38.9637, lng: 35.2433, name: "Turkey" },
  "turkmenistan": { lat: 38.9697, lng: 59.5563, name: "Turkmenistan" },
  "united arab emirates": { lat: 23.4241, lng: 53.8478, name: "United Arab Emirates" },
  "uzbekistan": { lat: 41.3775, lng: 64.5853, name: "Uzbekistan" },
  "vietnam": { lat: 14.0583, lng: 108.2772, name: "Vietnam" },
  "yemen": { lat: 15.5527, lng: 48.5164, name: "Yemen" },

  // Europe
  "albania": { lat: 41.1533, lng: 20.1683, name: "Albania" },
  "armenia": { lat: 40.0691, lng: 45.0382, name: "Armenia" },
  "austria": { lat: 47.5162, lng: 14.5501, name: "Austria" },
  "azerbaijan": { lat: 40.1431, lng: 47.5769, name: "Azerbaijan" },
  "belarus": { lat: 53.7098, lng: 27.9534, name: "Belarus" },
  "belgium": { lat: 50.5039, lng: 4.4699, name: "Belgium" },
  "bosnia and herzegovina": { lat: 43.9159, lng: 17.6791, name: "Bosnia and Herzegovina" },
  "bulgaria": { lat: 42.7339, lng: 25.4858, name: "Bulgaria" },
  "croatia": { lat: 45.1000, lng: 15.2000, name: "Croatia" },
  "cyprus": { lat: 35.1264, lng: 33.4299, name: "Cyprus" },
  "czech republic": { lat: 49.8175, lng: 15.4730, name: "Czech Republic" },
  "denmark": { lat: 56.2639, lng: 9.5018, name: "Denmark" },
  "estonia": { lat: 58.5953, lng: 25.0136, name: "Estonia" },
  "finland": { lat: 61.9241, lng: 25.7482, name: "Finland" },
  "france": { lat: 46.2276, lng: 2.2137, name: "France" },
  "georgia": { lat: 42.3154, lng: 43.3569, name: "Georgia" },
  "germany": { lat: 51.1657, lng: 10.4515, name: "Germany" },
  "greece": { lat: 39.0742, lng: 21.8243, name: "Greece" },
  "hungary": { lat: 47.1625, lng: 19.5033, name: "Hungary" },
  "iceland": { lat: 64.9631, lng: -19.0208, name: "Iceland" },
  "ireland": { lat: 53.4129, lng: -8.2439, name: "Ireland" },
  "italy": { lat: 41.8719, lng: 12.5674, name: "Italy" },
  "latvia": { lat: 56.8796, lng: 24.6032, name: "Latvia" },
  "lithuania": { lat: 55.1694, lng: 23.8813, name: "Lithuania" },
  "macedonia": { lat: 41.5124, lng: 21.7453, name: "North Macedonia" },
  "north macedonia": { lat: 41.5124, lng: 21.7453, name: "North Macedonia" },
  "moldova": { lat: 47.4116, lng: 28.3699, name: "Moldova" },
  "montenegro": { lat: 42.7087, lng: 19.3744, name: "Montenegro" },
  "netherlands": { lat: 52.1326, lng: 5.2913, name: "Netherlands" },
  "norway": { lat: 60.4720, lng: 8.4689, name: "Norway" },
  "poland": { lat: 51.9194, lng: 19.1451, name: "Poland" },
  "portugal": { lat: 39.3999, lng: -8.2245, name: "Portugal" },
  "romania": { lat: 45.9432, lng: 24.9668, name: "Romania" },
  "russia": { lat: 61.5240, lng: 105.3188, name: "Russia" },
  "serbia": { lat: 44.0165, lng: 21.0059, name: "Serbia" },
  "slovakia": { lat: 48.6690, lng: 19.6990, name: "Slovakia" },
  "slovenia": { lat: 46.1512, lng: 14.9955, name: "Slovenia" },
  "spain": { lat: 40.4637, lng: -3.7492, name: "Spain" },
  "sweden": { lat: 60.1282, lng: 18.6435, name: "Sweden" },
  "switzerland": { lat: 46.8182, lng: 8.2275, name: "Switzerland" },
  "ukraine": { lat: 48.3794, lng: 31.1656, name: "Ukraine" },
  "united kingdom": { lat: 55.3781, lng: -3.4360, name: "United Kingdom" },
  "uk": { lat: 55.3781, lng: -3.4360, name: "United Kingdom" },

  // Oceania
  "australia": { lat: -25.2744, lng: 133.7751, name: "Australia" },
  "fiji": { lat: -17.7134, lng: 178.0650, name: "Fiji" },
  "new zealand": { lat: -40.9006, lng: 174.8860, name: "New Zealand" },
  "papua new guinea": { lat: -6.3150, lng: 143.9555, name: "Papua New Guinea" },
  "solomon islands": { lat: -9.6457, lng: 160.1562, name: "Solomon Islands" },
  "vanuatu": { lat: -15.3767, lng: 166.9592, name: "Vanuatu" },

  // Middle East
  "bahrain": { lat: 25.9304, lng: 50.6378, name: "Bahrain" },
  "israel": { lat: 31.0461, lng: 34.8516, name: "Israel" },
  "kuwait": { lat: 29.3117, lng: 47.4818, name: "Kuwait" },
  "oman": { lat: 21.4735, lng: 55.9754, name: "Oman" },
  "palestine": { lat: 31.9522, lng: 35.2332, name: "Palestine" },
  "gaza": { lat: 31.3547, lng: 34.3088, name: "Gaza" },
  "qatar": { lat: 25.3548, lng: 51.1839, name: "Qatar" },

  // Caribbean
  "bahamas": { lat: 25.0343, lng: -77.3963, name: "Bahamas" },
  "barbados": { lat: 13.1939, lng: -59.5432, name: "Barbados" },
  "jamaica": { lat: 18.1096, lng: -77.2975, name: "Jamaica" },
  "trinidad and tobago": { lat: 10.6918, lng: -61.2225, name: "Trinidad and Tobago" },

  // Special regions
  "kashmir": { lat: 33.7782, lng: 76.5762, name: "Kashmir" },
  "kurdistan": { lat: 36.2048, lng: 44.0091, name: "Kurdistan Region" },
  "western sahara": { lat: 24.2155, lng: -12.8858, name: "Western Sahara" },
  "golan heights": { lat: 33.0000, lng: 35.7500, name: "Golan Heights" },
  "west bank": { lat: 31.9464, lng: 35.3027, name: "West Bank" },
};

/**
 * Get coordinates for a country name
 * @param countryName - Country name (case-insensitive)
 * @returns CountryCoordinates or null if not found
 */
export function getCountryCoordinates(countryName: string): CountryCoordinates | null {
  const normalized = countryName.toLowerCase().trim();

  // Direct lookup
  if (countryCoordinates[normalized]) {
    return countryCoordinates[normalized];
  }

  // Try partial matches
  for (const [key, coords] of Object.entries(countryCoordinates)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return coords;
    }
  }

  return null;
}

/**
 * Extract countries from RSS content
 * @param content - HTML content from RSS item
 * @returns Array of country names
 */
export function extractCountriesFromContent(content: string): string[] {
  const countries: string[] = [];

  // Look for "Countries: X, Y, Z" pattern
  const countriesMatch = content.match(/Countries?:\s*([^<\n]+)/i);
  if (countriesMatch) {
    const countryList = countriesMatch[1].split(",").map((c) => c.trim());
    countries.push(...countryList);
  }

  return countries.filter((c) => c.length > 0);
}

/**
 * Get coordinates for multiple countries
 * @param countryNames - Array of country names
 * @returns Array of coordinates
 */
export function getCoordinatesForCountries(countryNames: string[]): CountryCoordinates[] {
  const coords: CountryCoordinates[] = [];

  for (const name of countryNames) {
    const coord = getCountryCoordinates(name);
    if (coord) {
      coords.push(coord);
    }
  }

  return coords;
}

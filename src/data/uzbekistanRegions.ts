/**
 * O'zbekiston ma'muriy hududlari bazasi.
 * 12 viloyat + Toshkent shahri + Qoraqalpog'iston Respublikasi.
 * Koordinatalar — tuman/shahar markazlarining taxminiy nuqtalari (WGS-84).
 */

export interface DistrictNode {
  name: string;
  lat: number;
  lon: number;
  isCenter?: boolean;
}

export interface RegionNode {
  id: string;
  name: string;
  /** Viloyat markazi */
  center: { lat: number; lon: number };
  districts: DistrictNode[];
}

export const UZBEKISTAN_REGIONS: RegionNode[] = [
  {
    id: "andijon",
    name: "Andijon viloyati",
    center: { lat: 40.7829, lon: 72.3442 },
    districts: [
      { name: "Andijon shahri", lat: 40.7829, lon: 72.3442, isCenter: true },
      { name: "Asaka", lat: 40.6415, lon: 72.2394 },
      { name: "Baliqchi", lat: 40.8767, lon: 72.0703 },
      { name: "Bo'z", lat: 40.6833, lon: 71.9333 },
      { name: "Buloqboshi", lat: 40.6167, lon: 72.4208 },
      { name: "Izboskan", lat: 40.8667, lon: 72.2500 },
      { name: "Jalolquduq", lat: 40.7333, lon: 72.6333 },
      { name: "Marhamat", lat: 40.4833, lon: 72.3167 },
      { name: "Oltinko'l", lat: 40.7500, lon: 71.9500 },
      { name: "Paxtaobod", lat: 40.9167, lon: 72.4833 },
      { name: "Qo'rg'ontepa", lat: 40.7333, lon: 72.7667 },
      { name: "Shahrixon", lat: 40.7167, lon: 72.0500 },
      { name: "Ulug'nor", lat: 40.6500, lon: 71.7000 },
      { name: "Xo'jaobod", lat: 40.8000, lon: 72.5667 },
      { name: "Andijon tumani", lat: 40.7500, lon: 72.4000 },
    ],
  },
  {
    id: "buxoro",
    name: "Buxoro viloyati",
    center: { lat: 39.7747, lon: 64.4286 },
    districts: [
      { name: "Buxoro shahri", lat: 39.7747, lon: 64.4286, isCenter: true },
      { name: "Buxoro tumani", lat: 39.8167, lon: 64.4500 },
      { name: "G'ijduvon", lat: 40.1000, lon: 64.6833 },
      { name: "Jondor", lat: 39.7500, lon: 64.1167 },
      { name: "Kogon", lat: 39.7167, lon: 64.5500 },
      { name: "Olot", lat: 39.4200, lon: 63.8500 },
      { name: "Peshku", lat: 40.0500, lon: 64.1500 },
      { name: "Qorako'l", lat: 39.5000, lon: 63.8500 },
      { name: "Qorovulbozor", lat: 39.5000, lon: 64.7833 },
      { name: "Romitan", lat: 39.9333, lon: 64.3833 },
      { name: "Shofirkon", lat: 40.1167, lon: 64.5000 },
      { name: "Vobkent", lat: 40.0167, lon: 64.5167 },
    ],
  },
  {
    id: "fargona",
    name: "Farg'ona viloyati",
    center: { lat: 40.3864, lon: 71.7864 },
    districts: [
      { name: "Farg'ona shahri", lat: 40.3864, lon: 71.7864, isCenter: true },
      { name: "Bag'dod", lat: 40.4500, lon: 71.2167 },
      { name: "Buvayda", lat: 40.6167, lon: 71.2333 },
      { name: "Dang'ara", lat: 40.5833, lon: 70.9000 },
      { name: "Farg'ona tumani", lat: 40.1667, lon: 71.7333 },
      { name: "Furqat", lat: 40.4833, lon: 70.9833 },
      { name: "Marg'ilon", lat: 40.4711, lon: 71.7242 },
      { name: "Oltiariq", lat: 40.3833, lon: 71.4833 },
      { name: "O'zbekiston", lat: 40.3667, lon: 70.9333 },
      { name: "Qo'qon", lat: 40.5286, lon: 70.9425 },
      { name: "Quva", lat: 40.5167, lon: 72.0667 },
      { name: "Quvasoy", lat: 40.3000, lon: 71.9667 },
      { name: "Rishton", lat: 40.3500, lon: 71.2833 },
      { name: "Toshloq", lat: 40.5333, lon: 71.7667 },
      { name: "Uchko'prik", lat: 40.5333, lon: 71.0333 },
      { name: "Yozyovon", lat: 40.6667, lon: 71.7333 },
    ],
  },
  {
    id: "jizzax",
    name: "Jizzax viloyati",
    center: { lat: 40.1158, lon: 67.8422 },
    districts: [
      { name: "Jizzax shahri", lat: 40.1158, lon: 67.8422, isCenter: true },
      { name: "Arnasoy", lat: 40.6500, lon: 67.8500 },
      { name: "Baxmal", lat: 39.9500, lon: 67.5500 },
      { name: "Do'stlik", lat: 40.5333, lon: 68.0333 },
      { name: "Forish", lat: 40.3500, lon: 67.3000 },
      { name: "G'allaorol", lat: 40.0333, lon: 67.6000 },
      { name: "Mirzacho'l", lat: 40.4833, lon: 68.0500 },
      { name: "Paxtakor", lat: 40.3167, lon: 67.9500 },
      { name: "Sharof Rashidov", lat: 40.0500, lon: 67.8500 },
      { name: "Yangiobod", lat: 40.1000, lon: 68.1500 },
      { name: "Zafarobod", lat: 40.3500, lon: 68.1500 },
      { name: "Zarbdor", lat: 40.1833, lon: 68.1667 },
      { name: "Zomin", lat: 39.9667, lon: 68.4000 },
      { name: "Jizzax tumani", lat: 40.1000, lon: 67.8000 },
    ],
  },
  {
    id: "xorazm",
    name: "Xorazm viloyati",
    center: { lat: 41.5500, lon: 60.6333 },
    districts: [
      { name: "Urganch shahri", lat: 41.5500, lon: 60.6333, isCenter: true },
      { name: "Bog'ot", lat: 41.3500, lon: 60.8167 },
      { name: "Gurlan", lat: 41.8333, lon: 60.3833 },
      { name: "Hazorasp", lat: 41.3167, lon: 61.0833 },
      { name: "Qo'shko'pir", lat: 41.5333, lon: 60.3500 },
      { name: "Shovot", lat: 41.6667, lon: 60.3000 },
      { name: "Tuproqqal'a", lat: 41.4200, lon: 60.9800 },
      { name: "Xiva", lat: 41.3783, lon: 60.3639 },
      { name: "Xonqa", lat: 41.4667, lon: 60.7833 },
      { name: "Yangiariq", lat: 41.3667, lon: 60.6000 },
      { name: "Yangibozor", lat: 41.7167, lon: 60.5333 },
      { name: "Urganch tumani", lat: 41.5500, lon: 60.6000 },
    ],
  },
  {
    id: "namangan",
    name: "Namangan viloyati",
    center: { lat: 40.9983, lon: 71.6726 },
    districts: [
      { name: "Namangan shahri", lat: 40.9983, lon: 71.6726, isCenter: true },
      { name: "Chortoq", lat: 41.0667, lon: 71.8167 },
      { name: "Chust", lat: 41.0000, lon: 71.2333 },
      { name: "Davlatobod", lat: 40.9800, lon: 71.6000 },
      { name: "Kosonsoy", lat: 41.2500, lon: 71.5500 },
      { name: "Mingbuloq", lat: 40.8300, lon: 71.2800 },
      { name: "Norin", lat: 40.8700, lon: 71.7000 },
      { name: "Pop", lat: 40.8700, lon: 71.1000 },
      { name: "To'raqo'rg'on", lat: 41.0000, lon: 71.5000 },
      { name: "Uchqo'rg'on", lat: 41.1167, lon: 72.0833 },
      { name: "Uychi", lat: 41.0333, lon: 71.8500 },
      { name: "Yangi Namangan", lat: 40.9800, lon: 71.7000 },
      { name: "Yangiqo'rg'on", lat: 41.1833, lon: 71.7167 },
      { name: "Namangan tumani", lat: 40.9167, lon: 71.6000 },
    ],
  },
  {
    id: "navoiy",
    name: "Navoiy viloyati",
    center: { lat: 40.0844, lon: 65.3792 },
    districts: [
      { name: "Navoiy shahri", lat: 40.0844, lon: 65.3792, isCenter: true },
      { name: "G'ozg'on", lat: 40.6000, lon: 65.6667 },
      { name: "Karmana", lat: 40.1167, lon: 65.3667 },
      { name: "Konimex", lat: 40.2833, lon: 65.1333 },
      { name: "Navbahor", lat: 40.2700, lon: 65.3000 },
      { name: "Nurata", lat: 40.5667, lon: 65.6833 },
      { name: "Qiziltepa", lat: 40.0333, lon: 64.8500 },
      { name: "Tomdi", lat: 41.8000, lon: 64.6000 },
      { name: "Uchquduq", lat: 42.1500, lon: 63.5500 },
      { name: "Xatirchi", lat: 40.2000, lon: 65.9000 },
      { name: "Zarafshon", lat: 41.5833, lon: 64.2000 },
    ],
  },
  {
    id: "qashqadaryo",
    name: "Qashqadaryo viloyati",
    center: { lat: 38.8606, lon: 65.7891 },
    districts: [
      { name: "Qarshi shahri", lat: 38.8606, lon: 65.7891, isCenter: true },
      { name: "Chiroqchi", lat: 38.8333, lon: 66.5667 },
      { name: "Dehqonobod", lat: 38.3500, lon: 66.2000 },
      { name: "G'uzor", lat: 38.6167, lon: 66.2500 },
      { name: "Kasbi", lat: 38.9500, lon: 65.4000 },
      { name: "Kitob", lat: 39.1167, lon: 66.8833 },
      { name: "Ko'kdala", lat: 38.8500, lon: 66.3500 },
      { name: "Koson", lat: 39.0333, lon: 65.5833 },
      { name: "Mirishkor", lat: 38.9700, lon: 65.4000 },
      { name: "Muborak", lat: 39.2500, lon: 65.1500 },
      { name: "Nishon", lat: 38.6800, lon: 65.5500 },
      { name: "Qamashi", lat: 38.5667, lon: 66.4667 },
      { name: "Qarshi tumani", lat: 38.8167, lon: 65.6500 },
      { name: "Shahrisabz", lat: 39.0578, lon: 66.8342 },
      { name: "Yakkabog'", lat: 38.9667, lon: 66.6833 },
      { name: "Shahrisabz tumani", lat: 39.0500, lon: 66.8000 },
    ],
  },
  {
    id: "samarqand",
    name: "Samarqand viloyati",
    center: { lat: 39.6270, lon: 66.9750 },
    districts: [
      { name: "Samarqand shahri", lat: 39.6270, lon: 66.9750, isCenter: true },
      { name: "Bulung'ur", lat: 39.7667, lon: 67.2833 },
      { name: "Ishtixon", lat: 39.9667, lon: 66.4833 },
      { name: "Jomboy", lat: 39.7000, lon: 67.0900 },
      { name: "Kattaqo'rg'on", lat: 39.9000, lon: 66.2500 },
      { name: "Nurobod", lat: 39.6000, lon: 66.3500 },
      { name: "Oqdaryo", lat: 39.7500, lon: 66.9000 },
      { name: "Pastdarg'om", lat: 39.6600, lon: 66.8600 },
      { name: "Paxtachi", lat: 39.9200, lon: 65.9200 },
      { name: "Payariq", lat: 39.9800, lon: 66.9700 },
      { name: "Qo'shrabot", lat: 40.0200, lon: 66.5300 },
      { name: "Toyloq", lat: 39.5500, lon: 67.0500 },
      { name: "Urgut", lat: 39.4000, lon: 67.2500 },
      { name: "Samarqand tumani", lat: 39.6000, lon: 66.9000 },
    ],
  },
  {
    id: "sirdaryo",
    name: "Sirdaryo viloyati",
    center: { lat: 40.4897, lon: 68.7842 },
    districts: [
      { name: "Guliston shahri", lat: 40.4897, lon: 68.7842, isCenter: true },
      { name: "Boyovut", lat: 40.4000, lon: 68.7200 },
      { name: "Mirzaobod", lat: 40.5500, lon: 68.8500 },
      { name: "Oqoltin", lat: 40.6000, lon: 68.6000 },
      { name: "Sardoba", lat: 40.4300, lon: 68.4000 },
      { name: "Sayxunobod", lat: 40.5500, lon: 68.6000 },
      { name: "Shirin", lat: 40.2200, lon: 69.1300 },
      { name: "Sirdaryo tumani", lat: 40.8500, lon: 68.6500 },
      { name: "Xovos", lat: 40.2000, lon: 68.7000 },
      { name: "Yangiyer", lat: 40.2667, lon: 68.8167 },
    ],
  },
  {
    id: "surxondaryo",
    name: "Surxondaryo viloyati",
    center: { lat: 37.2242, lon: 67.2783 },
    districts: [
      { name: "Termiz shahri", lat: 37.2242, lon: 67.2783, isCenter: true },
      { name: "Angor", lat: 37.4000, lon: 67.1000 },
      { name: "Bandixon", lat: 37.6000, lon: 67.2000 },
      { name: "Boysun", lat: 38.2000, lon: 67.2000 },
      { name: "Denov", lat: 38.2667, lon: 67.9000 },
      { name: "Jarqo'rg'on", lat: 37.5000, lon: 67.4200 },
      { name: "Muzrabot", lat: 37.3500, lon: 67.3000 },
      { name: "Qiziriq", lat: 37.5500, lon: 67.3500 },
      { name: "Qumqo'rg'on", lat: 37.8200, lon: 67.5700 },
      { name: "Sariosiyo", lat: 38.4000, lon: 67.9500 },
      { name: "Sherobod", lat: 37.6667, lon: 67.0000 },
      { name: "Sho'rchi", lat: 37.9000, lon: 67.7000 },
      { name: "Uzun", lat: 38.3000, lon: 68.0000 },
      { name: "Termiz tumani", lat: 37.3000, lon: 67.2000 },
    ],
  },
  {
    id: "toshkent-viloyati",
    name: "Toshkent viloyati",
    center: { lat: 41.0167, lon: 69.3500 },
    districts: [
      { name: "Nurafshon", lat: 41.0167, lon: 69.3500, isCenter: true },
      { name: "Angren", lat: 41.0167, lon: 70.0833 },
      { name: "Bekobod", lat: 40.2222, lon: 69.2697 },
      { name: "Bo'ka", lat: 40.8200, lon: 69.2000 },
      { name: "Bo'stonliq", lat: 41.5500, lon: 69.7700 },
      { name: "Chinoz", lat: 40.9333, lon: 68.7667 },
      { name: "Chirchiq", lat: 41.4667, lon: 69.5833 },
      { name: "Ohangaron", lat: 40.9000, lon: 69.6500 },
      { name: "Olmaliq", lat: 40.8447, lon: 69.5989 },
      { name: "Oqqo'rg'on", lat: 40.9000, lon: 69.1000 },
      { name: "O'rtachirchiq", lat: 41.3500, lon: 69.5500 },
      { name: "Parkent", lat: 41.3000, lon: 69.6833 },
      { name: "Piskent", lat: 40.8000, lon: 69.3500 },
      { name: "Qibray", lat: 41.2500, lon: 69.3000 },
      { name: "Quyichirchiq", lat: 41.3500, lon: 69.4000 },
      { name: "Toshkent tumani", lat: 41.2000, lon: 69.2000 },
      { name: "Yangiyo'l", lat: 41.1167, lon: 69.0500 },
      { name: "Yuqorichirchiq", lat: 41.4500, lon: 69.9000 },
      { name: "Zangiota", lat: 41.1500, lon: 69.1500 },
    ],
  },
  {
    id: "toshkent-shahri",
    name: "Toshkent shahri",
    center: { lat: 41.2995, lon: 69.2401 },
    districts: [
      { name: "Toshkent (markaz)", lat: 41.2995, lon: 69.2401, isCenter: true },
      { name: "Bektemir", lat: 41.2167, lon: 69.3333 },
      { name: "Chilonzor", lat: 41.2667, lon: 69.2000 },
      { name: "Mirobod", lat: 41.2833, lon: 69.2833 },
      { name: "Mirzo Ulug'bek", lat: 41.3167, lon: 69.3333 },
      { name: "Olmazor", lat: 41.3500, lon: 69.2167 },
      { name: "Sergeli", lat: 41.2167, lon: 69.2167 },
      { name: "Shayxontohur", lat: 41.3333, lon: 69.2333 },
      { name: "Uchtepa", lat: 41.2833, lon: 69.1667 },
      { name: "Yakkasaroy", lat: 41.2833, lon: 69.2500 },
      { name: "Yangihayot", lat: 41.1900, lon: 69.1600 },
      { name: "Yashnobod", lat: 41.2833, lon: 69.3333 },
      { name: "Yunusobod", lat: 41.3667, lon: 69.2833 },
    ],
  },
  {
    id: "qoraqalpogiston",
    name: "Qoraqalpog'iston Respublikasi",
    center: { lat: 42.4531, lon: 59.6103 },
    districts: [
      { name: "Nukus shahri", lat: 42.4531, lon: 59.6103, isCenter: true },
      { name: "Beruniy", lat: 41.6833, lon: 60.7500 },
      { name: "Chimboy", lat: 42.9333, lon: 59.7667 },
      { name: "Ellikqal'a", lat: 41.8500, lon: 60.9000 },
      { name: "Kegeyli", lat: 42.9000, lon: 59.6000 },
      { name: "Mo'ynoq", lat: 43.7667, lon: 59.0000 },
      { name: "Qanliko'l", lat: 43.1000, lon: 59.1000 },
      { name: "Qorao'zak", lat: 43.0000, lon: 60.0000 },
      { name: "Qo'ng'irot", lat: 43.0667, lon: 58.9000 },
      { name: "Shumanay", lat: 42.6300, lon: 59.0600 },
      { name: "Taxtako'pir", lat: 43.0000, lon: 60.3000 },
      { name: "Taxiatosh", lat: 42.3300, lon: 59.5700 },
      { name: "To'rtko'l", lat: 41.5500, lon: 61.0000 },
      { name: "Xalqobod", lat: 42.5000, lon: 59.5000 },
      { name: "Xo'jayli", lat: 42.4000, lon: 59.4500 },
      { name: "Nukus tumani", lat: 42.5000, lon: 59.5000 },
    ],
  },
];

export interface FlatLocation extends DistrictNode {
  id: string;
  regionId: string;
  regionName: string;
  label: string;
}

export const ALL_LOCATIONS: FlatLocation[] = UZBEKISTAN_REGIONS.flatMap((region) =>
  region.districts.map((district, index) => ({
    ...district,
    id: `${region.id}-${index}`,
    regionId: region.id,
    regionName: region.name,
    label: `${district.name}, ${region.name}`,
  })),
);

export const getRegionById = (id: string) => UZBEKISTAN_REGIONS.find((r) => r.id === id);

export function searchLocations(query: string, limit = 40): FlatLocation[] {
  const q = query.trim().toLowerCase().replace(/[ʻ‘'’`´]/g, "");
  if (!q) {
    return ALL_LOCATIONS.filter((l) => l.isCenter).slice(0, limit);
  }
  const normalize = (value: string) => value.toLowerCase().replace(/[ʻ‘'’`´]/g, "");
  return ALL_LOCATIONS.filter((location) => {
    const haystack = normalize(`${location.name} ${location.regionName}`);
    return haystack.includes(q);
  }).slice(0, limit);
}

export function findNearestLocation(lat: number, lon: number): FlatLocation {
  let best = ALL_LOCATIONS[0];
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const location of ALL_LOCATIONS) {
    const dLat = location.lat - lat;
    // uzunlik bo'yicha masofani kenglikka moslab hisobga olamiz
    const dLon = (location.lon - lon) * Math.cos((lat * Math.PI) / 180);
    const distance = dLat * dLat + dLon * dLon;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = location;
    }
  }
  return best;
}

export function resolveRegionForPoint(lat: number, lon: number): RegionNode {
  const nearest = findNearestLocation(lat, lon);
  return getRegionById(nearest.regionId) ?? UZBEKISTAN_REGIONS[0];
}

export const REGION_COUNT = UZBEKISTAN_REGIONS.length;
export const DISTRICT_COUNT = ALL_LOCATIONS.length;

# MeteoAnalytics UZ 🌤️📊

**O'zbekiston uchun ob-havo va meteorologik tahlil platformasi.**
Joriy ob-havo, 5 kunlik prognoz, interaktiv xarita va real ma'lumotlar asosida
statistik/korrelyatsion tahlil (Pearson) hamda avtomatik ilmiy xulosalar — barchasi bitta
zamonaviy web-ilovada.

> Stack: **React 19 + TypeScript + Vite + Tailwind CSS v4** · Grafikalar: **Recharts** ·
> Xarita: **Leaflet / react-leaflet** · Ma'lumot manbasi: **OpenWeatherMap**

---

## ✨ Asosiy imkoniyatlar

| Bo'lim | Tavsif |
| --- | --- |
| 🎯 **Joylashuvni aniqlash** | HTML5 Geolocation → IP (ipapi.co → ipwho.is → ip-api.com) → standart: Toshkent |
| 🔍 **Hudud qidiruvi** | 14 hudud (12 viloyat + Toshkent shahri + Qoraqalpog'iston) va 196 tuman/shahar bo'yicha qidiriladigan komboboks |
| 🌡️ **Joriy ob-havo** | Harorat, sezilish, namlik, bosim, shamol (yo'nalish + tezlik), bulutlilik, ko'rinuvchanlik, quyosh chiqishi/botishi, UV indeks, havo sifati (AQI, PM2.5), yog'ingarchilik |
| 📅 **Prognoz** | 5 kunlik kunlik agregatsiya + 36 soatlik soatlik lenta (3 soatlik qadam) |
| 🗺️ **Interaktiv xarita** | Leaflet xaritasi, ixtiyoriy nuqtani bosib o'sha joy ob-havosini olish (reverse geocode) va tahlilga qo'shish |
| 📈 **Tahlil moduli** | 6 qismli to'liq analitika: dataset umumiy tahlili, harorat dinamikasi, scatter + regressiya, yog'ingarchilik, korrelyatsiya matritsasi, avtomatik xulosalar |
| 🧪 **Demo rejim** | API kalitisiz ham ilova sintetik ma'lumotlar bilan to'liq ishlaydi |

---

## 🛠️ Texnologiyalar

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`) — glassmorphism, dark/light tema
- **Node.js** (dependency-free `http`) — `/api` proxy-backend, API kalitni yashirish uchun
- **framer-motion** — animatsiya va loading skeletonlar
- **Recharts** — chiziqli/scatter/bar grafikalar va heatmap
- **Leaflet + react-leaflet** — xarita (Esri ArcGIS + OpenStreetMap tiles)
- **lucide-react** — ikonkalar
- **clsx + tailwind-merge + class-variance-authority** — UI utilitlari

---

## 🚀 Tez ishga tushirish

### 1. Talablar
- **Node.js 18+** (yoki 20+ tavsiya etiladi)
- **npm** (yoki pnpm/yarn)

### 2. O'rnatish

```bash
# loyiha papkasiga o'tish
cd "Data mining"

# bog'liqliklarni o'rnatish
npm install
```

### 3. API kalitni sozlash (ixtiyoriy — demo rejim uchun shart emas)

Lokal ishlab chiqish uchun `.env.development` faylini yarating:

```bash
printf 'VITE_WEATHER_API_KEY=your_openweathermap_api_key_here\n' > .env.development
```

Kalitni **https://home.openweathermap.org/api_keys** sahifasidan bepul olish mumkin
(ro'yxatdan o'tgach kalit ~10 daqiqada faollashadi).

> ⚠️ Vite faqat `VITE_` prefiksli o'zgaruvchilarni brauzerga uzatadi.
> `VITE_OPENWEATHER_API_KEY` nomi ham qo'llab-quvvatlanadi.
>
> 🔒 Production uchun `VITE_WEATHER_API_KEY` **ishlatilmasin** — buning o'rniga
> proxy-backend ishlatiladi (pastdagi "Production deploy" bo'limiga qarang).

### 4. Ishga tushirish

```bash
npm run dev
```

Brauzerda oching: **http://localhost:5173**

### 5. Production build

```bash
npm run build     # typecheck + build (dist/ papkaga)
npm run preview   # build natijasini lokal ko'rish
```

---

## 🔑 API kalit: ikki xil rejim

### 1) Proxy rejim — tavsiya etiladi (kalit brauzerga chiqmaydi)

Frontend `/api/*` ga so'rov yuboradi; kalit **serverda** (`systemd` env) turadi va
`server/index.mjs` proxy-backend OWM'ga qo'shib yuboradi. Brauzerda kalit umuman ko'rinmaydi.
Bu rejim `.env.production` → `VITE_API_BASE=/api` bilan yoqiladi. Proxy rejimida
interfeysdagi "API kalit" tugmasi yashiriladi.

### 2) To'g'ridan-to'g'ri rejim (faqat lokal ishlab chiqish)

`.env.development` ichida `VITE_WEATHER_API_KEY=...` bo'lsa, kalit to'g'ridan-to'g'ri
OpenWeatherMap'ga yuboriladi. Qo'shimcha qulaylik: Header → **"API kalit"** tugmasi orqali
kalitni kiritish mumkin (validatsiyadan o'tadi va `localStorage`da saqlanadi).

> Ochiq (public) sayt uchun **proxy rejim** ishlatilsin — aks holda kalit JS bundle ichida
> ko'rinadi.

Kalit umuman bo'lmasa, ilova **Demo rejim**da sintetik ma'lumot bilan ishlaydi.

---

## 🚀 Production deploy (obhavo.aitizim.uz)

Sayt Cloudflare orqali `obhavo.aitizim.uz` domenida ishlaydi (nginx + Node proxy + certbot SSL).

### Arxitektura

```
Brauzer → Cloudflare → nginx (obhavo.aitizim.uz)
                         ├── /            → /var/www/obhavo.aitizim.uz/dist   (SPA)
                         └── /api/*       → 127.0.0.1:8787 (obhavo-api, systemd)
                                              └── OpenWeatherMap (kalit shu yerda)
```

### Birinchi o'rnatish (serverda, bir marta)

```bash
sudo mkdir -p /var/www/obhavo.aitizim.uz/{dist,server}
sudo chown -R <foydalanuvchi>:www-data /var/www/obhavo.aitizim.uz

# backend env (kalit faqat shu yerda!)
sudo tee /var/www/obhavo.aitizim.uz/server/.env >/dev/null <<'EOF'
OWM_API_KEY=your_openweathermap_api_key_here
PORT=8787
HOST=127.0.0.1
EOF
sudo chmod 600 /var/www/obhavo.aitizim.uz/server/.env

# systemd xizmati
sudo cp deploy/obhavo-api.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now obhavo-api

# nginx + SSL
sudo cp deploy/nginx.obhavo.aitizim.uz.conf /etc/nginx/sites-available/obhavo.aitizim.uz
sudo ln -sf /etc/nginx/sites-available/obhavo.aitizim.uz /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d obhavo.aitizim.uz -n --agree-tos --redirect -m your@email.com
```

### Yangilanishlarni chiqarish

```bash
SUDO_PASS=<parol> ./deploy/deploy.sh     # build + yuklash + xizmatni restart
```

### Proxy-backend API

| Manzil | Tavsif |
| --- | --- |
| `GET /api/health` | Xizmat holati (`{ ok, hasKey }`) |
| `GET /api/weather?lat&lon` | Joriy ob-havo |
| `GET /api/forecast?lat&lon` | 5 kunlik / 3 soatlik prognoz |
| `GET /api/air?lat&lon` | Havo sifati |
| `GET /api/uv?lat&lon` | UV indeks (obuna bo'lmasa `{ uvi: null }`) |
| `GET /api/reverse?lat&lon` | Reverse geocoding |
| `GET /api/geocode?q&limit` | Shahar qidiruvi |

Xususiyatlar: 2 daqiqalik TTL kesh, IP bo'yicha rate-limit (180 so'rov/daqiqa),
12 s upstream timeout, faqat GET.

---

## 📦 npm skriptlar

| Skript | Vazifasi |
| --- | --- |
| `npm run dev` | Dev server (HMR bilan) |
| `npm run build` | `tsc --noEmit` + production build |
| `npm run preview` | Build natijasini lokal serverda ko'rish |
| `npm run typecheck` | Faqat TypeScript tekshiruvi |

---

## 📁 Loyiha tuzilishi

```
Data mining/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── .env.example
├── .env.production                # VITE_API_BASE=/api (proxy rejim)
├── .env.development               # lokal ishlab chiqish uchun kalit
├── public/
│   └── favicon.svg
├── server/
│   └── index.mjs                  # Node.js proxy-backend (OWM kaliti shu yerda)
├── deploy/
│   ├── deploy.sh                  # bir buyruq bilan deploy
│   ├── nginx.obhavo.aitizim.uz.conf
│   └── obhavo-api.service         # systemd unit
└── src/
    ├── main.tsx                     # Kirish nuqtasi
    ├── App.tsx                      # Asosiy dashboard kompozitsiyasi
    ├── index.css                    # Tailwind v4 tema, glass utilitlar, Leaflet dark overrides
    ├── types/
    │   └── weather.ts               # Barcha TypeScript tiplari
    ├── data/
    │   └── uzbekistanRegions.ts     # 14 hudud / 196 tuman (qidiruv + eng yaqin nuqta)
    ├── lib/
    │   ├── utils.ts                 # cn() va yordamchi utilitlar
    │   ├── format.ts                # Sana/soat/harorat/shamol formatlash (uz-UZ)
    │   ├── correlation.ts           # Pearson r, R², p-value, regressiya, matritsa
    │   └── location.ts              # Geolocation → IP → default kaskadi, Haversine
    ├── services/
    │   ├── weatherApi.ts            # OpenWeatherMap so'rovlari, demo bundle, geocoding
    │   └── analytics.ts             # Dataset tozalash, agregatsiya, korrelyatsiya, xulosalar
    ├── hooks/
    │   └── useWeather.ts            # Joylashuv + ob-havo holat mashinasi, keshlash
    └── components/
        ├── Header.tsx               # Sarlavha, hudud tanlash, tema, API kalit
        ├── LocationCombobox.tsx     # Qidiriladigan hudud/tuman tanlagichi
        ├── CurrentWeatherCard.tsx   # Joriy ob-havo kartasi
        ├── ForecastCard.tsx         # 5 kunlik prognoz + soatlik lenta
        ├── WeatherMap.tsx           # Leaflet xarita (Esri/OSM tiles)
        ├── WeatherAnalytics.tsx     # 6 qismli tahlil moduli (tablar)
        ├── WeatherIcon.tsx          # Ob-havo ikonkalari va gradientlari
        ├── SettingsModal.tsx        # API kalit kiritish modali
        ├── ThemeProvider.tsx        # Dark/light tema konteksti
        └── ui/                      # Button, Card, Modal, Badge, StatTile, Skeleton
```

---

## 🧮 Tahlil metodikasi

Tahlil moduli (5-bo'lim) real prognoz nuqtalari asosida quyidagilarni hisoblaydi:

### 1. Dataset umumiy tahlili
- Xom ma'lumotlarni **tozalash** va **validatsiya** (bo'sh / yaroqsiz qatorlar).
- Asosiy tavsifiy statistika: harorat min/maks/o'rtacha, o'rtacha namlik, yog'in ehtimoli.

### 2. Harorat o'zgarishi dinamikasi
- 3 soatlik qadamda harorat va sezilish harorati chizig'i.
- **Eng kichik kvadratlar** usulida chiziqli trend: `T(t) = a + b·t`, qiyalik `°C/kun` va `°C/qadam` da.

### 3. Harorat va namlik bog'liqligi
- **Scatter** grafik + regressiya chizig'i.
- Pearson koeffitsienti `r`, determinatsiya `R²`, har 1 °C uchun namlik o'zgarishi.

### 4. Yog'ingarchilik tahlili
- Kunlik jami yog'in (mm, chap o'q) va o'rtacha yog'ish ehtimoli (%, o'ng o'q).

### 5. Korrelyatsiya matritsasi
O'zgaruvchilar: *Harorat, Namlik, Yog'ingarchilik, Yog'ish ehtimoli, Shamol tezligi, Bosim*.
Rangli heatmap + juftliklar jadvali (`r`, `p`, kuch bahosi) + eng kuchli juftliklar.

### 6. Avtomatik xulosalar
Yuqoridagi natijalar asosida **o'zbek tilida** ilmiy-izohli xulosa matni generatsiya qilinadi.

### Pearson korrelyatsiya formulasi

```
r = Σ((xᵢ - x̄)(yᵢ - ȳ)) / √(Σ(xᵢ - x̄)² · Σ(yᵢ - ȳ)²)

t = r · √(n - 2) / √(1 - r²)      →  p-value (Student t, n - 2 erkinlik darajasi)
```

Kuch bahosi (|r|): `0.9+` juda kuchli · `0.7–0.9` kuchli · `0.5–0.7` o'rtacha · `0.3–0.5` kuchsiz · `<0.3` juda kuchsiz.

---

## 🌐 OpenWeatherMap endpointlari

| Manzil | Maqsad |
| --- | --- |
| `/data/2.5/weather` | Joriy ob-havo (`lang=uz`, `units=metric`) |
| `/data/2.5/forecast` | 5 kunlik / 3 soatlik prognoz |
| `/data/2.5/air_pollution` | Havo sifati (AQI, PM2.5) |
| `/geo/1.0/reverse`, `/geo/1.0/direct` | Reverse/direct geocoding |
| `/data/3.0/onecall` | UV indeks (ixtiyoriy; **pullik obuna** talab qiladi) |

> UV indeks One Call 3.0 mavjud bo'lsa o'shandan olinadi, aks holda quyosh balandligi,
> bulutlilik va vaqtga qarab **taxminiy** hisoblanadi (`uvEstimated` bayrog'i bilan belgilanadi).

---

## 🗺️ Xarita haqida

- **Leaflet / react-leaflet** asosida, responsive va dark/light temaga moslashgan.
- Asosiy qatlam: **Esri ArcGIS** (`World_Light_Gray_Base` / `World_Dark_Gray_Base`)
  + yo'nalish (label) qatlamlari; atributsiya: OpenStreetMap / Esri.
- Xaritaning istalgan nuqtasiga bosilsa → koordinata olinadi → reverse geocode +
  ob-havo yuklanadi va tahlilga kiritiladi.

---

## 🧭 Joylashuvni aniqlash kaskadi

1. **HTML5 Geolocation API** — ruxsat berilgan bo'lsa, aniq koordinata.
2. **IP orqali** — `ipapi.co` → `ipwho.is` → `ip-api.com` (har biri 4.5 s timeout bilan).
3. **Standart nuqta** — Toshkent (`41.2995, 69.2401`).

Geolocation rad etilgan bo'lsa darhol IP manzilga o'tiladi.

---

## 🎨 Tema

- **Dark rejim** standart yoqilgan; `Header` orqali almashtiriladi.
- Tanlov `<html>` elementidagi `dark` klassi va `localStorage` kaliti (`meteo:theme`) orqali saqlanadi.

---

## 🧰 Muammolarni bartaraf etish

| Muammo | Yechim |
| --- | --- |
| **"Demo rejim" ko'rsatiladi** | `.env.development`dagi kalitni tekshiring yoki Header → "API kalit" orqali kiriting. Kalit ochilishi ~10 daqiqa olishi mumkin. |
| **Grafikalar bo'sh** | Kamida bitta hudud tanlanganiga ishonch hosil qiling; prognoz nuqtalari yetarli bo'lishi kerak. |
| **UV indeks "~" bilan** | One Call 3.0 pullik — UV taxminiy hisoblangan (`uvEstimated`). |
| **`/api/health` 502/503 (serverda)** | `systemctl status obhavo-api` va `journalctl -u obhavo-api -n 20` ni tekshiring; `server/.env`da `OWM_API_KEY` borligiga ishonch qiling. |
| **Xarita bo'sh qolsa** | Internet aloqasini tekshiring; Esri tile serveriga kirish kerak. |
| **ip-api.com ishlamasa** | U HTTP orqali ishlaydi; brauzer HTTPS sahifada bloklashi mumkin — u holda `ipapi.co`/`ipwho.is` ishlatiladi. |
| **`ipapi.co` 429 (konsolda)** | Bu tashqi IP-geolokatsiya provayderining limiti — ilova avtomatik keyingi provayderga (`ipwho.is`) o'tadi, xato emas. |

---

## 📄 Litsenziya

Shaxsiy/o'quv loyihasi. OpenWeatherMap, OpenStreetMap va Esri ma'lumotlaridan foydalaniladi —
ularning tegishli foydalanish shartlariga rioya qiling.

---

**MeteoAnalytics UZ** — React + TypeScript + Tailwind CSS · OpenWeatherMap ma'lumotlari asosida.

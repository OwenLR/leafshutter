# LeafShutter

**Point your phone camera at a plant to identify the species and get an AI-generated care guide.**

![Expo](https://img.shields.io/badge/Expo-React_Native-000020?style=flat-square&logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_Edge-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Pl@ntNet](https://img.shields.io/badge/Pl%40ntNet-Species_ID-4C9F38?style=flat-square)
![Gemini](https://img.shields.io/badge/Gemini-Care_Guides-4285F4?style=flat-square&logo=googlegemini&logoColor=white)

## Preview

> Screenshots coming soon (camera, species candidates, care sheet).

## Build Progress

- [x] **Camera & compression:** camera capture, gallery picker and client-side JPEG resizing
- [x] **Silent sign-in:** Supabase anonymous auth with a persistent device session
- [x] **Species identification:** photo to top-3 candidates through a rate-limited Pl@ntNet Edge Function
- [x] **Care sheet:** tap-to-choose candidates with care guides from a shared Gemini-generated cache
- [ ] **My Garden:** local-first plant list with `expo-sqlite`, watering reminders and offline care sheets
- [ ] **Account linking:** optional Google sign-in and cloud backup
- [ ] **Plant health check, tests and EAS builds**

## Tech Stack & Architecture

| Layer              | Technology                                         | Responsibility                                                                |
| :----------------- | :------------------------------------------------- | :---------------------------------------------------------------------------- |
| **Mobile client**  | Expo SDK 58, React Native, Expo Router, TypeScript | Camera UI, image resizing (max 1024 px), candidate list and care sheet        |
| **Auth**           | Supabase anonymous auth                            | Silent per-device user, JWT sent with every request                           |
| **Edge Functions** | Supabase (Deno)                                    | `identify-plant` and `plant-care`: JWT check, per-user rate limits, API proxy |
| **Species ID**     | Pl@ntNet v2                                        | Photo to ranked species candidates                                            |
| **Care guides**    | Gemini (`gemini-3.5-flash-lite`)                   | Structured care record, generated once per species                            |
| **Database**       | Supabase Postgres                                  | `plants` care cache (public read), request logs for rate limiting             |

```mermaid
flowchart LR
    App["LeafShutter app<br/>(Expo)"]
    ID["identify-plant<br/>(Edge Function)"]
    Care["plant-care<br/>(Edge Function)"]
    PlantNet["Pl@ntNet v2"]
    DB[("Postgres cache<br/>(plants table)")]
    Gemini["Gemini 3.5<br/>Flash-Lite"]

    App -- "1. Compressed JPEG" --> ID
    ID <--> PlantNet
    ID -- "Top 3 species" --> App

    App -- "2. Scientific name only" --> Care
    Care <-- "read / write" --> DB
    Care -. "cache miss" .-> Gemini
    Gemini -. "raw care JSON" .-> Care
    Care -- "3. Care sheet" --> App
```

**How a scan flows**

1. The app compresses the photo and sends it to `identify-plant`, which returns the top 3 species candidates.
2. The top candidate is pre-selected. The app asks `plant-care` for its care record, and tapping another candidate loads that one.
3. `plant-care` serves the shared cache, or asks Gemini once and stores a validated record. Only the plant name is ever sent to Gemini, never photos.

> [!IMPORTANT]
> The Pl@ntNet and Gemini keys live only in Supabase Edge Function secrets. The app's `.env.local` holds just the Supabase URL and publishable key.

> [!NOTE]
> Care details, including toxicity, are AI-generated and may be wrong. The app tells users to check with a vet.

<details>
<summary><strong>Backend details</strong></summary>

- `identify-plant`: 25 scans per hour per user (`scan_requests`), 15 second Pl@ntNet timeout.
- `plant-care`: 60 lookups per hour per user (`care_requests`). It accepts only a validated two-word scientific name, so untrusted text never reaches the public `plants` table.
- Gemini output is validated field by field (`parseCareRecord`) before it is stored. Nothing from a third-party response is saved whole.
- Row Level Security is on for every table. Migrations are in `supabase/migrations`.

</details>

## Getting Started

**Prerequisites:** Node.js, the [Expo Go](https://expo.dev/go) app on a phone, a Supabase project with anonymous sign-ins enabled, a Pl@ntNet API key and a Gemini API key. The Supabase CLI runs through `npx`.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure the app**

   ```bash
   cp .env.example .env.local
   ```

   | Variable                               | Required | Description                   |
   | :------------------------------------- | :------: | :---------------------------- |
   | `EXPO_PUBLIC_SUPABASE_URL`             |   Yes    | Your Supabase project URL     |
   | `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |   Yes    | Your Supabase publishable key |

3. **Set up the backend** (needs a linked Supabase project)

   ```bash
   npx supabase db push --remote
   npx supabase secrets set PLANTNET_API_KEY=<your-key> GEMINI_API_KEY=<your-key>
   npx supabase functions deploy identify-plant
   npx supabase functions deploy plant-care
   ```

4. **Start the app**
   ```bash
   npx expo start -c
   ```
   Scan the QR code with Expo Go. Restart with `-c` after changing `.env.local`.

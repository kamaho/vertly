# Vertly

Enkel utleiestyring for norske verter. Samle bookinger fra Airbnb, Booking.com og VRBO i én kalender — med døgnteller, analyse og norsk språk.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, shadcn/ui
- **State:** Zustand
- **Backend (valgfritt):** Supabase (Auth, DB, Storage)
- **i18n:** i18next (norsk + engelsk)
- **PWA:** Vite PWA plugin

## Kom i gang

```bash
# Installer avhengigheter
npm install

# Start utviklingsserver
npm run dev
```

Åpne [http://localhost:5173](http://localhost:5173). Uten Supabase kjører appen i demo-modus med lokale data.

### Supabase (valgfritt)

1. Opprett et prosjekt på [supabase.com](https://supabase.com)
2. Kopier `.env.example` til `.env` og fyll inn:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Kjør database-migrasjonen fra `docs/schema.sql` i Supabase SQL Editor

## Scripts

| Kommando        | Beskrivelse              |
|-----------------|---------------------------|
| `npm run dev`   | Start dev-server          |
| `npm run build` | Bygg for produksjon       |
| `npm run preview` | Forhåndsvis produksjonsbygg |

## Git og konto

Dette repoet er knyttet til **kamaho** (personlig konto). Ikke bruk jobbkontoen (karlmartinholst) her.

- Lokal git i prosjektet er satt til `user.name=kamaho` og `user.email=kamaho@users.noreply.github.com`.
- Push/pull: logg inn som **kamaho** når Git ber om det, eller bruk SSH-nøkkel knyttet til kamaho.

## Lisens

Privat / proprietær.

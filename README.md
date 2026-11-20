# UniHealth frontend

Next.js App Router frontend for UniHealth. The public homepage and login screen are implemented from supplied desktop screenshots; patient and hospital areas await their screens and backend contracts.

## Start locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. If that port is occupied, Next.js prints the alternate URL in the terminal.

## Quality checks

```bash
npm run format         # Apply Prettier
npm run format:check   # Verify formatting
npm run lint
npx next typegen
npx tsc --noEmit
npm run build         # Uses Webpack for the production build
```

## Where things live

- `src/app/(public)/page.tsx`: homepage composition and design statistics.
- `src/features/public-site/components/`: header, background artwork, and role selector.
- `src/app/(auth)/sign-in/page.tsx`: login route and role selection from the URL.
- `src/features/auth/components/`: shared role selector, login layout, provider buttons, and email form.
- `public/illustrations/`: temporary clinician and patient cutouts for the login layout.
- `src/components/brand/`: UniHealth logo component.
- `src/app/globals.css`: shared color, font, and component tokens.
- `docs/PROJECT_STRUCTURE.md`: planned routes and folder responsibilities.

The shared typeface is a locally bundled Montserrat variable font. Tailwind runs through PostCSS so it can coexist with scoped CSS Modules. The homepage's role selector changes the sign-up link based on the chosen role. The phone-number field accepts input but does not send it anywhere until verified ID lookup is connected.

The login screen is available at `/sign-in?role=personnel` and `/sign-in?role=patient`. Google and Apple buttons show a clear unavailable notice until OAuth is connected. Email opens an accessible form, but its submit handler sends no credentials yet. The role, provider selection, and email form are separate components so authentication can be wired in without changing the layout. The sign-up destination is a planned route. Replace the temporary login illustrations with the original design exports when available.

The homepage statistics are copied from the design and must be replaced with verified figures before launch. The homepage logo and favicon use the supplied PNG. The wave backdrop is recreated from the screenshot.

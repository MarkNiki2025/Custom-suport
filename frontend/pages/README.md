# Empty on purpose

Next.js treats a root `pages/` folder as the Pages Router. Keeping this empty folder here
stops Next.js from picking up `src/pages`, which is the FSD "pages" layer, as routes.

Routes live in the root `app/` folder and only render components from `src/pages`.

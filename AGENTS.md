# AGENTS.md

## Scope
These instructions apply to the entire repository unless overridden by a nested `AGENTS.md`.

## Project Positioning
- This is Logan’s personal site. Lead with his name, Software Engineer & Data Systems Architect, Calgary, live event software, Unreal games and a little curiosity.
- Lead visitors to /work. Use src/config/work.ts for highlights and details. Describe Riot Games as a past consulting client. Keep the anonymized event staffing example separate and its scale specific to that case.
- Keep /contact personal. Never forward form submissions. Leave general business solicitations off the site.
- Preserve the optional /lab/agents invitation and its permission language. Keep the /agents experiment for fun distinct from paid agent work. Only /agents and /agent-capabilities.json carry the separate IOA paid referral via links.project. Public capability descriptions belong in src/config/agents.ts.
- Most standalone games use public/games. Some are React experiences or live under public/lab. Check actual entry points, wrappers, gates and the 404 before changing routing. Preserve discovery and saved progress.

## Local Workflow
- Install dependencies with `npm install`.
- Run the development server with `npm run dev`.
- Run production verification with `npm run build`.
- Run linting with `npm run lint`; use `npm run lint --fix` when appropriate.
- Run tests with `npm test`.

## Commit Guidelines
- Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) in commit messages  
  (`feat:`, `fix:`, `docs:`, `chore:` etc.).
- Keep the subject line under 72 characters.

## Testing and Linting
- Run `npm test` before committing. If tests can't run due to missing dependencies or other environment issues, note this in the PR summary.
- Run `npm run lint` (and `npm run lint --fix` when appropriate) to keep code formatted and free of ESLint errors.

## Code Style
- Ensure all text files end with a newline.
- Use the existing TypeScript configuration.
- Be careful with Next.js server/client boundaries. Do not pass event handlers such as `onMouseEnter` or `onMouseLeave` from Server Components into Client Component props.
- Prefer CSS hover classes for visual interactivity where possible.
- Avoid committing empty placeholder files. Remove or implement files like `src/app/testimonial/TestimonialCarousel.tsx` if they are no longer needed.

## Configuration Files
- Use `next-sitemap.config.ts` as the source of truth. Do not introduce additional `next-sitemap.config.*` files unless absolutely required.
- Main site content and config live in `src/config/site.config.ts`.
- Homepage work is mainly in `src/app/page.tsx`.
- About page work is mainly in `src/app/about/page.tsx`.
- Terminal work lives in `src/components/Terminal.tsx`.
- Global styling and glow/border behavior lives in `src/app/globals.css`.

## Design and UI Conventions
- The homepage terminal component belongs in the footer/global layout area, not duplicated on each page.
- Keep terminal treatments restrained and memorable, not overwhelming.
- Use the subtle accent hover glow as the standard glow treatment across buttons/cards.
- Cards should also gain a visible border/outline on hover.
- Selected work cards should feel clickable and high-value.
- Avoid inconsistent hover glow treatments across selected work, CTAs, and cards.
- Featured case study spacing should stay consistent with selected work section spacing.
- Do not add a future video workflow montage path unless the file exists.

## Content Conventions
- Keep copy direct, sharp, credible, and grounded in shipped work and real outcomes.
- Use practical business language, not hype. Avoid resume-like clutter where possible.
- Dates can make sections feel like a resume; remove or de-emphasize them unless needed.
- Avoid obvious AI-written punctuation/tone, especially overusing em dashes.
- Case studies may use blurred/redacted names and generalized metrics.
- Use first-person copy. Keep personal email visible before the form.
- Contact form fields are name, email, subject, and message.
- Form is powered by Formspree. No tracking, newsletter, or spam.

## Safety and Confidentiality
- Do not expose private Riot Games data, names, immigration details, staffing rosters, emails, or internal systems.
- Use approved metrics only. Avoid estimates and private implementation details.

## Hidden and Lab Features
- Hidden/lab/terminal Easter egg style features include Bean Wars and `/lab/memos/future-self`.
- Terminal help output should remain readable on mobile; prefer compact columns or clean line formatting.
- For Bean Wars, keep mobile and desktop layout constraints in mind. Phone may need button-only or narrower layout; desktop should avoid stretched presentation.

## PR Summaries
- Summaries should mention key files changed and include the result of `npm test` and `npm run lint`.

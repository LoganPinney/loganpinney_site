# Learning resources

The public index is [Learn](https://www.loganpinney.com/learn). Link to a lesson page in video descriptions. The first permanent URL is `https://www.loganpinney.com/learn/scanner`. A link to `/learn/scanner#resources` jumps to the current files.

## Add a lesson

1. Start from the current production branch, `master`. Create a feature branch and check `AGENTS.md`.
2. Add an entry of type `Lesson` in [src/config/lessons.ts](../src/config/lessons.ts). Choose a unique lowercase, hyphenated slug. Keep that slug when the title or files change. The first entry is featured. The index lists the rest automatically.
3. Use ISO calendar dates for `published` and `updated`. Set the actual engine build, level, controls, prerequisites, learning objectives, limitations and support advice. Keep the distinction between the video and the downloadable project clear.
4. Put approved artwork in `public/images/learn/`. Use a wide thumbnail for the index, player cover and social previews, and a gameplay still for the lesson hero. Write alt text describing the relevant interaction. Use a 16:9 hero. The thumbnail displays in a 16:9 frame.
5. For a published YouTube lesson, use the 11-character ID, the runtime in seconds and ascending chapter pairs of start seconds and title. Verify each cue against the released edit. Omit the video if unpublished, and omit chapters or duration if unknown. The player contacts YouTube only after the visitor selects it. Chapter links open YouTube directly.
6. Add only tested files to `resources`. An empty list hides the entire download area. Put any discrepancy between notes and the published video in `resourceNote`. Keep file-specific details in the resource descriptions.
7. The index and [lesson template](../src/app/learn/[slug]/page.tsx) use static generation. No new route file, storage service, analytics script or manual sitemap entry is necessary. For a relevant portfolio connection, add the permanent lesson URL to the teaching entry in [work.ts](../src/config/work.ts). Navigation lives in [site.config.ts](../src/config/site.config.ts).

## Prepare a project update

- Stage a copy outside the repository. Preserve the original Unreal project. Review every package, including soft references, dynamically loaded assets, input settings and startup maps. Check required modules, engine features and plugins. Keep required non-rebuildable dependencies only if licensed for distribution.
- Remove caches, personal settings, logs, private scripts, credentials, machine paths and unrelated content from staging. Inspect document metadata, archive paths and embedded asset import metadata. Review rights separately for source assets and screenshots. Keep unapproved material out of both Git and previews. A protected preview does not make the GitHub repository private.
- Bundle the entire runnable project under a single directory beside a student README. Include the engine version, toolchain, dependencies, starting map, controls, expected result, limitations and recovery steps. Test an independent extraction on the target engine. Record a cook, Blueprint compilation and Play in Editor checks.
- For Scanner v1.0.1, the ZIP contains the same guide as the standalone download. The eight-map Unreal project remains at 1.0 and opens on `L07_Demo`. The separate Blueprint worksheet uses the Third Person template. Check page 6 against the final 18 chapter starts in the 31:09 video, including 28:35 and 30:18. Check the exercise links on pages 2–4 against the transcript. After editing the PDF, replace `ScannerLab/Scanner-Lab-Guide.pdf` in staging, update the README, repack and compare the extracted guide hash to the standalone PDF.
- Publish a new version directory and **new filenames** whenever bytes change. Never overwrite a cached version. Keep earlier cleared releases available for existing links. The project and notes can advance independently. If an old release must be withdrawn, remove its links and assess browser caches, deployed copies and public Git history separately.

### Static files

Store small approved files in `public/downloads/<slug>/v<version>/`. Use simple ASCII filenames with letters, numbers, hyphens, underscores and periods. Use lowercase `.pdf` and `.zip` extensions. For example, the student ZIP is `/downloads/scanner/v1.0.1/UE5-Scanner-Companion-v1.0.1.zip`.

From the repository root, collect the exact byte lengths and SHA-256 values with PowerShell.

```powershell
Get-ChildItem -LiteralPath public/downloads/scanner/v1.0.1 -File |
  ForEach-Object {
    [PSCustomObject]@{
      File = $_.Name
      Bytes = $_.Length
      SHA256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
    }
  }
```

Copy these values into the typed resource entry. Set the displayed version without the leading `v`. The template calculates decimal MB. The [Next configuration](../next.config.ts) sets the MIME type, attachment filename, one-year immutable caching and file-level noindex header. The HTML uses ordinary download anchors. Keep the binary rules in [.gitattributes](../.gitattributes) to prevent checkout conversions.

The release version identifies the downloadable package. The original v1.0 guide was preview-only. Use v1.0.1 as the first public inventory and retain its inventory test while those files remain hosted. Update the current-release test when publishing new files.

### Larger projects

Estimate monthly GB as `file bytes × downloads / 1,000,000,000`. Include other files, requests, retries, traffic from the rest of the account and retained versions. Check [Vercel limits](https://vercel.com/docs/limits), [transfer](https://vercel.com/docs/manage-cdn-usage), [terms](https://vercel.com/legal/terms) and [GitHub file limits](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) before each release.

When static hosting no longer fits, the resource type already accepts `https://downloads.loganpinney.com/...` URLs. Obtain owner approval for any service, billing or DNS changes first. For R2 Standard, put only approved objects in a dedicated bucket, connect the branded hostname in the same Cloudflare account as the DNS zone, configure TLS and caching, and keep the development endpoint disabled. Use immutable versioned keys and set `Content-Type`, `Content-Disposition: attachment; filename="..."` and `Cache-Control: public, max-age=31536000, immutable` on the object. A cross-origin link relies on the server’s attachment header. Verify anonymous GET, HEAD and Range responses, hashes and filenames before changing the lesson data. Never proxy the bytes through a function.

## Verify and release

Run these commands on the project’s configured Node version. Run the build first so the tests see the refreshed sitemap.

```powershell
npm ci
npm run build
npx tsc --noEmit
npm run lint
npm test -- --runInBand
npm run start -- -H 127.0.0.1 -p 3285
```

- At 375, 768, 1440 and 1920 px, check both pages, the shared footer, focus order, reduced motion, disclosures, no-script links and the on-demand player. Confirm the browser downloads nothing automatically. Check `/work#teaching`, `/work#ai-experiments`, `/games/skycat/`, the terminal and 404 page.
- Inspect canonical and social tags and `/sitemap.xml`. The learning pages should be listed. Downloads and private lab entries should stay out.
- Use a fresh folder and download each file. Confirm a normal response, attachment filename, exact byte length, MIME, checksum and successful extraction. Test a partial request and check for HTTP 206 and the correct Content-Range. Use a second range to resume and verify the joined bytes.

```powershell
$url = 'http://127.0.0.1:3285/downloads/scanner/v1.0.1/UE5-Scanner-Companion-v1.0.1.zip'
Invoke-WebRequest -Uri $url -Method Head
Invoke-WebRequest -Uri $url -Headers @{ Range = 'bytes=0-63' } |
  Select-Object StatusCode, Headers, RawContentLength
```

Review the Git diff and the committed binary checksums before pushing. Verify the protected Vercel preview on the correct branch. After explicit production approval, merge the reviewed change to `master`, watch the production build and repeat the download checks signed out on the canonical hostname. For rollback, restore the previous healthy deployment and revert the change on a review branch. Keep published URLs stable whenever possible.

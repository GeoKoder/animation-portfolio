# Robert Kamau — 3D & Motion

A responsive, editorial portfolio for Robert Kamau. The site includes a featured-work carousel, filterable gallery, project pages, showreel and project playback, biography, services, process, philosophy and enquiry form.

## Run locally

Install Node.js 20 or newer, then run the following from this directory.

```sh
npm start
```

Open http://localhost:3000. For automatic server restarts during development, use `npm run dev`. No package installation or frontend build is required. Run `npm test` to check catalog assets, page responses, video ranges and the unconfigured contact endpoint.

For a file-openable preview, run `npm run preview` and open `preview.html`. Direct email delivery requires the server.

## Edit content

The central catalog is [src/catalog.js](src/catalog.js). Add or remove entries in `projects`, keeping each `slug` unique. A project needs `title`, `slug`, `category`, `cover` and `description`. Optional fields include `video`, `images`, `year`, `type`, `fit` and the case-study fields `concept`, `direction`, `process`, `technical` and `outcome`. Only add details Robert supplies. Add categories to `categories` and update the project category IDs accordingly.

The `featured` list controls the hero carousel. Each entry needs an existing project slug, an image path and a layout of `portrait` or `landscape`. Keep at least one featured project. Update the service thumbnails in [src/app.js](src/app.js) if the corresponding artwork changes.

Media lives under `public/assets/` with category and project subdirectories. Paths in the catalog start with `/assets/`. Replace the file referenced by `showreel` to change the main video. The Instagram reel is also included under `showreel/`. The main showreel is the supplied YouTube version. Set `portrait` to `/assets/portrait/robert.jpg` after adding Robert’s real portrait. Until then the About section displays a labelled abstract placeholder.

The original render selections were resized to JPEG for web delivery. [tools/prepare-assets.ps1](tools/prepare-assets.ps1) can regenerate the bundled images and copy the videos from the original folders on Windows. Its `Personal`, `Nyati` and `Reels` parameters can be set to different source folders.

## Enquiries

Without email credentials, the form prepares a prefilled email in the visitor’s email application. The visitor must send it. The interface labels this flow **Prepare email**.

For direct submission, configure the server environment with `RESEND_API_KEY` and `CONTACT_FROM`. The sender must be an address on a domain verified with Resend. `CONTACT_TO` defaults to `blender.lets@gmail.com`. When configured, the form displays **Send enquiry**, and the server sends the message with the visitor’s address as the reply-to address. Use the hosting provider’s environment settings for these values. The example file lists the names and is not loaded automatically.

See the [Resend send-email reference](https://resend.com/docs/api-reference/emails/send-email) for provider setup. A live delivery test requires your own configured account and recipient.

## Deploy to Vercel

This repository includes `vercel.json`, a static build and two Vercel Functions for the contact form. The local server remains available through `npm start`.

1. Push the updated repository to your Git provider and import or redeploy it in Vercel.
2. In Project Settings, choose **Other** as the framework preset. Set the Root Directory to the folder containing `package.json` and `vercel.json`.
3. The build command is `npm run build` and the output directory is `dist`. Remove conflicting dashboard overrides if necessary.
4. Set `SITE_URL` to your public HTTPS origin for canonical and social-sharing URLs. For direct enquiries, also set `RESEND_API_KEY`, `CONTACT_FROM` and optionally `CONTACT_TO` in Vercel Environment Variables. Redeploy after changing build-time values.
5. Check the homepage, a URL such as `/work/headphones-product-animation`, and `/api/config`. The last should return JSON with `contactEnabled`.

Run `npm run build` locally to generate `dist/`. Vercel serves the generated pages and media statically. The functions in `api/` handle contact requests. Without email variables the form prepares an email draft.

If a 500 persists, open the failed deployment’s **Logs** in Vercel and inspect the first error for the failing request. See [Vercel’s troubleshooting guide](https://vercel.com/docs/errors/function_invocation_failed).

For a conventional Node host such as Render or Railway, use `npm start` and set `PORT` if required. The local server is in `tools/local-server.mjs`.

## Content still needed

- Robert’s portrait.
- Project dates, confirmed project types and case-study production notes where available.
- Resend configuration for direct enquiry delivery.
- The final public site URL for canonical and social-sharing metadata.
# animation-portfolio

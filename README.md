# Snow Can Creative Studio

A static photography and film portfolio, connected to GitHub-backed Pages CMS.

## First-time setup
1. Merge the CMS pull request into the Cloudflare Pages production branch only after reviewing the preview.
2. Visit https://app.pagescms.org/ and sign in with GitHub. Give Pages CMS access to the snow-can repository.
3. Select the repository and production branch (usually main). Pages CMS will read the root .pages.yml configuration.
4. Open Homepage and About, Photography collections, or Film and editing projects. Save changes to publish via the configured Cloudflare Pages Git integration.

## Content
- Upload web-ready JPG/WebP photos through the image picker. Keep files reasonably small (roughly 300 KB–1 MB, 1600–2400 pixels) for faster viewing. The repo is public; only upload images you intend to publish.
- Add collections and select multiple photos. The sample gallery stays visible until at least one collection contains an image.
- Add a film project with a title, optional description and thumbnail, and an HTTPS YouTube or Vimeo video URL. Video providers host the video; uploads of large video files are not necessary.
- Replace the homepage photos and covers in Homepage and About; the sample imagery notice disappears once all four are replaced. The original brand logo stays fixed.
- Add a public contact email in Homepage and About if desired.

The site uses JSON content and plain JavaScript; no build or paid database is required. In Cloudflare Pages, the build output directory should be the repository root for this structure. Keep main protected from unintended changes. For previews, use a separate branch.

To test locally, use a static HTTP server; opening index.html directly as file:// does not load JSON in browsers that block local fetch.

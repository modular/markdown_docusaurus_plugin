# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **`onAsk`** and **`onCopy`** callbacks on **`MarkdownAskBar`**, for analytics without depending on its class names or DOM. **`onAsk({ provider, question, href, trigger })`** runs when the reader opens an assistant (click, middle-click, or Enter in the text box); **`onCopy({ success, error? })`** runs when a "Copy page" attempt finishes. **`useMarkdownCopy`** takes the same **`onCopy`** as a third-argument option.
- **`MarkdownAskBar`**, a third widget (**`widgetType: 'ask'`**, or render it yourself): a text box for the reader's question, an "Ask ChatGPT" / "Ask Claude" / … button per **`aiProviders`** entry, and a "Copy page" button after a separator. Each button opens the assistant with the page URL followed by the question; Enter in the box opens the first one. It renders on the server, so a page doesn't shift when it hydrates. Rendered directly, it takes **`icons`** (`'none'`, `'providers'` or `'all'`), **`actions`**, **`askPrompt`**, label props, and children for extra links after the copy button. Default styles ship in **`css/markdown-ask-bar.css`**; pass **`unstyled`** to skip them.
- **`aiQuestion`** option (default "Summarize this page."): the question the ask bar sends when the box is empty, and its placeholder. Validated at build time and exposed in global data.
- Providers have an **`askLabel`** for the ask bar's buttons. Built-ins use "Ask ChatGPT", "Ask Claude", and so on; custom entries may set one and otherwise use **`label`**.
- **`aiProviders`** and **`aiPrompt`** options add "Open in ChatGPT / Claude / Gemini / Perplexity / Grok" rows (or custom assistants) to the drop-down widget. Ported from upstream [FlyNumber/markdown_docusaurus_plugin](https://github.com/FlyNumber/markdown_docusaurus_plugin) 2.3.x (`lib/ai-providers.js`, `lib/ai-icons.js`, tests, and **`THIRD_PARTY_NOTICES.md`** for the lobe-icons marks). Both options are validated at build time and exposed in the plugin's global data. Unlike upstream, the prompt's **`.md`** URL follows this fork's trailing-slash rule (**`/foo/`** → **`/foo.md`**), and the plugin id isn't restricted to **`"default"`**.
- Providers accept an optional **`description`**, shown as a second line under the label. Built-ins use "Ask questions about this page".
- **`MarkdownActionsDropdown`** can be rendered directly and restyled: stable **`markdown-actions-dropdown__*`** class names, no inline styles, two-line rows, and new **`buttonText`**, **`copiedButtonText`**, **`actions`**, **`labels`**, **`aiProviders`**, **`aiPrompt`**, **`triggerClassName`** and **`className`** props.
- Overridable **`@theme/MarkdownChevronIcon`**, **`MarkdownViewIcon`**, **`MarkdownExternalLinkIcon`** and **`MarkdownProviderIcon`** components. The drop-down also uses the existing **`MarkdownCopyIcon`** and **`MarkdownCheckIcon`** overrides.
- Keyboard and screen-reader support in the drop-down: menu roles, arrow keys, Home/End, and Escape (which returns focus to the trigger).
- Default drop-down styles (**`css/markdown-actions-dropdown.css`**, loaded with **`getClientModules`**) so rows show the title above the description without site CSS. Pass **`unstyled`** to skip them.
- **`markdown_source`** front matter names a file, by path relative to the site directory (for example **`generated/create-chat-completion.md`**), to emit as the page's **`.md`** in place of its cleaned source. Pages whose body renders client-side, such as OpenAPI reference pages, can use it to serve real markdown instead of only a title. Docs pages only. Absolute paths, paths with **`..`**, and symlinks that resolve outside the site directory are rejected.

### Changed

- The drop-down's "View as Markdown" row is a link to the **`.md`** file instead of a **`window.open()`** button.
- The injected drop-down (**`widgetType: 'dropdown'`**) uses **`copyButtonText`** as its trigger label instead of a hard-coded "Copy page".

### Fixed

- An empty **`slug:`** in front matter no longer reads the next line's value as the slug.
- **`<ListingCards>`** grids become a Markdown list with one **`- [title](url): description`** item per **`<ListingCard />`**. Previously the cards were dropped and a stray **`</ListingCards>`** tag was left in the output.

## [2.2.0] - 2026-11-04

### Added

- Self-closing **`<InstallModular />`** and **`<InstallOpenAI />`** components expand into Markdown from **`_includes/install-modular.mdx`** and **`install-openai.mdx`** when those files exist, so the **`.md`** output carries the same install steps as the HTML page. Each docs version reads its own **`_includes`**, so stable pages get the stable include.
- **`CodeBlock`**, **`Admonition`**, and **`<figure>`** blocks with **`require()`** images convert to Markdown instead of being stripped. **`CodeBlock`** template literals are evaluated, so a shell continuation **`\\`** becomes **`\`**, and the fence keeps the indentation of its list item.
- **`<ConditionalVersionDocs>`** emits only the branch the HTML page renders: the **`nightly`** branch for the docs **`current`** version and the **`stable`** branch for every released version.

### Fixed

- Fenced code blocks are protected from the JSX-stripping step, so bash heredocs such as **`cat <<EOF`** no longer delete content up to the next component and leave an unclosed fence.
- Link rewriting (**`fullyQualifiedLinks`**) no longer touches fenced or inline code. Mojo calls such as **`ctx.enqueue_function[kernel](grid_dim=2)`** were being rewritten into **`.md`** links.
- Fenced code detection is now line-based: it recognizes indented fences (inside list items), **`~~~`** fences, and longer outer fences that contain shorter ones.
- **`<details>`** blocks keep their indentation and blank lines. Collapsed code samples were emitted with every line trimmed, which made the code invalid.
- Docusaurus highlight directives (**`# highlight-start`**, **`// highlight-next-line`**, and the other magic-comment styles) are removed from code blocks, as they are in the HTML. Left in, they broke backslash-continued shell commands.
- Relative images such as **`../images/gpu/x.png`** now resolve. They are rewritten to absolute URLs and the files are copied into the build (under the version prefix in **`includeAllDocVersions`** mode). Previously only **`img/`** folders were handled, so other relative images returned 404.
- **`<img src={require(...)}>`** tags (including multi-line ones) and **`<figure>`** wrappers are converted to markdown images. For light/dark image pairs (**`#light`**/**`#dark`** or **`className="dark"`**), only the light image is kept.
- **`<Link to|href>`** elements become markdown links instead of being dropped with their text.
- **`fullyQualifiedLinks`** rewrites site-root doc links when docs are served from the site root (**`docsPath: '/'`**) and a **`blog`** is configured. Previously every site-root link outside the blog was left relative.
- Links under a **`blog`** route base keep it (**`/releases/v26.7`** becomes **`/releases/v26.7.md`**, not **`/v26.7`**), and a dotted slug no longer counts as a file extension.
- In **`includeAllDocVersions`** mode, a site-root file link such as **`/packages.mdx`** resolves within the page's own docs version (**`/stable/packages.md`**), as it does in the HTML. Links to **`index.mdx`** files point at the emitted directory page.
- Shared **`_includes`** expand under the name the page imports them as (such as **`InstallMAX`**), not only **`InstallModular`**. Every page that imported the install include was missing its install steps.
- Include templates render as Markdown numbered lists with their code blocks, tips, and links, instead of deeply indented JSX residue with **`{extraLibsDescription}`** and **`{' '}`** left in.
- **`<DynamicCode>`** placeholders such as **`{text}`** are filled with the model that the page's **`<ModelSelector>`** selects by default, and the code keeps its list indentation and title.
- Nested **`<Tabs>`** convert innermost first and keep the indentation of the list item they sit in, so their code fences stay balanced.
- **`<Admonition>`** paragraphs are joined onto one line and keep the element's indentation.

## [2.1.0] - 2026-07-14

### Added

- **`includeAllDocVersions`** option (default **`false`**): when enabled, generate raw **`.md`** for **every** docs version (e.g. **`/docs/*.md`** and **`/nightly/docs/*.md`**) instead of only the single **`docsDir`** tree. Versions are auto-discovered from **`@docusaurus/plugin-content-docs`**, and each doc is emitted at the same URL Docusaurus serves its HTML from (its **`permalink`** + **`.md`**).
- **`docsPluginId`** option (default **`'default'`**): selects which **`@docusaurus/plugin-content-docs`** instance to read when **`includeAllDocVersions`** is enabled.

### Changed

- In versioned mode, the emitted **`.md`** set is driven by each version's loaded docs, so **`exclude`**d, draft, and unlisted docs are omitted (the **`.md`** set matches the HTML set). Behavior is unchanged when **`includeAllDocVersions`** is **`false`**.
- **`copyImageDirectories`** accepts an optional output prefix so versioned image directories land under the correct subtree (e.g. **`/nightly/…/img/`**).

### Fixed

- Versioned image copy and doc source resolution reject **`..`** path segments (same safety model as **`resolveSafeDestPath`** for markdown outputs).

## [2.0.5] - 2026-07-06

### Fixed

- Docs pages with front matter **`slug: /`** (the docs home page) now emit **`index.md`** (or **`{docsRouteBase}.md`** when `docsPath` is e.g. `/docs/`) instead of mirroring the source filename (e.g. `introduction.md` → `index.md`).

## [2.0.4] - 2026-05-01

### Fixed

- **`fullyQualifiedLinks`** now rewrites site-root links under configured **`blog`** `routeBasePath` values (e.g. `/releases/...`), not only the docs prefix.
- Relative **`img/`** image URLs in blog emitted markdown use the blog route base (via **`assetBasePath`**) instead of the docs prefix.

### Security

- Reject blog output paths and slug segments that escape the build directory (`..`, unsafe YAML `slug:` values).

### Changed

- Clarified log line: “image directories” when copying blog images.

## [2.0.3] - 2026-04-30

### Fixed

- Root **`index.md`** / **`index.mdx`** in a `blog` tree emits **`{routeBasePath}.md`** (e.g. `releases.md`) so list-page raw markdown matches `/{routeBasePath}/` → `.md` URLs instead of `/{routeBasePath}/index.md`.

## [2.0.2] - 2026-04-30

### Added

- **`blog`** plugin option: array of `{ path, routeBasePath?, exclude? }` to emit cleaned `.md` files for content served by **`@docusaurus/plugin-content-blog`**, using the same slug rules as that plugin (`slug` front matter or filename-derived slug, including date-style filenames). Reuses the existing markdown cleaning, directive prepend, `fullyQualifiedLinks`, and `img/` copying pipeline as for docs.

### Documentation

- README section for **`blog`**, fork differences bullet, and config example.

### Modular fork history (merged before `blog`; omitted from earlier CHANGELOG releases)

Compressed summary of work landed between the prior **v2.0.1** changelog snapshot (mostly README/documentation notes on upstream FlyNumber **v2.0.x**) and the **`blog`** feature—the functionality shipped incrementally via pinned commits / PRs **#1–#13** on this fork rather than separate semver bumps documented here.

- **Configurable UX:** **`docsPath`** plus injection/widget knobs (**`containerSelector`**, **`widgetType`**, **`copyButtonText`**, **`copiedButtonText`**, icon sizing/overrides); refactored client plumbing (`MarkdownCopyButton`/hooks/icons architecture).
- **Copy reliability (#1–#8):** correct `.md` fetches for trailing-slash URLs and **`index.md`** sources; **`credentials: 'include'`**; clearer clipboard failures vs opaque **`NotAllowedError`** on Safari; Safari-compatible **`ClipboardItem`** flows using **`text/plain`** payloads.
- **LLM-style publishing (#10–#12):** **`fullyQualifiedLinks`** rewrites internal links to absolute `.md` URLs; **`directive`** prepends the llms-txt blockquote on emitted markdown (with **`LlmsDirective`** theme hook); **`htmlDirective`** injects an equivalent hint earlier in HTML via **`preBodyTags`**.
- **Richer MD → Markdown conversion:** **`.mdx`** plus **`title`** from front matter as leading **`#`**; **`DynamicCode`** → fenced blocks with template-literal cleanup; **`export const`** object arrays → bullets; **`ConditionalContent`**, **`Requirements`**, MDX **`{/* … */}`** comments; **`Tabs`**/**`TabItem`** (nested layouts, arbitrary attribute order, custom **`*Tabs`** components); **`details`**/**`summary`**; unwrap/remove **`ModelSelector`**, **`InstallModular`**, **`div`** wrappers; **`collapseBlankLines`**; preserve fenced/inline code when stripping JSX noise (#9).
- **Cleanup polish (#13):** strip stray **`section`** wrappers, normalize **`b`** tags, remove zero-width spaces; assorted indentation fixes for **`DynamicCode`** / **`TabItem`** output.

## [2.0.1] - 2025-11-24

### Documentation
- Added button screenshot to README showing the dropdown UI
- Removed unnecessary v1.x migration guide (no users existed before v2.0.0)
- Simplified Advanced Configuration section
- Removed complex swizzling instructions for blog support
- Added honest note about customization trade-offs

### Improved
- Screenshot now displays at 400px width for better README viewing
- Cleaner, more focused documentation
- More transparent about current limitations and future plans

## [2.0.0] - 2025-11-24

### Breaking Changes
- **Eliminated manual file copying requirement** - Plugin now uses Docusaurus native APIs
- Users upgrading from v1.x must remove manually copied theme files (`src/theme/Root.js` and `src/components/MarkdownActionsDropdown/`)
- Component directory structure changed: `src/` → `theme/` and `components/`
- Components now bundled with plugin instead of user's project

### Added
- `getThemePath()` plugin API to automatically provide theme components
- `.gitignore` file for cleaner development experience
- Comprehensive migration guide in README for v1.x users
- Zero-config installation - just add plugin to docusaurus.config.js

### Changed
- Plugin now provides components via Docusaurus plugin APIs instead of requiring manual copying
- Updated README with simplified installation instructions
- Component imports now use relative paths instead of `@site` alias
- Updated troubleshooting guide to reflect new architecture
- Updated advanced configuration examples to use swizzling

### Improved
- Much better developer experience - no manual file management needed
- Components automatically update when plugin updates (no stale copied files)
- Cleaner project structure - plugin consumers don't need theme overrides
- Standard Docusaurus plugin pattern - follows best practices

### Technical Details
- Uses Docusaurus `getThemePath()` lifecycle method
- Components bundled at: `theme/Root.js` and `components/MarkdownActionsDropdown/`
- Tested in production with 58 markdown files and 10 image directories
- Compatible with Docusaurus v3.x

### Migration from v1.x
1. Remove manually copied files: `src/theme/Root.js` and `src/components/MarkdownActionsDropdown/`
2. Update the plugin: `npm update docusaurus-markdown-source-plugin`
3. Rebuild: `npm run build`
4. CSS in `custom.css` remains unchanged

## [1.0.0] - 2025-11-24

### Added
- Initial release of docusaurus-markdown-source-plugin
- Build-time plugin that copies markdown files to build output
- Automatic cleaning of Docusaurus-specific syntax (front matter, imports, MDX components)
- Conversion of HTML elements back to markdown equivalents
- Conversion of relative image paths to absolute paths from /docs/ root
- Automatic copying of image directories to build output
- React dropdown component for viewing and copying markdown
- "View as Markdown" feature - opens raw markdown in new tab
- "Copy Page as Markdown" feature - copies markdown to clipboard
- Dynamic injection into article headers via Root.js theme override
- Click-outside-to-close dropdown behavior
- Mobile-responsive dropdown positioning
- RTL language support for dropdown menu
- Comprehensive deployment guides for:
  - Vercel
  - Netlify
  - Cloudflare Pages
  - Apache
  - Nginx
- SEO-safe HTTP headers configuration examples
- CSS customization support via custom.css
- Support for Tabs/TabItem component conversion
- Support for details/summary component conversion
- YouTube iframe to text link conversion
- HTML5 video tag handling
- Zero-config setup with sensible defaults

### Documentation
- Comprehensive README with installation instructions
- Quick start guide
- Deployment configuration for all major platforms
- Troubleshooting guide
- Advanced configuration examples (blog support, custom URL patterns)
- CSS customization guide
- Live example at flynumber.com/docs

### Technical Details
- Dependencies: fs-extra ^11.0.0
- Peer dependencies: @docusaurus/core ^3.0.0, react ^18.0.0
- Requires Node.js >=18.0.0
- Compatible with Docusaurus v3.x
- Uses React 18's createRoot API for component injection

[2.0.1]: https://github.com/FlyNumber/markdown_docusaurus_plugin/releases/tag/v2.0.1
[2.0.0]: https://github.com/FlyNumber/markdown_docusaurus_plugin/releases/tag/v2.0.0
[1.0.0]: https://github.com/FlyNumber/markdown_docusaurus_plugin/releases/tag/v1.0.0

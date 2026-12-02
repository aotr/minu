# Minu

![Minu — HTML fragments, not a framework](https://aotr.github.io/minu/banner.png)

[API reference](https://aotr.github.io/minu/) · [Project page](https://aotr.github.io/minu/home/) · [Coming from htmx](https://aotr.github.io/minu/from-htmx/) · [Changelog](https://aotr.github.io/minu/changelog/) · [npm](https://www.npmjs.com/package/minu) · [Examples](https://aotr.github.io/minu/example/)

Lightweight HTML fragment loader. Fetch and inject server-rendered HTML — with
AJAX, forms, polling, out-of-band swaps, and live SSE content. Zero runtime
dependencies, ~4.1 KB gzipped. MIT licensed; contributions welcome.

Minu is for server-rendered apps that want htmx-style behavior without the
framework. Your server keeps returning HTML; Minu puts it where it belongs.

## Quick Start

**CDN (UMD):**

```html
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.min.js"
        integrity="sha384-2R0zeIHughFybo/BG5fVmkUimX5HvrAPvBPdQCnRFPIQ04vJBzyNnx4V1RvJaJGL"
        crossorigin="anonymous"></script>
<script>
    minu.init();
</script>
```

Also available from unpkg:
`https://unpkg.com/minu@1.9.0/dist/minu.min.js`

**CDN (ESM):**

```js
import minu from 'https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.esm.mjs';
minu.init();
```

Pin a version in production; both CDNs serve immutable npm files and allow
cross-origin requests.

**npm:**

```bash
npm install minu
```

```js
const minu = require('minu');   // CommonJS
// or: import minu from 'minu'; // ESM
minu.init();
```

**Auto-start build (no `init()` call):**

```html
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.auto.min.js"
        integrity="sha384-PtdA6UWmHamE1ngU8ckQPZe4qS8APs2Nbp95PvSIp/WMr4Ef27roPjJFhzndjzu6"
        crossorigin="anonymous"></script>
```

`minu/auto` calls `minu.init()` on `DOMContentLoaded` (or immediately if the
document is already ready) and exposes the same instance. Use the plain build
when you register plugins like `minu/morph` or want to control startup timing.

## Usage

Add an attribute with the URL you want to fetch:

```html
<div minu-get="/widgets/price" minu-trigger="load" minu-target="#price">
    <div minu-loader>Loading…</div>
</div>
<div id="price">$0.00</div>
```

Minu fetches the URL, sanitizes the HTML, and swaps it into the target. With no
explicit target it uses a `minu-content` child, then the single `minu-content`
on the page, then the element itself.

## Attributes

### Requests

| Attribute | Description |
|---|---|
| `minu-get` | Fetch with GET |
| `minu-post` | Submit with POST |
| `minu-put` / `minu-patch` / `minu-delete` | Other verbs |
| `minu-trigger` | Event or trigger expression (default: `submit` on forms, `change` on fields, `click` on buttons, `load` otherwise) |
| `minu-target` | CSS selector for the swap target (`this` allowed) |
| `minu-swap` | `innerHTML` (default), `outerHTML`, `beforebegin`, `afterbegin`, `beforeend`, `afterend`, `delete`, `none` |
| `minu-vals` | JSON object of extra values |
| `minu-include` | Selector(s) of extra fields/forms to serialize |
| `minu-headers` | JSON object of request headers |
| `minu-credentials` | `omit`, `same-origin`, `include` |
| `minu-timeout` | Timeout in ms |
| `minu-confirm` | `confirm()` message before sending |
| `minu-prevent` | Set to `false` to allow native submit/click behavior |
| `minu-select` | Extract this CSS selector from the response before swapping |

Forms are serialized automatically when the trigger is inside a form (or is the
form). Files produce `multipart/form-data`; everything else is form-encoded.
GET values are appended to the query string.

### UI state

| Attribute | Description |
|---|---|
| `minu-loader` | Element shown during the request (legacy; display toggled) |
| `minu-indicator` | Selector(s) receiving the `minu-requesting` class |
| `minu-disable` | Selector(s) disabled during the request (`self`/`this` allowed) |
| `minu-content` | Default target inside the element |

Prefer `minu-indicator` + CSS. It keeps inline/flex layouts intact:

```css
.spinner { display: none; }
.minu-requesting { display: inline-block; }
```

## Triggers

`minu-trigger` accepts a DOM event name plus whitespace-separated modifiers.
When it is omitted, the default follows the element: `<form>` submits,
`<input>`/`<select>`/`<textarea>` fire on `change`, `<button>` fires on
`click`, and everything else loads on init.

| Trigger | Meaning |
|---|---|
| `load` | On init. Default for elements that are not forms, fields, or buttons |
| `click`, `submit`, `change`, `keyup`, … | Any DOM event |
| `every 5s` | Poll; skips while the tab is hidden |
| `revealed` | Load once when the element enters the viewport |
| `intersect` | Load every time the element enters the viewport |
| `once` | Fire at most once |
| `changed` | Only when the field value changed |
| `delay:300ms` | Debounce |
| `throttle:500ms` | Throttle |
| `from:#other` | Listen on another element |

```html
<input minu-get="/search" minu-trigger="keyup changed delay:300ms"
       minu-target="#results">
<div id="results"></div>
```

Submit and click events are prevented by default when Minu handles them. Forms
need no `preventDefault()` workaround.

## Events

All events bubble and carry `detail`.

| Event | Detail |
|---|---|
| `minu:contentSetup` | `{ url, trigger }` |
| `minu:beforeRequest` | `{ url, method, element }` — cancelable |
| `minu:contentLoaded` | `{ html, url, method }` |
| `minu:contentError` | `{ error, url }` |
| `minu:afterRequest` | `{ url, method, ok }` |
| `minu:sseOpen` | `{ url }` |
| `minu:sseMessage` | `{ data, event, url }` |
| `minu:sseError` | `{ error, url }` |
| `minu:trigger:<name>` | `{ name, url }` — from `Minu-Trigger` header |

```js
document.addEventListener('minu:contentLoaded', (event) => {
    console.log('loaded', event.detail.url);
});

document.getElementById('save').addEventListener('minu:beforeRequest', (event) => {
    if (!confirm('Save?')) event.preventDefault();
});
```

## API

| Method | Description |
|---|---|
| `minu.init(selector?)` | Initialize matching elements (idempotent) |
| `minu.reloadComponents(selector \| selector[])` | Re-fetch matching elements |
| `minu.reloadComponent(...)` | Deprecated alias |
| `minu.config({ headers, timeout, credentials })` | Global request defaults |
| `minu.registerSwap(name, handler)` | Register a plugin swap mode (`target, html`) |
| `minu.destroy()` | Abort requests, remove listeners, close streams |
| `minu.closeStream(element?)` | Close one or all SSE streams |

```js
minu.config({
    headers: { 'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]').content },
    timeout: 10000,
});
```

## Morph swaps (plugin)

Morphing preserves matching nodes, focus, text selection, and scroll position
across a swap. It ships as a separate 0.9 KB module so the core stays small.

```js
import minu from 'minu';
import morph from 'minu/morph';

minu.registerSwap('morph', morph);
minu.init();
```

From a CDN, the browser bundle exposes `minuMorph`:

```html
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.morph.min.js"></script>
<script>
    minu.registerSwap('morph', minuMorph);
    minu.init();
</script>
```

Then use `morph` like any other swap mode:

```html
<div minu-get="/inbox" minu-trigger="every 10s" minu-swap="morph">
    <input name="reply">
</div>
```

The secure build uses the same registration. Morph also works for OOB:
`minu-oob="morph:#cart"`.

## Server Protocol

Response headers:

| Header | Effect |
|---|---|
| `Minu-Trigger: refresh` | Dispatches `minu:trigger:refresh` on the requestor (comma-separated allowed) |
| `Minu-Redirect: /login` | Navigates |
| `Minu-Refresh: true` | Reloads the page |

Out-of-band swaps update other regions from one response:

```html
<!-- response -->
<div id="cart" minu-oob="#cart">3 items</div>
<div id="toast" minu-oob="beforeend:#toasts">Saved</div>
```

`minu-oob` defaults to `outerHTML` on the selector. An OOB-only response leaves
the main target untouched.

## Real-time Content (SSE)

Minu supports server-sent events with the same target/swap/OOB pipeline.

```html
<div minu-sse="/events/prices"
     minu-sse-event="price"
     minu-target="#price"
     minu-swap="innerHTML"></div>

<div id="price">$0.00</div>
<div id="ticker">waiting…</div>
```

The server sends HTML fragments:

```
event: price
data: <span class="price">$42.00</span><div id="ticker" minu-oob="#ticker">42 ms</div>

```

Rules:

- `EventSource` reconnects automatically; `retry:` and `id:` (Last-Event-ID) work as usual.
- `minu-sse-event` is comma-separated; default `message`.
- Every message is sanitized and swapped through `minu-swap`.
- `minu.destroy()` closes streams; `minu.closeStream(el)` closes one.
- Cross-origin streams need CORS. Disable proxy buffering (`X-Accel-Buffering: no`).

SSE is the recommended live-update path. Chat sends use normal `minu-post`;
only the receive side is a stream. WebSocket support is intentionally not
included — add it only if you need bidirectional push.

## JSON

JSON is supported **for attribute configuration only**:

- `minu-vals` — JSON object merged into request values. Nested values are
  stringified.
- `minu-headers` — JSON object merged into request headers.

Minu does **not** send JSON request bodies and does **not** parse JSON
responses. Non-GET bodies are `application/x-www-form-urlencoded` or
`multipart/form-data`; every response is read as text and treated as an HTML
fragment.

For a JSON API, render HTML on the server from the JSON, or use `fetch` and
your own renderer. See the runnable `example/json/` page in the repository for
the exact boundary.

## Alternatives

Minu is not a drop-in replacement for htmx. Pick the smallest tool that covers what you need.

| If you want | Use |
|---|---|
| history, extensions, and the larger htmx ecosystem | [htmx](https://htmx.org) |
| the smallest core and are willing to compose separate libraries | [Fixi](https://github.com/bigskysoftware/fixi) |
| signals and an SSE-first server-driven model | [Datastar](https://data-star.dev) |
| fragments, forms, polling, OOB, SSE, and opt-in morph in ~4 KB | Minu |

Minu sits between Fixi and htmx. Fixi is smaller and leaves more out. htmx has more features and a much larger ecosystem. Use htmx if you need those features.

## Related tools

Two separate MIT-licensed tools by the same author.

### PixelPress

Bulk image compression and transcoding to AVIF, WebP, JPEG, and PNG. It handles globs, responsive widths, transforms, cache, manifests, HTML reports, and `<picture>` snippets.

```bash
npx pixelpress "public/images/**/*.{jpg,png}" -o dist -f avif,webp
# no install needed; add --save-dev when you want it in the build
```

[Website](https://aotr.github.io/pixelpress/) · [Source](https://github.com/aotr/pixelpress) · [npm](https://www.npmjs.com/package/pixelpress)

### hue-shift

Give every VS Code project its own window colour and every JetBrains project a matching toolbar. It runs from the terminal, with no extension or daemon.

```bash
npx hue-shift-cli --random
```

[Website](https://aotr.github.io/hue-shift/) · [Source](https://github.com/aotr/hue-shift) · [npm](https://www.npmjs.com/package/hue-shift-cli)

### open-a11y

A self-hosted accessibility toolbar with 30 tools, 7 profiles, keyboard shortcuts, and adapters for Vanilla JS, React, Vue, Svelte, Angular, Laravel Blade, and Livewire. MIT licensed.

```bash
npm install @aotr/open-a11y
```

[Website](https://aotr.github.io/open-a11y/) · [Source](https://github.com/aotr/open-a11y) · [npm](https://www.npmjs.com/package/@aotr/open-a11y)

## Security

**Do not open a public issue for a security vulnerability.** Email
**animesh.aotr@gmail.com** first, with the subject “Minu security report”.
See [SECURITY.md](SECURITY.md) for scope and disclosure expectations.

`minu.js` strips scripts, inline event handlers, and `javascript:` URLs. It is
**not an XSS boundary** — regex sanitization never is.

For untrusted HTML, install DOMPurify and use the secure build:

```bash
npm install minu dompurify
```

```js
import minu from 'minu/secure';
minu.init();
```

The secure build throws at load if DOMPurify is missing.

CDN secure build:

```html
<script src="https://cdn.jsdelivr.net/npm/dompurify@3/dist/purify.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.secure.min.js"></script>
<script>minu.init();</script>
```

## Examples

Run these from a repository checkout — the published npm package ships only
the built library and typings.

```bash
npm install
npm run build
npm run examples   # http://localhost:3000
```

| Example | Live page | Shows |
|---|---|---|
| Basic | https://aotr.github.io/minu/example/basic/ | Auto-load a widget |
| Form | https://aotr.github.io/minu/example/form/ | POST, loader, indicator, disable, confirm |
| Tabs | https://aotr.github.io/minu/example/tabs/ | Click-triggered shared target |
| Search | https://aotr.github.io/minu/example/search/ | Debounce, `changed`, `minu-select` |
| Polling | https://aotr.github.io/minu/example/polling/ | `every 2s` and visibility pause |
| Lazy reveal | https://aotr.github.io/minu/example/lazy/ | `revealed` / `intersect` |
| Swap modes | https://aotr.github.io/minu/example/swap/ | All eight swap behaviors |
| OOB | https://aotr.github.io/minu/example/oob/ | One response updates three regions |
| Headers | https://aotr.github.io/minu/example/headers/ | `Minu-Trigger`, `Minu-Redirect`, `Minu-Refresh` |
| Events | https://aotr.github.io/minu/example/events/ | Lifecycle log and cancellation |
| JSON | https://aotr.github.io/minu/example/json/ | JSON attributes vs. JSON responses |
| Live SSE | https://aotr.github.io/minu/example/live/ | SSE price + OOB ticker |

The GitHub Pages site is static, so its dynamic demos use a small browser-side
adapter that simulates the server responses. The Node demo server is the real
implementation; run `npm run examples` to use it.

The `npm run demo:live` alias starts the same server for the live SSE page.
A plain static server will not run the `/demo/*` endpoints.

## Build & Test

The build uses **Vite+** (Rolldown) in library mode:

```bash
npm run build   # dist/ + gzip budget gate
npm test        # build + type check + node:test + jsdom
```

Requires Node 22+ for the build; the shipped files run in modern browsers.
Outputs: `minu.min.js` / `minu.js` (UMD), `minu.esm.mjs` (ESM), plus the
`minu.secure.*` variants. Runtime dependencies: none.

## Migrating from 1.1

- `init()` no longer double-binds.
- Events bubble.
- Forms no longer need a manual `preventDefault()`.
- `minu-loader` / `minu-content` keep working.
- `reloadComponent()` still works (deprecated).

## Contributing

Contributions are welcome: bug reports, docs, examples, tests, and focused
features. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the setup, test, and PR
checklist.

By contributing, you agree that your work is licensed under the MIT license.

Security reports go to **animesh.aotr@gmail.com**, not the public issue
tracker. See [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE). Contributions are accepted under the same
license.

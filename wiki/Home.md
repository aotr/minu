# Minu

Minu is a 4.1 KB HTML fragment loader for server-rendered apps. It adds requests, forms, polling, out-of-band swaps, and SSE without a SPA or a build step.

- [API Reference](API-Reference)
- [Coming from htmx](https://aotr.github.io/minu/from-htmx/)
- [Project page](https://aotr.github.io/minu/home/)
- [Examples](https://aotr.github.io/minu/example/)
- [Morph vs innerHTML](https://aotr.github.io/minu/example/morph/)
- [npm](https://www.npmjs.com/package/minu)
- [GitHub](https://github.com/aotr/minu)
- [Tools by the same author](https://aotr.github.io/minu/tools/)
- [open-a11y](https://aotr.github.io/open-a11y/)
- [Security policy](https://github.com/aotr/minu/blob/main/SECURITY.md)

## Install

```bash
npm install minu
```

```html
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.min.js"
        integrity="sha384-2R0zeIHughFybo/BG5fVmkUimX5HvrAPvBPdQCnRFPIQ04vJBzyNnx4V1RvJaJGL"
        crossorigin="anonymous"></script>
<script>minu.init();</script>
```

Auto-start (no `init()` call):

```html
<script src="https://cdn.jsdelivr.net/npm/minu@1.9.0/dist/minu.auto.min.js"></script>
```

## Ten-second example

```html
<div minu-get="/widgets/price"
     minu-trigger="every 5s"
     minu-target="#price"></div>

<div id="price">$0.00</div>
```

The server returns an HTML fragment. Minu swaps it into the target.

## What it does

- GET, POST, PUT, PATCH, DELETE
- Targets and eight swap modes, plus an opt-in morph plugin
- Forms, values, headers, timeout, confirm, disable, indicator
- Triggers: `load`, `click`, `submit`, `every`, `revealed`, `intersect`, `once`, `changed`, `delay`, `throttle`, `from`
- Out-of-band swaps and `Minu-Trigger`, `Minu-Redirect`, `Minu-Refresh`
- SSE with native `EventSource`
- DOMPurify-backed secure build

## What it does not do

Routing/history, WebSockets, or JSON response parsing. Morphing is available as the separate `minu/morph` plugin. Use htmx if you need its extension ecosystem or history support.

The default build is not an XSS boundary. Use `minu/secure` for untrusted HTML.

Morph plugin:

```js
import minu from 'minu';
import morph from 'minu/morph';

minu.registerSwap('morph', morph);
minu.init();
```

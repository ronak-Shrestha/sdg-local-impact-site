# People & Basics | Network analysis

[Open the Sano Thimi price board](https://ronak-shrestha.github.io/sdg-local-impact-site/)

The first visit returned both the HTML page and the grocery prices with `200 OK`. On reload, the browser checked the page with the server and read the prices from its disk cache.

## How the browser finds the page

| URL part | Value | Purpose |
|---|---|---|
| Scheme | `https` | The browser uses an encrypted connection. |
| Host | `ronak-shrestha.github.io` | The browser looks up this name using DNS. |
| Port | `443` | HTTPS uses this port by default, so it is omitted from the URL. |
| Path | `/sdg-local-impact-site/` | This points to the project home page on GitHub Pages. |

The home URL has no query or fragment. In a [filtered link](https://ronak-shrestha.github.io/sdg-local-impact-site/?q=rice#prices), the script reads the query `?q=rice` to filter the cards. The browser uses `#prices` to jump to the price board without sending that fragment to the server.

### DNS lookup

```cmd
nslookup ronak-shrestha.github.io
```

The DNS resolver at `fe80::1` returned four IPv4 and four IPv6 addresses. The non-authoritative answer came from the resolver. Both DevTools screenshots show a connection to `[2606:50c0:8002::153]:443`, which matches one of the IPv6 addresses below.

| IPv4 | IPv6 |
|---|---|
| `185.199.108.153` | `2606:50c0:8000::153` |
| `185.199.109.153` | `2606:50c0:8001::153` |
| `185.199.110.153` | `2606:50c0:8002::153` |
| `185.199.111.153` | `2606:50c0:8003::153` |

![Command Prompt showing the DNS resolver and eight addresses for the GitHub Pages host](images/dns.png)

## First visit

After resolving the host, the browser establishes a secure connection and requests the page. It reads the HTML and loads the stylesheet and JavaScript. The script then calls `fetch('data.json')` to get the prices. This separate request explains why the navigation can appear even if the price list fails to load.

| Resource | Method | Status | Compressed body length |
|---|---|---|---:|
| `/sdg-local-impact-site/` | GET | 200 OK | 1,608 bytes |
| `/sdg-local-impact-site/data.json` | GET | 200 OK | 299 bytes |

Both requests used GET to retrieve files. The server returned the requested content in each response.

### Page request

![HTML request showing GET, 200 OK and response headers](images/page.png)

### Price data request

![JSON request showing GET, 200 OK and response headers](images/data.png)

### Three response headers

| Header | Observed value | What it means |
|---|---|---|
| Content-Type | HTML page: `text/html; charset=utf-8`. Price file: `application/json` media type. | The page contains UTF-8 HTML. The price file contains JSON, which the script parses into records. |
| Cache-Control | `max-age=600` on both files | A cache can normally treat each response as fresh for 600 seconds (10 minutes). A reload can still trigger a check with the server. |
| Content-Encoding | `gzip` on both files | The server compressed the content for transfer. The browser decompresses it before use. |

## What changed on reload?

| Resource | Status | Size column | Time |
|---|---|---|---:|
| Page | 304 Not Modified | 0.1 kB | 31 ms |
| data.json | 200 | disk cache | 65 ms |

The browser asked the server whether the saved page was still current. The server replied with 304, so the browser reused its saved HTML without downloading the full page again.

For `data.json`, the status still showed 200. The Size column showed disk cache, so the browser reused the saved response locally. The stylesheet, JavaScript and tomato logo also came from disk cache.

![Reload showing a 304 for the document and disk cache for data.json](images/reload.png)

## Why the site is static

GitHub Pages serves the same HTML, CSS, JavaScript and JSON files to visitors. The browser builds the price cards and recalculates the lowest price when a visitor filters the list. Saving a favourite changes localStorage in that browser. It does not update the price file on GitHub.

## Lighthouse audit

| Performance | Accessibility | Best Practices | SEO |
|---:|---:|---:|---:|
| 100 | 100 | 100 | 91 |

The accessibility score of 100 exceeds the assignment target of 90.

![Lighthouse report for the live site showing all four scores](lighthouse.png)

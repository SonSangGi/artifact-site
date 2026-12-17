# sanggi fork

`SonSangGi/artifact-site` — [lexmount/artifact-site](https://github.com/lexmount/artifact-site) fork, deployed at https://share.sanggi.dev (gitops: `SonSangGi/gitops` → `share/apps`).

## Branches
- `main`: upstream mirror (do not commit here)
- `sanggi`: deployed branch = an upstream release tag (or upstream `main`) + the changes below (currently v0.6.2 + upstream main `eb23fc5`: folder homepages, MCP Apps previews)

## Changes on top of upstream
| Change | Files |
|---|---|
| Login gate: the platform (home, Explore, My sites, admin, catalog/search APIs) requires sign-in (Keycloak OIDC). Open without an account: shared artifacts — `/v/<token>`, main links `/s/<slug>`, collections `/c/<token>`, their per-artifact APIs (`/api/sites/<slug>/…`, `/api/preview/*`, `/api/shares/*`, `/api/collections/*`) — whose access the server still decides per artifact; plus sign-in / OAuth / MCP / device plumbing and agent docs. Bearer tokens pass through. | `src/proxy.ts` |
| Viewer iframes and the `/api/preview` CSP add `allow-popups-to-escape-sandbox`, so links an artifact opens in a new tab (external sites) are not stuck in the sandbox. Upstream deliberately omits it; keep it when merging. | `src/lib/preview.ts`, `src/components/{site-viewer,presentation-viewer}.tsx`, `src/app/v/[token]/page.tsx`, `src/app/notifications/[id]/page.tsx` |
| Korean UI (`ko`): dictionary + language menu + Intl date locale. Style rules in `src/locales/ko/STYLE.md` (no translationese; leave strings that need no translation out of the dictionary so English shows). | `src/locales/ko/*`, `src/lib/i18n.ts`, `src/components/{auth-button,app-shell,admin-activity}.tsx`, `src/components/admin/format.ts`, `src/lib/marketing-metadata.ts` |
| Link-preview card for shared artifacts (`/s/`, `/v/`): generated 1200×630 card image (`/api/og/card`, title + description on a fixed design, Pretendard font; protected shares show title + lock notice only). Card text is HMAC-signed by the page metadata (preview secret), so the image route needs no access checks and cannot print arbitrary text. `summary_large_image`, and a fallback description (always Korean: "artifact-site에서 공유된 문서") when the artifact has none. Protected links keep their non-revealing descriptions. | `src/lib/share-card.ts`, `src/app/api/og/card/route.tsx`, `src/assets/fonts/`, `src/proxy.ts`, `next.config.ts`, `src/app/s/[slug]/page.tsx`, `src/app/v/[token]/page.tsx` |
| Release script | `scripts/sanggi-release.sh` |

## Updating to a new upstream release
```sh
git fetch upstream --tags
git checkout sanggi
git merge vX.Y.Z            # resolve conflicts (usually none: changes are mostly new files)
# new UI strings: diff zh-CN against ko and translate the missing keys per STYLE.md
git diff vPREV..vX.Y.Z -- src/locales/zh-CN
git push origin sanggi
scripts/sanggi-release.sh X.Y.Z-sanggi.1
# gitops: share/apps/values.yaml → image.tag: "X.Y.Z-sanggi.1"
```
Read upstream `CHANGELOG.md` "Upgrading" notes before bumping (DB changes are applied automatically at startup).

# doaaalfatafta.com — Quran Memorization Hub

Personal Quran memorization site for the owner and one friend. Public but not multi-tenant.

- **Hosting:** GitHub Pages (`mawinna/doaaalfatafta`), custom domain `doaaalfatafta.com` (Porkbun DNS → GitHub Pages IPs).
- **Stack:** Pure static SPA — no build step, no backend. Edit files, `git push` to deploy.
- **Audio:** Abu Bakr Ash-Shatri recitation, streamed per-ayah from `https://everyayah.com/data/Abu_Bakr_Ash-Shaatree_128kbps/SSSAAA.mp3` (zero-padded surah+ayah). Not rehosted (full set ~1.5 GB exceeds Pages limits).
- **Text:** Uthmani-script Quran bundled as `quran.json`.
- **Progress:** localStorage only (per browser, per user).

Ledger in `.projectos/`. Keep it updated on meaningful changes.

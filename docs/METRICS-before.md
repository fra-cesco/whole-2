# Metriche prima (baseline, commit 1c155d5)

Chromium headless, CPU rallentata ×4.

| Scenario | pronto (ms) | → area (ms) | → abitudini (ms) | → hub (ms) | KB scaricati |
|---|---|---|---|---|---|
| vuoto · phone | 939 | 94 | 42 | 45 | 426 |
| vuoto · desktop | 556 | 77 | 49 | 56 | 426 |
| 5000 voci · phone | 1322 | 357 | 38 | 683 | 426 |
| 5000 voci · desktop | 1295 | 364 | 45 | 720 | 426 |

Peso: index.html 427 KB (139 KB gzip) + finanza.html 311 KB (95 KB gzip, caricata solo aprendo Cash flow).

Controllo visivo/a11y (60 combinazioni: 5 larghezze × 2 temi × 6 schermate, tema scuro solo hub per axe):
- overflow orizzontale: 0 · errori JS: 0
- target interattivi < 44 px: 536 (somma sulle combinazioni)
- testi < 13 px: 126
- axe-core: color-contrast (serious) in 25 combinazioni

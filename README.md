# Japan in Numbers — National Statistics Portal

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/mohu2x/best-national-statistics-site-entry/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/mohu2x/best-national-statistics-site-entry/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

A dense, offline-first national statistics portal for Japan: population, economy,
prices, labour and all 47 prefectures, with real published figures (year-labelled),
hand-rolled SVG charts, a searchable/sortable prefecture table and a data explorer
with indicator comparison. No network requests; plain static files under `app/`.

Entry for the make.fun competition
[best-national-statistics-site-20261126-0539](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

## Run

```sh
node main.ts   # copies app/ and screenshots/ to /output (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json
```

Running `main.ts` twice produces byte-identical output. Node 22, standard library only.

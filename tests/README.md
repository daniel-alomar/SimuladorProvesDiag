# Comprovacions de la versió 2.0

Des de la carpeta principal, amb Node.js 22.4 o posterior per a les proves de navegador, executa les ordres següents.

```sh
node build.mjs --check
node tests/verify.mjs
```

La primera ordre comprova que els quatre HTML coincideixin amb el contingut de `src/`. Si has editat les fonts, primer executa `node build.mjs`. La segona comprova els càlculs i la coherència de la guia i el qüestionari sense biblioteques externes.

## Navegadors

Aquestes proves obren l’HTML local en perfils temporals. El simulador funciona independentment de les eines de prova.

- Per a Chromium cal el paquet de Node.js `playwright` amb el navegador instal·lat. Si ja tens Chromium al sistema, pots indicar el camí de l’executable amb `CHROMIUM`. Si el paquet està en una altra carpeta, indica el camí absolut del mòdul amb `PLAYWRIGHT_MODULE`.
- Per a Firefox cal una versió amb WebDriver BiDi. El programa cerca `firefox` al sistema o utilitza el camí de l’executable indicat amb `FIREFOX`.

```sh
node tests/chromium.mjs
node tests/firefox.mjs
```

Per desar captures, defineix la variable d’entorn `SCREENSHOTS` amb la carpeta de destinació. Per exemple, en Linux pots executar `SCREENSHOTS=/tmp/revisio node tests/firefox.mjs`.

La bateria compartida de `browser.mjs` comprova vuit mides de finestra, el desbordament horitzontal, la navegació, els canvis de paràmetres, les referències, els exemples de la guia, el qüestionari i els identificadors de les etiquetes accessibles. Utilitza interaccions programades en navegadors reals. Les captures permeten revisar la composició visual. Calen comprovacions addicionals per a l’ús tàctil en dispositius físics i amb lectors de pantalla.

# Simulador de proves diagnòstiques 2.0

[Català](README.ca.md) · [Español](README.es.md) · [English](README.md)

Eina educativa interactiva per entendre com el punt de tall, les distribucions del test i la prevalença influeixen en els resultats i en la probabilitat de malaltia. Adreçada a estudiants de biomedicina, bioestadística i ciències de la salut, docents i qualsevol persona interessada a comprendre les proves diagnòstiques.

## Com començar

Obre `index.html` al navegador. No cal instal·lar programes, crear un compte ni iniciar un servidor. El simulador funciona sense connexió; els enllaços externs requereixen Internet.

Prova l’escenari 8 i prem **Desa com a referència**. Augmenta la prevalença de l’1% al 10% sense moure el llindar. Observa què passa amb el valor predictiu positiu (VPP) i compara les dues corbes a **ROC i PR**. La referència de la primera prova es manté fins que la substitueixes, l’esborres o tornes a carregar la pàgina.

## Què hi trobaràs

- **Simulador**. Explora les distribucions, la matriu de confusió, la probabilitat de malaltia i les corbes ROC i PR. Pots triar una vista específica i comparar els valors amb una referència. Obre «Quin mode trio?» per orientar-te o prem «?» al costat de la referència per saber què es desa i què passa quan l’esborres.
- **Guia i teoria**. Nou capítols amb fórmules i exemples, una guia dels escenaris, un glossari i bibliografia. Els exemples s’obren directament al simulador.
- **Qüestionari**. 33 reptes amb explicacions immediates en mode d’aprenentatge o correcció al final en mode d’autoavaluació. Pots revisar els errors i repetir les preguntes pendents o fallades.

Els onze escenaris inclouen marcadors elevats o disminuïts, diferents graus de solapament i dispersió, estratègies orientades a sensibilitat o especificitat, cribratge de baixa prevalença, Bayes, puntuacions d’IA i identificació de mostres. La guia integrada descriu el context i proposa un experiment per a cadascun.

Disponible en català, castellà i anglès. Es pot utilitzar a classe, en pràctiques, per a estudi autònom o en divulgació.

## Model i interpretació

Les dades són **sintètiques**. Els noms clínics contextualitzen els exemples; no representen proves validades ni protocols assistencials. L’eina no està destinada a interpretar resultats personals o prendre decisions clíniques.

El model compara un resultat continu amb un patró de referència binari. Utilitza distribucions normals; l’escenari d’IA les transforma en scores logit-normals entre 0 i 1, sense pressuposar calibratge. Amb distribucions fixes, variar només la prevalença conserva la ROC però modifica els valors predictius i la PR. L’AUPRC integra el model continu, no és average precision mostral.

Dins del simulador, **Prova diagnòstica** i **Proves successives** comparteixen la primera prova. Pots ajustar el rendiment de la segona segons el primer resultat. **Identificació de mostres** conserva ajustos independents. Hi pots copiar la prevalença, la sensibilitat i l’especificitat de la primera prova i comparar els falsos positius esperats per milió amb la mateixa mostra o una de nova. L’escenari 11 només restableix aquest últim espai. Consulta els capítols 7 i 8 per conèixer els supòsits de cada model.

La matriu mostra recomptes esperats arrodonits sobre 1.000 persones. Les probabilitats es calculen sense aquest arrodoniment. El màxim de Youden és una cerca aproximada d’un únic llindar; no incorpora costos clínics. Consulta el manual per a les fórmules, els supòsits i els exemples detallats.

## Accessibilitat i verificació

Controls etiquetats, navegació amb teclat, resums textuals dels gràfics i taula de recomptes. Línies, trames i etiquetes complementen els colors. Aquestes mesures no equivalen a una auditoria completa d’accessibilitat.

Per modificar el projecte, edita els fitxers de `src/` i executa `node build.mjs` per regenerar l’HTML autònom i les còpies de compatibilitat. Amb `node build.mjs --check` pots comprovar que estan al dia. Les [proves de navegador](tests/README.md) són opcionals.

Executa `node tests/verify.mjs` per comprovar els càlculs. Les proves automàtiques no substitueixen la revisió visual o amb tecnologies de suport. L’historial d’evolució i verificacions es recull a [CANVIS.md](CANVIS.md).

## Autoria i col·laboracions

- **Autor:** [Daniel Alomar-Claramonte](https://github.com/daniel-alomar).
- **Coautors:** Jordi Piera-Jimenez, Ferran Torres, Laia Humbert-Vidan, Caridad Pontes, Gerard Carot-Sans.
- **Assistència en el desenvolupament:** Google Gemini i Codex.

## Suggeriments i incidències

Pots comunicar-los a [GitHub Issues](https://github.com/daniel-alomar/SimuladorProvesDiag/issues).

## Llicència

[Creative Commons Reconeixement–NoComercial 4.0 Internacional (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/). Permet compartir i adaptar el material amb atribució i per a usos no comercials, d’acord amb els termes de la llicència.

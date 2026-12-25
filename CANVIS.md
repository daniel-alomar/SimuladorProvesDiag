# Revisió del simulador de proves diagnòstiques

Data: 24 d’octubre de 2026.

## Fitxers i instal·lació

- `index.html`: simulador autònom actualitzat; es pot obrir directament al navegador.
- `README.md`, `README.ca.md`, `README.es.md`: documentació actualitzada en anglès, català i castellà.
- `tests/verify.mjs`: proves numèriques sense dependències externes, executables amb Node.js.

Per actualitzar el repositori, copia aquests fitxers conservant l’estructura de carpetes i la llicència existent. Per utilitzar només el simulador, obre `index.html`.

## Correccions aplicades

1. AUC amb el signe corresponent a la polaritat seleccionada i tram visible per a AUC inferior a 0,5.
2. Probabilitats gaussianes sense retall artificial a 0,0001–0,9999; les cues petites es calculen directament. Divisions per zero i resultats impossibles es representen explícitament.
3. Interpretació basada en probabilitat prèvia, VPP i risc després d’un negatiu, amb els límits clínics de SnNout, SpPin i les RV.
4. Validació dels camps numèrics abans d’actualitzar el model; restauració del valor anterior i missatge accessible quan una entrada és invàlida.
5. Calibratge dels escenaris de cribratge rar, Q9, Q14, Q17 i Q20 perquè concordin amb els enunciats. Distribució equilibrada de la posició de les respostes correctes.
6. Explicació corregida d’AUC=0,5, heteroscedasticitat, efecte d’espectre, independència condicional i diferència entre J(c) i max J.
7. ROC completa amb extrems (0,0) i (1,1); finestra de densitat que cobreix almenys sis desviacions estàndard a cada costat de les dues mitjanes.
8. Matriu de recomptes esperats arrodonits, amb denominadors explicats. Els 100 pictogrames utilitzen fraccions de color que preserven els recomptes enters, inclosos els errors poc freqüents.
9. Cerca de Youden documentada en [5,95], amb pas 0,1 i ambdós extrems inclosos.
10. Etiquetes associades als controls, resums textuals de gràfiques, taula semàntica, navegació de pestanyes amb teclat, idioma del document actualitzat, focus conservat als exercicis i retorn textual anunciat.
11. Càrrega d’escenaris centralitzada, selector «Personalitzat / exercici» i actualització del gràfic sense reconstruir els pictogrames en passar-hi el cursor.
12. Manual de set capítols i README revisats en els tres idiomes. Es conserven l’autoria i la llicència originals.

## Disseny i ampliació del manual

- Simulador reorganitzat en observar, modificar i interpretar, amb tres targetes de risc.
- Manual de set capítols amb idees clau, fórmules desplegables, taules resoltes, glossari i guia clínica pròpia.
- Cinc exemples carregables al simulador, amb instruccions contextuals i focus al control corresponent.
- Navegació de capítols amb indicador actiu, accés directe al contingut i adaptació a pantalles estretes.
- Impressió del manual amb fórmules desplegades i restauració posterior de l’estat de lectura.
- README actualitzats en català, castellà i anglès.

## Segona revisió del disseny

- Substitució de la graella amb files compartides per dues columnes independents; desapareix la reserva d’espai sota els controls.
- Capçalera amb composició editorial, tipografia amb més contrast jeràrquic i paleta verd petroli.
- Tres targetes d’experiment amb nom, context i indicador de selecció.
- Escenari Bayes incorporat al selector; càlculs verificats i focus al control de prevalença.
- Microtextos revisats en els tres idiomes i eliminació de la repetició dels percentatges sota les targetes de risc.
- Reordenació dels panells en pantalles estretes conservant valors, interaccions i focus.
- Proves afegides per a l’escenari Bayes, les descripcions i els canvis entre amplades.

## Verificació

Han passat **19 grups de proves numèriques**, incloent-hi valors de referència de la CDF, simetria i cues, identitats bayesianes, inversió de polaritat, totals poblacionals, integració numèrica de la ROC, optimització de Youden i coherència dels exercicis.

Per repetir-les:

```sh
node tests/verify.mjs
```

També han passat **20 grups de proves d’interacció en un document simulat amb jsdom**: inicialització, noms accessibles, escenaris, validació, polaritat, text interpretatiu, pestanyes i idiomes, focus i puntuació dels exercicis, càrrega de casos, pictogrames, teclat, ajudes i referències ARIA; també exemples guiats en tres idiomes, navegació del manual i restauració després d’imprimir.

La política de seguretat de l’entorn ha bloquejat l’obertura del fitxer local al navegador. Per tant, **no s’ha completat una comprovació visual en navegador ni una auditoria amb lector de pantalla**. Les proves de document simulat substitueixen el context del canvas i les dimensions; no validen el dibuix real ni la disposició visual. Abans d’una publicació docent, convé comprovar visualment les tres llengües en pantalla ampla i mòbil.

## Ajustos de comparació simultània — 25 d’octubre de 2026

Resum fix opcional dels quatre recomptes en pantalles amples, coherent amb la matriu completa. Es desactiva amb Esc sense moure el focus. Espai de desplaçament reservat i desactivació en pantalles estretes o baixes. Alçada del gràfic limitada per evitar creixement proporcional excessiu. Proves de sincronització, visibilitat i teclat superades; comprovació visual pendent.

### Distribució visual al resum fix

Els recomptes apareixen a l’esquerra i una graella de 20 × 5 quadres a la dreta. Cada quadre representa 10 persones; els colors fraccionats conserven els recomptes, inclosos els errors poc freqüents. Les dues graelles utilitzen la mateixa funció de dibuix. S’ha comprovat la coincidència dels 100 quadres amb la vista completa en els escenaris de troponina, cribratge rar i Bayes.

### Correcció de la finestra sense maximitzar

Eliminat el límit de 1.100 × 650 que amagava el resum. La casella controla la visibilitat independentment de la mida; en finestres estretes o baixes es mostren només els recomptes. En desactivar-lo es conserva l’espai reservat per evitar el salt dels crèdits. Verificades les transicions de mida, la casella i la conservació de l’espai i del contingut del peu.

### Seguiment de l’àrea visible del navegador

Etiqueta canviada a «Mostrar resum de la matriu de confusió». Posició del resum ajustada amb visualViewport quan està disponible, incloent desplaçaments i canvis de mida. Proves de coordenades i traducció superades. La causa del comportament notificat no s’ha pogut reproduir visualment; no es dona per confirmada la resolució al navegador. Es facilita simulador-resum-revisat.html com a còpia idèntica per descartar una pestanya amb contingut anterior.

### Compatibilitat del resum amb Firefox

Després de la notificació que Chromium conserva el resum però Firefox l’amaga en restaurar la finestra, s’elimina l’ancoratge JavaScript basat en visualViewport. El resum utilitza exclusivament position: fixed amb bottom, left i right a zero. La mesura de l’espai reservat es programa després del canvi de mida i rebutja alçades nul·les o no finites. Es conserva l’etiqueta «Mostrar resum de la matriu de confusió».

Han passat 19 grups numèrics i 20 grups de document simulat. Les proves comproven que valors nuls o desactualitzats de visualViewport no alteren la geometria CSS. Aquestes proves no executen Firefox: la resolució del problema en aquest navegador continua pendent de confirmació visual.

### Diagnòstic del problema persistent a Firefox

S’afegeix un panell desplegable sota la casella del resum. Informa de la versió del navegador, mida de la finestra, geometria, estils calculats i element superposat al centre del resum. No transmet dades. El problema continua pendent de diagnòstic amb les dades de la finestra afectada. Verificats 19 grups numèrics i 21 grups d’interacció amb document simulat.

### Versió final sense diagnòstic

L’usuari confirma que el resum sí que apareixia: en restaurar la finestra, la part inferior quedava fora de la pantalla. Es retira completament el panell de diagnòstic, els seus textos, estils i esdeveniments. Es manté l’ancoratge natiu amb CSS i la mesura agrupada amb requestAnimationFrame per reservar espai, evitant escriptures d’estil quan el valor no canvia. Es conserva «Mostrar resum de la matriu de confusió» i l’adaptació compacta. Verificació final: 19 grups numèrics i 20 grups d’interacció superats.

## Introducció, destinataris i coautoria — 28 d’octubre de 2026

- Recuperada la introducció al paradigma continu i al llindar de decisió, amb patró de referència, distribucions normals i variàncies desiguals. Es diferencia el llindar de classificació de la decisió assistencial i s’evita presentar una dispersió més gran en casos com una regla general.
- Caridad Pontes afegida a la coautoria del peu, les metadades i els tres README.
- Nova secció inicial «Abans de començar»: destinataris, objectius, usos docents i divulgatius, itinerari d’aprenentatge, funcionament i límits.
- Text breu a la primera pestanya amb enllaç directe a la nova secció, incloent canvi de pestanya, indicador de navegació i focus.
- Canvis en català, castellà i anglès.
- Han passat 19 grups numèrics i 21 grups d’interacció. La comprovació de pantalla continua sense automatització visual en navegador.

## Claredat docent i lectura sense dependre del color — 28 d’octubre de 2026

Es manté el simulador com a entrada. Afegides introduccions als capítols 2, 3 i 5. Retirat el recompte de capítols. Els experiments indiquen escenaris 1, 8 i 9. Compactats el gràfic ROC, les cel·les de la matriu i els quadres de cohort amb dimensions màximes adaptables.

Afegides trames diferenciades per VP, FP, FN i VN a les regions del gràfic i a les dues graelles, amb mostres a la llegenda i als recomptes. Línia contínua per a la població sense malaltia i discontínua per a la població amb malaltia. Les etiquetes i els resums textuals es conserven.

Verificació: 19 grups numèrics i 22 d’interacció. Comprovada la conservació exacta dels recomptes a les cel·les fraccionades amb patrons. No s’ha completat una comprovació visual ni amb persones amb daltonisme.

### Enllaç a la llicència

El peu del simulador enllaça a la pàgina oficial de CC BY-NC 4.0 en una pestanya nova, en lloc del fitxer local LICENSE.

## Destinataris sota el títol i proves successives — 28 d’octubre de 2026

El bloc «Per a estudiants…» se situa immediatament després del títol, sense la separació anterior. S’amplia el capítol 3 amb la distinció entre sensibilitat, especificitat, exactitud i VPP, i el capítol 5 amb un exemple de dos positius i els límits de la independència condicional. Textos en tres idiomes. Verificats els resultats 95/590 i 361/460, la posició del bloc introductori i les proves existents (19 grups numèrics i 22 d’interacció).

## Simplificació comunicativa de la capçalera — 28 d’octubre de 2026

Un únic títol («Entén el resultat d’un test.»), una frase explicativa i l’enllaç als destinataris i usos. Retirat el sobretítol «Laboratori de diagnòstic» i el paràgraf redundant de destinataris, desenvolupat al manual. La nota «Model docent · dades sintètiques» acompanya l’escenari actiu. Canvis en tres idiomes; comprovada l’estructura i superats els 22 grups d’interacció existents.

## Precision–recall i scores d’IA — 28 d’octubre de 2026

Afegides PR, AUPRC integrada i referència de prevalença al costat de ROC. Escenari 10 amb scores logit-normals entre 0 i 1 i patró binari. Controls, explicacions accessibles i manual en tres idiomes; es mantenen les trames i els estils de línia. Validació: 21 grups numèrics i 23 d’interacció; la comprovació visual en navegador real resta pendent.

## Guia dels escenaris — 28 d’octubre de 2026

Nova secció del manual, després de la introducció per a destinataris, amb deu fitxes desplegables: context, experiment proposat, límits i botó de càrrega. Accés directe des del simulador; prevalences inicials llegides de PRESETS. Disponible en tres idiomes. Conservada la correcció de Gerard Carot-Sans del fitxer de partida i sincronitzada als README. Superats 21 grups numèrics i 24 d’interacció, inclosa la càrrega de tots els escenaris en tres idiomes. No s’ha fet verificació visual en navegador real.

## Redistribució de la capçalera

Control del resum de la matriu traslladat a la columna introductòria, després de l’escenari actiu. Les instruccions i l’enllaç a la guia precedeixen els tres experiments, sota un únic encapçalament. Columnes alineades a la part superior i descripció ampliada en tres idiomes. Superats els 24 grups d’interacció en DOM simulat; pendent la verificació visual en navegador real.

## Format de les fórmules del manual

Revisats els tres idiomes: 8 blocs i 29 expressions per idioma, amb equacions separades, fraccions tipogràfiques, exponents i subíndexs coherents. Definicions de sensibilitat i especificitat separades del paràgraf i explicació de la probabilitat condicionada. PR i AUPRC deixen de presentar-se com a codi. Lectura textual accessible per a cada expressió i blocs desplaçables amb teclat en pantalles estretes, sense dependències externes. Superats els 21 grups numèrics i 24 d’interacció; pendent la inspecció visual en navegador real.

## Reorganització editorial dels README — 29 d’octubre de 2026

Els tres README descriuen el producte actual amb la mateixa estructura: inici, continguts, model, accessibilitat, autoria i llicència. S’eliminen repeticions, detalls de disposició i narratives d’implementació. ROC i PR s’integren amb la resta de mètriques; la IA queda contextualitzada entre els deu escenaris. Es corregeixen les referències antigues a vuit escenaris i sis capítols. La llicència tanca el document i enllaça a Creative Commons.

Els detalls de les incorporacions es conserven a les entrades anteriors d’aquest historial: integració AUPRC amb Simpson en 4.096 intervals sobre ±10 desviacions dels casos, reutilització del resultat quan només varia el llindar, exemple AUPRC 0,5483 → 0,9118 en canviar la prevalença de l’1% al 20%, i comprovacions numèriques i d’interacció. El manual de l’aplicació continua contenint les explicacions i fórmules detallades.

Criteri editorial: cada evolució s’ha d’integrar en el seu context i amb un pes proporcional al conjunt. El README presenta l’eina; CANVIS.md recull les novetats i les verificacions. No s’afegeixen apèndixs de novetats després de la llicència.

## Proves successives i revisió del simulador

El panell d’interpretació permet comparar les quatre combinacions de resultats de dues proves. La segona admet sensibilitat i especificitat pròpies o les de la primera, amb independència condicionada a l’estat de malaltia. L’opció de repetició idèntica mostra el cas límit de dependència completa. El model no estima dependències parcials. Les corbes i els recomptes continuen descrivint la primera prova.

El capítol de Bayes permet carregar l’exemple de l’1% amb dues proves de sensibilitat i especificitat del 95%. El càlcul conserva les probabilitats conjuntes abans de l’arrodoniment i distingeix resultats impossibles de probabilitats nul·les.

S’han alineat les àrees amb els gràfics ROC i PR, millorat el mostreig de les densitats de puntuacions prop de 0 i 1 i precisat les etiquetes accessibles dels controls. En obrir un repte, la vista es desplaça al llindar.

Verificació amb 23 grups de proves numèriques i de coherència, 24 grups d’interacció en DOM simulat i comprovació del flux de dues proves en Chromium en tres idiomes. Revisió visual a 320, 390, 1.100 i 1.440 píxels d’amplada.

La comprovació en Firefox 162.0.2 ha cobert el càlcul de les quatre combinacions, la repetició idèntica, la validació d’entrades, el canvi d’idioma, la càrrega d’exemples des de la guia i els reptes i l’efecte de la prevalença en les corbes. El resum fix es manté al peu de la finestra a 320, 390, 1.100, 1.280 i 1.440 píxels d’amplada. Al repositori, el fitxer de proves es trasllada a tests/verify.mjs perquè coincideixi amb la ruta del README i pugui llegir index.html.

## Rendiment i dependència de les proves successives

El panell separa la relació entre resultats del rendiment de la segona prova. La repetició exacta fixa les taxes de la primera i conserva la configuració anterior per recuperar-la en tornar a la independència condicional.

El capítol de Bayes explica la dependència parcial amb un exemple numèric. La guia clínica distingeix la revisió de làmines, la repetició tècnica i el mostreig en una biòpsia. Quatre preguntes amb explicacions i accés al simulador o a la guia completen el bloc de proves successives en tres idiomes.

Verificació amb 24 grups de proves numèriques i de coherència, 25 d’interacció simulada i comprovacions del flux en Firefox i Chromium. Ajustada la mida del selector en pantalles estretes després de comprovar-lo a 320 píxels.

## Dependència parcial i identitat de les mostres

El simulador permet ajustar per separat la sensibilitat i l’especificitat de la segona prova després d’un primer positiu i després d’un primer negatiu. Cada fila es calcula a partir de les probabilitats conjuntes sense arrodonir. Si un camp és invàlid, l’altra fila conserva els seus resultats.

El capítol de Bayes incorpora un exemple reproduïble amb taxes condicionals hipotètiques. La guia clínica presenta un cas fictici per distingir la reproductibilitat d’una anàlisi de la verificació de l’origen d’una mostra. Els reptes 25 al 27 treballen els dos càlculs i la traçabilitat. Els continguts estan disponibles en català, castellà i anglès.

S’han superat 26 grups de proves numèriques i de coherència i 26 grups de proves d’interacció simulada. La revisió en Firefox i Chromium ha cobert la càrrega d’exemples, els canvis de mode, la validació i la disposició de la interfície entre 320 i 1.440 píxels.

## Identificació de mostres i confirmació de resultats

L’escenari 11 activa el mode avançat. També es pot activar manualment sota el resum de probabilitats de qualsevol escenari. Permet variar la probabilitat d’atribuir la mostra a una altra persona i la prevalença entre les mostres alienes. La matriu i el resum fix corresponen a la primera prova amb l’error d’identificació inclòs. Les corbes i les seves mètriques conserven el rendiment analític.

La comparació distingeix la reutilització del material, una extracció amb identificació independent i una segona mostra amb identificació perfecta com a cas límit. El càlcul pressuposa errors analítics independents donat l’estat de les mostres. El mode avançat substitueix temporalment els ajustos manuals de dependència per evitar comptar dues vegades el mateix error.

El capítol 6 presenta un exemple hipotètic d’identificació de mostres i enllaça les publicacions científiques sobre traçabilitat i verificació amb perfils d’ADN. Els reptes 28 a 30 completen el qüestionari en català, castellà i anglès.

S’han superat 29 grups de proves numèriques i de coherència i 29 grups d’interacció simulada. La comprovació de les dotze probabilitats de les tres estratègies inclou una enumeració independent de l’origen i els resultats de les mostres. S’ha revisat el funcionament a Firefox i Chromium a amplades de 320, 390, 1.100 i 1.440 píxels.

## Pestanya independent per a la identificació de mostres

La quarta pestanya té controls, matriu i resultats propis. Canviar de pestanya conserva els ajustos dels dos espais, inclosos els valors personalitzats i condicionals de la segona prova. El botó de còpia transfereix la prevalença, la sensibilitat i l’especificitat de la primera prova sense vincular els canvis posteriors.

L’escenari 11, la seva fitxa a la guia i els reptes 28 a 30 obren l’exemple inicial a la quarta pestanya. El simulador principal conserva l’escenari actiu. S’ha ajustat l’arrodoniment dels falsos positius per milió perquè coincideixi amb els exemples del qüestionari.

S’han superat 29 grups de proves numèriques i de coherència i 29 grups d’interacció simulada. La revisió amb Firefox i Chromium ha cobert la navegació, la conservació dels ajustos i la visualització a 320, 390, 1.100 i 1.440 píxels.

## Versió 2.0

### Organització i simulació

- Tres pestanyes principals. El simulador s’obre directament amb els controls del punt de tall i la prevalença, els indicadors principals i una visió general. La introducció i els experiments queden disponibles sota demanda.
- Cinc vistes per triar què es vol observar. En pantalles amples, la distribució, la matriu i les corbes ROC i PR es mostren en paral·lel. En mòbils, el selector de vista ocupa menys espai i els controls principals es mantenen a mà.
- Comparació de la primera prova amb una referència temporal. Inclou 17 files, diferències en punts percentuals per a les probabilitats i marques als gràfics. Els llindars de diferents escales no es resten.
- Les proves successives tenen un espai propi que mostra les quatre combinacions de resultats. La identificació de mostres manté els seus ajustos independents dins del simulador. L’escenari 11 conserva la configuració de les altres proves.

### Guia i qüestionari

- Nou capítols, guia dels onze escenaris, exemples interactius, glossari i bibliografia en català, castellà i anglès.
- El qüestionari permet practicar amb resposta immediata o fer una autoavaluació amb correcció al final. Inclou 33 reptes, resultats per tema i possibilitat de revisar i repetir errors o preguntes sense resposta.
- S’han ajustat els valors inicials dels exemples dels reptes 3, 6, 11 i 30 i s’ha incorporat el retorn a la pregunta d’origen.

### Manteniment i verificació

- Les fonts es divideixen en components, estils, continguts i funcions dins de `src/`. L’HTML generat continua funcionant sense connexió. Les tres còpies de compatibilitat es generen a partir de les mateixes fonts.
- Han passat els 32 grups de proves de càlcul i coherència i les [proves de navegador](tests/README.md) amb Chromium i Firefox. S’han revisat captures i comprovat vuit mides de finestra, de 320 × 640 a 1.920 × 1.080 píxels. S’ha corregit el desbordament de la guia en pantalles estretes.

### Resum fix de la matriu

El simulador s’obre amb la banda inferior desactivada, sense reservar espai ni duplicar la graella de població. La casella «Mostra el resum fix de la matriu» permet activar-la quan interessi mantenir els recomptes visibles. S’ha comprovat l’activació, la sincronització i la desactivació en Chromium i Firefox.

### Llegenda i ajuda del simulador

- La llegenda mostra la trama, la sigla i el nom complet de cada resultat. El nombre de columnes depèn de l’amplada del gràfic.
- S’han retirat la banda inferior, la casella per fixar-la i la segona graella de població. La matriu conserva els recomptes i les 100 cel·les amb trames.
- «Quin mode trio?» explica els tres modes i enllaça amb la introducció i els onze escenaris. Els experiments continuen disponibles als capítols de la guia.
- L’ajuda al costat de la referència explica què es desa i què es conserva quan s’esborra. En proves successives, la pantalla indica que la comparació correspon a la primera prova.

# Simulador de pruebas diagnósticas 2.0

[Català](README.ca.md) · [Español](README.es.md) · [English](README.md)

Herramienta educativa interactiva para comprender cómo el punto de corte, las distribuciones del test y la prevalencia influyen en los resultados y en la probabilidad de enfermedad. Dirigida a estudiantes de biomedicina, bioestadística y ciencias de la salud, docentes y cualquier persona interesada en las pruebas diagnósticas.

## Cómo empezar

Abre `index.html` en el navegador. No requiere instalación, cuenta ni servidor. Funciona sin conexión; los enlaces externos requieren Internet.

Prueba el escenario 8 y pulsa **Guardar como referencia**. Aumenta la prevalencia del 1% al 10% sin mover el umbral. Observa qué ocurre con el valor predictivo positivo (VPP) y compara las dos curvas en **ROC y PR**. La referencia de la primera prueba se conserva hasta que la reemplazas, la borras o recargas la página.

## Qué encontrarás

- **Simulador**. Explora las distribuciones, la matriz de confusión, la probabilidad de enfermedad y las curvas ROC y PR. Puedes elegir una vista específica y comparar los valores con una referencia. Abre «¿Qué modo elijo?» para orientarte o pulsa «?» junto a la referencia para saber qué se guarda y qué ocurre al borrarla.
- **Guía y teoría**. Nueve capítulos con fórmulas y ejemplos, una guía de escenarios, un glosario y bibliografía. Los ejemplos se abren directamente en el simulador.
- **Cuestionario**. 33 retos con explicaciones inmediatas en modo de aprendizaje o corrección al final en modo de autoevaluación. Puedes revisar los errores y repetir las preguntas pendientes o falladas.

Los once escenarios incluyen marcadores elevados o disminuidos, distintos grados de solapamiento y dispersión, estrategias orientadas a sensibilidad o especificidad, cribado de baja prevalencia, Bayes, puntuaciones de IA e identificación de muestras. La guía integrada explica su contexto y propone un experimento para cada uno.

Disponible en catalán, castellano e inglés. Puede utilizarse en clase, prácticas, estudio autónomo y divulgación.

## Modelo e interpretación

Los datos son **sintéticos**. Los nombres clínicos contextualizan los ejemplos; no representan pruebas validadas ni protocolos asistenciales. La herramienta no está destinada a interpretar resultados personales o tomar decisiones clínicas.

El modelo compara un resultado continuo con un patrón binario. Utiliza distribuciones normales; el escenario de IA las transforma en scores logit-normales entre 0 y 1, sin presuponer calibración. Con distribuciones fijas, cambiar solo la prevalencia conserva la ROC pero modifica los valores predictivos y la PR. AUPRC integra el modelo continuo; no es average precision muestral.

En el simulador, **Prueba diagnóstica** y **Pruebas sucesivas** comparten la primera prueba. Puedes ajustar el rendimiento de la segunda según el primer resultado. **Identificación de muestras** conserva ajustes independientes. Puedes copiar la prevalencia, la sensibilidad y la especificidad de la primera prueba y comparar los falsos positivos esperados por millón con la misma muestra o una nueva. El escenario 11 solo restablece este último espacio. Consulta los capítulos 7 y 8 para conocer los supuestos de cada modelo.

La matriz muestra recuentos esperados redondeados sobre 1.000 personas. Las probabilidades se calculan sin ese redondeo. El máximo de Youden es una búsqueda aproximada de un único umbral; no incorpora costes clínicos. Consulta el manual para las fórmulas, supuestos y ejemplos detallados.

## Accesibilidad y verificación

Controles etiquetados, navegación con teclado, resúmenes textuales de gráficos y tabla de recuentos. Líneas, tramas y etiquetas complementan los colores. Estas medidas no equivalen a una auditoría completa de accesibilidad.

Para modificar el proyecto, edita los archivos de `src/` y ejecuta `node build.mjs` para regenerar el HTML autónomo y las copias de compatibilidad. Con `node build.mjs --check` puedes comprobar que están al día. Las [pruebas de navegador](tests/README.md) son opcionales.

Ejecuta `node tests/verify.mjs` para comprobar los cálculos. Las pruebas automáticas no sustituyen la revisión visual o con tecnologías de apoyo. El historial de cambios y verificaciones está en [CANVIS.md](CANVIS.md).

## Autoría y colaboraciones

- **Autor:** [Daniel Alomar-Claramonte](https://github.com/daniel-alomar).
- **Coautores:** Jordi Piera-Jimenez, Ferran Torres, Laia Humbert-Vidan, Caridad Pontes, Gerard Carot-Sans.
- **Asistencia en el desarrollo:** Google Gemini y Codex.

## Sugerencias e incidencias

Puedes comunicarlas en [GitHub Issues](https://github.com/daniel-alomar/SimuladorProvesDiag/issues).

## Licencia

[Creative Commons Atribución–NoComercial 4.0 Internacional (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/). Permite compartir y adaptar el material con atribución y para usos no comerciales, conforme a los términos de la licencia.

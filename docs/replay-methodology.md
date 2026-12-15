# Estadísticas competitivas propias / Independent competitive stats

15/12/2026 — Investigación y herramienta preparadas; todavía no hay una muestra real analizada.

Fuente: [RLCS 2026, grupo de RLCS Referee](https://ballchasing.com/group/rlcs-2026-d3chsz8nje). Seleccionar únicamente el subgrupo World Championship 3v3, no mezclar 1v1/2v2. El grupo aparece restringido y la exportación requiere iniciar sesión; comprobar acceso autorizado y cobertura antes de usarlo.

1. Abrir el subgrupo y exportar Players game by game con Count: Each game once. [Documentación de CSV](https://ballchasing.com/doc/group-csv). No publicar el CSV con identificadores de jugadores.
2. Registrar el grupo exacto, torneo, modo, fecha, fuente y partidos cubiertos. Revisar una muestra manualmente. Si falta acceso, no eludir restricciones; no extrapolar.
3. Ejecutar `node tools/replay-car-usage.cjs export.csv`. El script agrupa por replay, descarta copias marcadas y claves de partida repetidas, requiere seis filas por replay y cuenta nombres de carrocerías; informa de filas sin coche, partidas sin clave, duplicados e incompletas. Seis filas no demuestran por sí solas que el modo sea 3v3: comprobarlo al seleccionar la muestra. Si no hay clave de juego, la deduplicación entre distintos archivos no es garantizable. Revisar además cambios de jugadores y nombres ambiguos.
4. Porcentaje = registros de una carrocería / registros con carrocería conocida × 100. Publicar junto a partidas, registros conocidos, desconocidos, exclusiones y limitaciones. Es frecuencia por jugador-partida, no porcentaje de jugadores únicos, ni de todos los profesionales.
5. Validar agregados antes de publicar; la herramienta no obtiene datos ni acredita cobertura. No confundir estadísticas de uso con superioridad física.

En la web se retiran los porcentajes y el ranking previo sin fuente reproducible. Los diez ejemplos conservan sus enlaces informativos y no constituyen una clasificación competitiva.

# Arquitectura de Freno de Mano

El proyecto está organizado en módulos ligeros para ejecutarse y editarse desde Termux y probarse en el navegador en `127.0.0.1:8080`.

## Módulos

* `index.html` y `styles.css`: interfaz visual, gráfico de velas en canvas, medidor de tensión/riesgo y controles.
* `engine.js`: definición de activos (`MES`, `MNQ`, `ACC-SIM`) y estado inicial (`freshState`).
* `micro_games.js`: posturas de red y objetivo, explicaciones por botón, comparativas cotidianas y minijuegos.
* `app.js`: cálculos de riesgo, comisión ida y vuelta, punto de equilibrio (*breakeven*), pausa *anti-revenge*, bloqueos y renderizado.

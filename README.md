# Freno de Mano

Simulador y juego didáctico interactivo para entrenar **gestión de riesgo, ejecución disciplinada y control emocional (*anti-tilt*)** en mercados de derivados y activos cotizados, respaldado por las notas del cuaderno **Pitágora criptografíca**.

La idea central es no depender de un manual largo antes de empezar: cada botón explica qué hace en lenguaje directo, se asocia con una **comparativa cotidiana** y muestra el impacto real en saldo, comisiones, riesgo y disciplina.

## Enlaces y referencias del proyecto

* **Repositorio:** `https://github.com/obaale08-del/Freno-de-mano-`
* **Base teórica y de reglas:** [Cuaderno Pitágora criptografíca](https://gemini.google.com/notebook/fcfadcda-6c26-4f23-9ec3-217a78ce1995)

## Estructura actual del repositorio

* `index.html` — Estructura visual de la sesión, gráfico de velas, selector de posturas y botones autoexplicativos.
* `styles.css` — Estilos oscuros de alto contraste, medidor de tensión/riesgo y estados visuales de alerta o pausa.
* `engine.js` — Catálogo de activos (`MES`, `MNQ`, `ACC-SIM`) y estado base de sesión (`freshState`).
* `micro_games.js` — Posturas de red/objetivo, explicaciones por botón, analogías cotidianas y secuencia de minijuegos.
* `app.js` — Lógica de simulación, cálculo de riesgo y *breakeven* por comisión, pausa *anti-revenge*, bloqueos y renderizado.
* `docs/arquitectura.md` — Mapa técnico de los módulos y flujo de ejecución.
* `docs/reglas-y-analogias.md` — Criterios de disciplina, límites de sesión y correspondencia con ejemplos cotidianos.

## Arranque local en Termux

```bash
cd ~/freno-de-mano
python3 -m http.server 8080 --bind 127.0.0.1


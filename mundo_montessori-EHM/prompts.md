Asistente de código: claude code

Actúa como un desarrollador senior full-stack con especialidad en educación
infantil y diseño UX/UI para niños.

Crea un juego educativo Montessori completo y autónomo en un  archivo HTML llamado index.html 
(sin dependencias externas salvo Google Fonts, solo HTML + CSS + JS).
Si el juego necesita imágenes u otros recursos (sonidos, sprites, etc.), inclúyelos también en esta carpeta o en subcarpetas organizadas.

ESTÉTICA: Orgánico-cálido "aula Montessori". Fondo crema (#FFF8F0), tipografía
redondeada y expresiva (Baloo 2 + Nunito desde Google Fonts), paleta terrosa con
acentos vibrantes: verde bosque, naranja calabaza, azul cielo, amarillo girasol.
Botones grandes y táctiles, bordes suaves, animaciones juguetonas con bounce.
Sin gradientes fríos, sin tipografía sans-serif genérica, sin estética "app corporativa".

COMPONENTES DEL JUEGO:
1. Header con título "🌱 Mundo Montessori", barra de estrellas acumulativas (☆×5)
   y contador de puntaje siempre visible con botón de reinicio
2. Navegación por 4 pestañas sin orden obligatorio (libertad Montessori de elección)
3. Footer decorativo con nombre de actividad activa
4. Overlay de feedback (correcto / incorrecto) con emoji aleatorio + mensaje corto,
   auto-cierre a 1.3 segundos, animación popIn cubic-bezier con bounce

ACTIVIDADES (4 paneles independientes generados por JS):

PANEL 1 — COLORES (Drag & Drop)
- 4 bolitas de color arrastrables (rojo 🍎, azul 🫐, verde 🥦, amarillo 🌻)
- 4 cestas receptoras con borde del color correspondiente
- Drag & Drop nativo HTML5: ondragstart, ondragover, ondragleave, ondrop
- Acierto: bolita desaparece, cesta marca estado "correct" con borde sólido verde
- Error: cesta anima "shake" 0.4s, bolita regresa a origen
- Al completar las 4: mensaje de celebración → rebuild automático a los 3.5s
- Principio Montessori: aprendizaje por manipulación física antes que verbal

PANEL 2 — CONTAR OBJETOS
- Dataset de 10 sets: { emoji, count } con conteos del 1 al 6
- Display central muestra N copias del emoji en grilla flex con gap
- 4 botones de opción circular (1 correcto + 3 distractores aleatorios sin repetir)
- Acierto: botón anima "pop" 0.35s → addScore(1) → rebuild tras 1.5s
- Error: botón anima "shake", botones se deshabilitan 900ms y re-habilitan
- Emoji reacciona a hover con scale + rotate para invitar la exploración táctil
- Principio Montessori: material concreto (objetos reales) antes que símbolo abstracto

PANEL 3 — LETRAS (Sonido + Imagen)
- Dataset de 16 entradas: { letter, word, emoji } (A=Avión ✈️ … T=Tortuga 🐢)
- Tarjeta central: letra grande en fuente Baloo 2 (7rem, sombra textural),
  emoji de objeto real, nombre de la palabra con la letra inicial resaltada en rojo
- 4 botones de opción cuadrada con letras; colores alternos rosa/amarillo
- Acierto: botón verde + pop → addScore(1) → rebuild tras 1.5s
- Error: botón rojo + shake → re-habilitar tras 900ms
- Principio Montessori: letra ligada siempre a imagen sensorial y sonido concreto

PANEL 4 — FORMAS GEOMÉTRICAS
- 6 formas definidas con SVG inline: círculo, cuadrado, triángulo, rectángulo,
  rombo, estrella (todos dibujados con primitivas SVG, fill="currentColor")
- Forma objetivo mostrada grande (100×100px) con color aleatorio y drop-shadow
- Grilla 3×2 de tarjetas seleccionables, cada una con SVG + nombre en español
- Acierto: tarjeta verde + pop → addScore(1) → rebuild tras 1.5s
- Error: tarjeta roja + shake → re-habilitar tras 900ms
- pointer-events deshabilitados en todas las tarjetas durante evaluación
- Principio Montessori: insets geométricos — reconocer formas antes de nombrarlas

SISTEMA DE PUNTUACIÓN:
- score global acumulado entre los 4 paneles
- Barra de 5 estrellas: ⭐×score + ☆×(5-score) hasta saturar en 5
- Flash ámbar en el número al sumar punto (animación CSS + remoción de clase)
- Botón "🔄 Reiniciar" hace score=0 y rebuilds los 4 paneles

ANIMACIONES REQUERIDAS (keyframes CSS):
- @keyframes shake: translateX ±8px en 5 pasos, 0.4s
- @keyframes pop: scale 1→1.2→1, 0.35s ease
- @keyframes popIn: scale 0.6 + translateY(30px) → scale 1 + translateY(0), 0.3s
  cubic-bezier(.34,1.56,.64,1) — da efecto de rebote en el overlay de feedback

ESTRUCTURA REQUERIDA:
- <style> con CSS variables (:root), fuentes, componentes, 4 paneles, overlay, keyframes
- Sección HTML: header → tabs nav → main (score-bar + 4 sections.game-panel) → overlay feedback
- <script> con: STATE → addScore() → switchTab() → showFeedback() →
  buildColorGame() + drag handlers → buildCountGame() + checkCount() →
  buildLettersGame() + checkLetter() → buildShapesGame() + checkShape() →
  buildAllGames() como init
- Cada buildX() genera innerHTML completo via template literals con datos aleatorios
- Sin frameworks, sin canvas, compatible Chrome/Firefox/Safari/mobile
- Comentario de cabecera con descripción, cómo se juega y decisiones de diseño Montessori
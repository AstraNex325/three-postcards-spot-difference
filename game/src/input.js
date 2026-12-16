// Input: mouse/touch marking on either panel, plus full keyboard play
// (arrow keys move a crosshair, Tab switches panel, Enter/Space marks).
// Geometry comes from the caller so input and painting never disagree
// about where a panel is. Points are reported in 560x420 panel space.

export function createInput(canvas, { geometry, onMark, onHover }) {
  const crosshair = { panel: 1, x: 280, y: 210, visible: false };
  let hover = null;

  function toPanel(event) {
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const g = geometry();
    for (let i = 0; i < 2; i++) {
      const p = g.panels[i];
      if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) {
        return {
          panel: i,
          x: ((px - p.x) / p.w) * 560,
          y: ((py - p.y) / p.h) * 420,
        };
      }
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const hit = toPanel(event);
    if (!hit) return;
    crosshair.visible = false;
    onMark(hit.panel, hit.x, hit.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    hover = toPanel(event);
    if (onHover) onHover(hover);
  });
  canvas.addEventListener('pointerleave', () => { hover = null; });

  window.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 4 : 16;
    const move = (dx, dy) => {
      crosshair.visible = true;
      crosshair.x = Math.min(552, Math.max(8, crosshair.x + dx));
      crosshair.y = Math.min(412, Math.max(8, crosshair.y + dy));
      event.preventDefault();
    };
    switch (event.key) {
      case 'ArrowLeft': move(-step, 0); break;
      case 'ArrowRight': move(step, 0); break;
      case 'ArrowUp': move(0, -step); break;
      case 'ArrowDown': move(0, step); break;
      case 'Tab':
        crosshair.visible = true;
        crosshair.panel = 1 - crosshair.panel;
        event.preventDefault();
        break;
      case 'Enter':
      case ' ':
        if (crosshair.visible) {
          onMark(crosshair.panel, crosshair.x, crosshair.y);
          event.preventDefault();
        }
        break;
      default: break;
    }
  });

  return {
    crosshair,
    get hover() { return hover; },
    /** Screenshot mode parks the crosshair somewhere photogenic. */
    parkCrosshair(panel, x, y) {
      crosshair.panel = panel;
      crosshair.x = x;
      crosshair.y = y;
      crosshair.visible = true;
    },
  };
}

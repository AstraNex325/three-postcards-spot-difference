// HUD: everything the player (and the screenshot judge) needs at a
// glance — game and scene name, "Postcard X of 3" with progress dots,
// a big remaining counter, found/total, score, hints, and a timer bar
// that drains and turns red under thirty seconds. DOM, updated from
// the game state; the canvas only paints the two postcards.

const $ = (id) => document.getElementById(id);

export function createHud({ onHint, onOverlayButton }) {
  const els = {
    sceneName: $('scene-name'),
    postcard: $('postcard-label'),
    dots: [...document.querySelectorAll('#dots .dot')],
    remaining: $('remaining'),
    found: $('found-label'),
    score: $('score'),
    streak: $('streak'),
    hintBtn: $('hint-btn'),
    timerFill: $('timer-fill'),
    timerText: $('timer-text'),
    message: $('message'),
    overlay: $('overlay'),
    overlayTitle: $('overlay-title'),
    overlayBody: $('overlay-body'),
    overlayBtn: $('overlay-btn'),
    overlayBtn2: $('overlay-btn2'),
  };
  els.hintBtn.addEventListener('click', onHint);
  els.overlayBtn.addEventListener('click', () => onOverlayButton('primary'));
  els.overlayBtn2.addEventListener('click', () => onOverlayButton('secondary'));

  let messageUntil = 0;

  return {
    /** Transient feedback line under the panels ("−5s — not there!"). */
    say(text, ms = 1800) {
      els.message.textContent = text;
      els.message.classList.add('show');
      messageUntil = performance.now() + ms;
    },
    showOverlay({ title, body, primary, secondary }) {
      els.overlayTitle.textContent = title;
      els.overlayBody.innerHTML = body;
      els.overlayBtn.textContent = primary;
      els.overlayBtn2.textContent = secondary || '';
      els.overlayBtn2.style.display = secondary ? '' : 'none';
      els.overlay.classList.add('show');
    },
    hideOverlay() {
      els.overlay.classList.remove('show');
    },
    update(state) {
      els.sceneName.textContent = `${state.scene.name} · ${state.scene.when}`;
      els.postcard.textContent = `Postcard ${state.levelIndex + 1} of 3`;
      els.dots.forEach((dot, i) => {
        dot.classList.toggle('done', i < state.levelIndex || state.finishedAll);
        dot.classList.toggle('current', i === state.levelIndex && !state.finishedAll);
      });
      const remaining = state.diffs.filter((d) => !d.found).length;
      els.remaining.textContent = remaining;
      els.found.textContent = `${state.foundCount} / ${state.diffs.length} found`;
      els.score.textContent = state.score.toLocaleString('en-US');
      els.streak.textContent = state.streak >= 3 ? `Streak ×${state.streak}` : '';
      els.hintBtn.textContent = `Hint (${state.hintsLeft})`;
      els.hintBtn.disabled = state.hintsLeft <= 0 || state.phase !== 'playing';
      const frac = Math.max(0, state.timeLeft / state.timeTotal);
      els.timerFill.style.width = `${(frac * 100).toFixed(1)}%`;
      els.timerFill.classList.toggle('low', state.timeLeft < 30);
      els.timerFill.classList.toggle('mid', state.timeLeft >= 30 && frac < 0.45);
      const secs = Math.ceil(Math.max(0, state.timeLeft));
      els.timerText.textContent =
        `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      els.timerText.classList.toggle('low', state.timeLeft < 30);
      if (messageUntil && performance.now() > messageUntil) {
        els.message.classList.remove('show');
        messageUntil = 0;
      }
    },
  };
}

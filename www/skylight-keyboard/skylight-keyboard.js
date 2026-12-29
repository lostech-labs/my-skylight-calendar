/*
 * Skylight Keyboard - an on-screen keyboard for Home Assistant dashboards.
 *
 * Tap a text field on the wall display and a keyboard appears. It works in
 * cards, Bubble Card pop-ups and Home Assistant's own dialogs.
 *
 * Install: copy this folder to /config/www/skylight-keyboard/ and add
 *   /local/skylight-keyboard/skylight-keyboard.js?v=1   (JavaScript Module)
 * under Settings -> Dashboards -> Resources.
 *
 * When it opens:
 *   auto (default)  fields tapped by touch on a Windows or Linux screen. Phones
 *                   and tablets keep their own keyboard, and so does a mouse.
 *   on              every field, also when clicked with a mouse
 *   off             never
 * To change it for one browser, open any dashboard once with ?keyboard=on,
 * ?keyboard=off or ?keyboard=auto added to its address. It is remembered.
 *
 * Colors can be set in a theme: skylight-keyboard-background,
 * skylight-keyboard-key, skylight-keyboard-key-alt, skylight-keyboard-text and
 * skylight-keyboard-accent.
 */
(() => {
  if (window.skylightKeyboard) return;

  const STORE = 'skylight-keyboard';
  const TEXT_TYPES = ['text', 'search', 'email', 'url', 'tel', 'password', 'number'];
  const GAP = 12;

  // Each key is a character, or a name from SPECIAL. "name:2" makes it 2 keys wide.
  const LAYOUTS = {
    letters: [
      '1 2 3 4 5 6 7 8 9 0',
      'q w e r t y u i o p',
      'a s d f g h j k l \'',
      'shift:1.5 z x c v b n m backspace:1.5',
      'symbols:1.5 , left space:3.5 right . enter:1.5 hide',
    ],
    symbols: [
      '1 2 3 4 5 6 7 8 9 0',
      '@ # $ % & * - + = /',
      '( ) < > | : ; " \' _',
      '! ? [ ] { } ~ \\ backspace:2',
      'letters:1.5 , left space:3.5 right . enter:1.5 hide',
    ],
    numbers: ['1 2 3', '4 5 6', '7 8 9', '- 0 .', 'backspace enter hide'],
  };
  const SPECIAL = {
    shift: ['⇧', 'Shift'],
    backspace: ['⌫', 'Backspace'],
    symbols: ['#+=', 'Symbols'],
    letters: ['ABC', 'Letters'],
    left: ['◀', 'Move left'],
    right: ['▶', 'Move right'],
    space: ['', 'Space'],
    enter: ['Enter', 'Enter'],
    hide: ['▼', 'Hide keyboard'],
  };

  const CSS = `
    :host {
      position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: none;
      overflow: visible; width: 100vw; max-width: none; left: 0; color: inherit;
      display: none; justify-content: center; pointer-events: none;
    }
    :host(:popover-open) { display: flex; }
    .board {
      --h: clamp(46px, 4.2vh, 78px);
      pointer-events: auto; box-sizing: border-box; width: min(100vw, 1180px);
      padding: 12px; display: grid; gap: 8px; border-radius: 22px;
      background: var(--skylight-keyboard-background, #dfe3ea);
      box-shadow: 0 0 32px rgba(0, 0, 0, .35);
      font-family: var(--primary-font-family, sans-serif);
      user-select: none; -webkit-user-select: none; touch-action: none;
    }
    .board.numbers { width: min(100vw, 420px); }
    .row { display: flex; gap: 8px; }
    button {
      flex: 1 1 0; min-width: 0; height: var(--h); padding: 0; border: 0; border-radius: 12px;
      font: 500 calc(var(--h) * .42) / 1 var(--primary-font-family, sans-serif);
      background: var(--skylight-keyboard-key, #fff);
      color: var(--skylight-keyboard-text, #2a2f38);
      box-shadow: 0 2px 0 rgba(0, 0, 0, .18); touch-action: none; cursor: pointer;
    }
    button.alt { background: var(--skylight-keyboard-key-alt, #c3cad6); font-size: calc(var(--h) * .34); }
    button.accent, button.held {
      background: var(--skylight-keyboard-accent, #3d5a80); color: #fff;
    }
    button.down { filter: brightness(.85); transform: translateY(2px); box-shadow: none; }
  `;

  /* ---------- settings ---------- */

  const readMode = () => {
    try { return localStorage.getItem(STORE) || 'auto'; } catch (e) { return 'auto'; }
  };
  const setMode = (value) => {
    mode = ['on', 'off'].includes(value) ? value : 'auto';
    try { localStorage.setItem(STORE, mode); } catch (e) { /* private window */ }
    if (mode === 'off') close();
  };
  let mode = readMode();

  // Android, iOS and ChromeOS bring their own keyboard. (iPads say "Macintosh".)
  const ownKeyboard = !/Windows NT|X11; Linux/.test(navigator.userAgent);
  const wanted = (pointerType) =>
    mode === 'on' || (mode === 'auto' && !ownKeyboard && pointerType !== 'mouse');

  /* ---------- finding the field ---------- */

  const isField = (el) => {
    if (!el || el.disabled || el.readOnly) return false;
    if (el.localName === 'input') return TEXT_TYPES.includes(el.type);
    return el.localName === 'textarea' || el.isContentEditable === true;
  };
  const focusedElement = () => {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    return el;
  };
  // A modal dialog makes everything outside it untouchable, and an open popover
  // closes when something outside it is tapped, so the keyboard lives inside them.
  const homeFor = (el) => {
    for (let n = el; n; n = n.assignedSlot || n.parentNode || n.host) {
      if (n.nodeType === 1 && n !== host && n.matches('dialog[open], :popover-open')) return n;
    }
    return document.body;
  };

  // With inputmode="none" Windows doesn't open its own touch keyboard as well.
  const originalMode = new WeakMap();
  const silenceSystemKeyboard = (el) => {
    if (!originalMode.has(el)) originalMode.set(el, el.getAttribute('inputmode') || '');
    if (el.getAttribute('inputmode') !== 'none') el.setAttribute('inputmode', 'none');
  };

  /* ---------- the keyboard ---------- */

  const host = document.createElement('skylight-keyboard');
  host.setAttribute('popover', 'manual');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style><div class="board" role="group" aria-label="On-screen keyboard"></div>`;
  const board = root.querySelector('.board');

  let field = null;
  let layout = 'letters';
  let shift = 'off'; // off, once or lock
  let shiftAt = 0;
  let watcher = 0;

  const render = () => {
    board.className = `board ${layout}`;
    board.replaceChildren(...LAYOUTS[layout].map((line) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.append(...line.split(' ').map((spec) => {
        const [, key, width] = /^(.[^:]*)(?::([\d.]+))?$/.exec(spec);
        const button = document.createElement('button');
        const special = SPECIAL[key];
        button.type = 'button';
        button.tabIndex = -1;
        button.dataset.key = key;
        if (width) button.style.flexGrow = width;
        if (special) {
          button.setAttribute('aria-label', special[1]);
          button.classList.toggle('alt', key !== 'space');
          button.classList.toggle('accent', key === 'enter');
        }
        button.textContent = special ? special[0] : key;
        return button;
      }));
      return row;
    }));
    renderShift();
  };
  const renderShift = () => {
    for (const button of board.querySelectorAll('button')) {
      const key = button.dataset.key;
      if (/^[a-z]$/.test(key)) button.textContent = shift === 'off' ? key : key.toUpperCase();
      if (key === 'shift') {
        button.classList.toggle('held', shift !== 'off');
        button.textContent = shift === 'lock' ? '⇪' : '⇧';
      }
    }
  };
  const setShift = (value) => {
    if (shift === value) return;
    shift = value;
    renderShift();
  };

  // Capital at the start of a text or a sentence, like a phone does.
  const autoShift = () => {
    if (!field || shift === 'lock') return;
    const plain = field.localName === 'textarea' || ['text', 'search'].includes(field.type);
    if (!plain) return setShift('off');
    const before = field.value.slice(0, field.selectionStart ?? field.value.length);
    setShift(/(^|[.!?]\s+|\n)$/.test(before) ? 'once' : 'off');
  };

  // Bottom of the screen, or just above the field if it would be covered there.
  const place = () => {
    const height = board.offsetHeight;
    const rect = field.getBoundingClientRect();
    const bottom = window.innerHeight - height;
    const above = rect.top - height - GAP;
    const covered = rect.bottom + GAP > bottom;
    host.style.top = `${Math.max(0, covered && above >= 0 ? above : covered && rect.top > height ? 0 : bottom)}px`;
  };
  const coversField = () => {
    const a = board.getBoundingClientRect();
    const b = field.getBoundingClientRect();
    return b.top < a.bottom && b.bottom > a.top;
  };

  const open = (el) => {
    if (field === el && host.matches(':popover-open')) return;
    if (field) field.removeEventListener('focusout', onFocusOut);
    field = el;
    silenceSystemKeyboard(el);
    el.addEventListener('focusout', onFocusOut);

    const numeric = el.type === 'number' || el.type === 'tel'
      || ['numeric', 'decimal', 'tel'].includes(originalMode.get(el));
    layout = numeric ? 'numbers' : 'letters';
    shift = 'off';
    render();
    autoShift();
    if (el.type === 'number') el.select(); // typing replaces the old number

    const home = homeFor(el);
    if (host.parentNode !== home) home.append(host); // moving it also closes it
    if (!host.matches(':popover-open')) host.showPopover();
    place();
    clearInterval(watcher);
    watcher = setInterval(follow, 200);
  };

  const close = () => {
    clearInterval(watcher);
    stopRepeat();
    if (field) field.removeEventListener('focusout', onFocusOut);
    field = null;
    if (host.isConnected && host.matches(':popover-open')) host.hidePopover();
    host.remove();
  };

  // Keeps up with fields that move, disappear or hand focus to another field.
  const follow = () => {
    if (!field) return;
    const active = focusedElement();
    if (active !== field) return isField(active) ? open(active) : close();
    if (!field.isConnected || !isField(field)) return close();
    if (!host.isConnected || !host.matches(':popover-open')) {
      const el = field;
      close();
      return open(el);
    }
    if (coversField()) place();
  };
  const onFocusOut = () => setTimeout(follow, 30);

  /* ---------- typing ---------- */

  const edit = (command, text) => {
    if (focusedElement() !== field) field.focus();
    // execCommand types like a real key: undo, maxlength and events all work.
    document.execCommand(command, false, text);
  };

  const moveCaret = (step) => {
    if (field.isContentEditable) {
      const selection = field.getRootNode().getSelection?.() || window.getSelection();
      return selection.modify('move', step < 0 ? 'backward' : 'forward', 'character');
    }
    if (field.selectionStart === null) return undefined; // number and email fields
    const collapsed = field.selectionStart === field.selectionEnd;
    const from = step < 0 ? field.selectionStart : field.selectionEnd;
    const to = Math.min(field.value.length, Math.max(0, collapsed ? from + step : from));
    return field.setSelectionRange(to, to);
  };

  const pressEnter = () => {
    const el = field;
    const before = el.value;
    const init = {
      key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, composed: true, cancelable: true,
    };
    const proceed = el.dispatchEvent(new KeyboardEvent('keydown', init));
    el.dispatchEvent(new KeyboardEvent('keyup', init));
    if (el.localName === 'textarea' || el.isContentEditable) {
      if (proceed) edit('insertText', '\n');
      autoShift();
      return;
    }
    // A to-do list empties its field after adding: stay open for the next item.
    // Any other field is finished, and leaving it makes Home Assistant save it.
    setTimeout(() => {
      if (field !== el) return;
      if (before && !el.value) press('letters');
      else el.blur();
    }, 120);
  };

  const press = (key) => {
    if (!field) return;
    switch (key) {
      case 'hide': field.blur(); close(); return;
      case 'shift': {
        const twice = Date.now() - shiftAt < 400;
        shiftAt = Date.now();
        setShift(twice ? 'lock' : shift === 'off' ? 'once' : 'off');
        return;
      }
      case 'symbols':
      case 'letters':
        layout = key;
        render();
        if (key === 'letters') autoShift();
        return;
      case 'left': moveCaret(-1); break;
      case 'right': moveCaret(1); break;
      case 'backspace': edit('delete'); break;
      case 'enter': pressEnter(); return;
      case 'space': edit('insertText', ' '); break;
      default:
        edit('insertText', shift !== 'off' && /^[a-z]$/.test(key) ? key.toUpperCase() : key);
    }
    autoShift();
  };

  /* ---------- key presses ---------- */

  let repeatTimer = 0;
  const stopRepeat = () => clearTimeout(repeatTimer);
  const repeat = (key, delay) => {
    repeatTimer = setTimeout(() => { press(key); repeat(key, 70); }, delay);
  };

  // These close the keyboard, so they wait for the finger to lift. Otherwise the
  // rest of the tap would land on whatever is behind the keyboard.
  const ON_RELEASE = ['enter', 'hide'];
  board.addEventListener('click', (event) => {
    const key = event.target.closest('button')?.dataset.key;
    if (ON_RELEASE.includes(key)) press(key);
  });

  board.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    const button = event.target.closest('button');
    if (!button) return;
    stopRepeat();
    const { key } = button.dataset;
    button.classList.add('down');
    const release = () => {
      button.classList.remove('down');
      stopRepeat();
    };
    button.setPointerCapture?.(event.pointerId);
    button.addEventListener('lostpointercapture', release, { once: true });
    if (ON_RELEASE.includes(key)) return;
    press(key);
    if (['backspace', 'left', 'right'].includes(key)) repeat(key, 450);
  });

  // Keep the focus in the field, and keep pop-ups from seeing a tap "outside" them.
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick',
    'touchstart', 'touchend', 'contextmenu']) {
    host.addEventListener(type, (event) => {
      event.stopPropagation();
      if (event.cancelable && (type === 'mousedown' || type === 'contextmenu')) event.preventDefault();
    });
  }

  /* ---------- opening it ---------- */

  window.addEventListener('pointerdown', (event) => {
    if (!wanted(event.pointerType)) return;
    const el = event.composedPath()[0];
    if (el !== host && isField(el)) silenceSystemKeyboard(el);
  }, true);

  window.addEventListener('click', (event) => {
    if (event.composedPath().includes(host) || !event.isTrusted || !wanted(event.pointerType)) return;
    // Later checks catch dialogs that put the cursor in a field once they are open.
    for (const delay of [0, 150, 500, 900]) {
      setTimeout(() => {
        const el = focusedElement();
        if (isField(el)) open(el);
      }, delay);
    }
  }, true);

  const requested = new URLSearchParams(window.location.search).get('keyboard');
  if (requested) setMode(requested);

  window.skylightKeyboard = { setMode, close, get mode() { return mode; } };
})();

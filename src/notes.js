'use strict';
const Notes = (() => {
  const KEY = 'trail-notes', MOST = 8, LONG = 20000, PAPER = [['#fbe391', '#3b2d1a', '#a9582a', 'Yellow'], ['#f9c4b6', '#4a251c', '#ab4632', 'Coral'], ['#c2deeb', '#1d394a', '#2f6e92', 'Blue'], ['#d2e3ab', '#2c3a1a', '#55782c', 'Green'], ['#f8f1e2', '#3b2d1a', '#a9582a', 'Cream']], PEN = '#ffb03a', $ = id => document.getElementById(id);
  const TAGS = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', H1: 'h3', H2: 'h3', H3: 'h3', H4: 'h3', P: 'div', DIV: 'div', BR: 'br', UL: 'ul', OL: 'ol', LI: 'li' }, SKIP = /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|IFRAME|OBJECT|SVG|MATH|TITLE|HEAD)$/i, NAMES = /^(To do|Thoughts)/;
  const S = { on: false, top: '', fresh: 0, list: [] }; let ink = null, box, tabs, tools, peek = '', count = -1, timer = 0, sure = 0, hook = {}, hues, turning = 0, place = { note: ['#bfdff0', '#d9ecf5', '#a9cfe6', '#1c3a4c', '#2f6e92'], name: '' };
  const body = html => new DOMParser().parseFromString(String(html ?? '').slice(0, LONG * 4), 'text/html').body, el = tag => document.createElement(tag);
  function clean(html) {
    const out = el('div'); let room = LONG;
    const walk = (from, to, deep) => {
      for (const n of from.childNodes) {
        if (n.nodeType === 3) { const t = n.nodeValue.replace(/\u200b/g, '').slice(0, room); room -= t.length; if (t) to.append(t); continue; } if (n.nodeType !== 1 || SKIP.test(n.tagName)) continue;
        let into = to; const put = tag => { const e = el(tag); into.append(e); return into = e; }, k = TAGS[n.tagName], st = n.style || {}; if (k) { const e = put(k); if (k === 'ul' && n.classList.contains('todo')) e.className = 'todo'; if (k === 'li' && n.classList.contains('done')) e.className = 'done'; if (k === 'br') continue; }
        if (st.fontWeight === 'bold' || +st.fontWeight >= 600) put('b'); if (st.fontStyle === 'italic') put('i'); const line = `${st.textDecoration || ''} ${st.textDecorationLine || ''}`; if (/underline/.test(line)) put('u'); if (/line-through/.test(line)) put('s'); if (n.tagName === 'MARK' || st.backgroundColor && !/transparent|, 0\)|initial|inherit/.test(st.backgroundColor)) put('span').style.backgroundColor = PEN; if (deep < 14) walk(n, into, deep + 1);
      }
    };
    walk(body(html), out, 0); return out.innerHTML;
  }
  const title = html => { const b = body(html), e = [...b.querySelectorAll('h3,li,div')].find(e => e.textContent.trim()) || b; return (e.textContent || '').trim().slice(0, 40) || 'New note'; }, blank = html => !body(html).textContent.replace(NAMES, '').trim();
  const make = (html, c, k = '') => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), c, k, t: Date.now(), html }), tidy = n => n && typeof n.html === 'string' ? { id: String(n.id || '').replace(/\W/g, '').slice(0, 24) || make('', 0).id, c: Math.min(PAPER.length - 1, Math.max(-1, n.c | 0)), k: n.k === 'thoughts' ? 'thoughts' : '', t: Number.isFinite(n.t) ? n.t : 0, html: clean(n.html) } : null;
  const todo = () => make('<h3>To do</h3><ul class="todo"><li><br></li></ul>', -1), mind = () => make('<h3>Thoughts</h3>', -1, 'thoughts'), notes = (list, old) => { const all = Array.isArray(list) ? list.slice(0, 24) : []; return all.map((n, i) => { const q = tidy(n); if (q && old && q.c === (q.k ? 2 : i ? ((all[i - 1]?.c | 0) + 1) % PAPER.length : 0)) q.c = -1; return q; }).filter(Boolean); }, top = () => S.list.find(n => n.id === S.top) || S.list[0] || null;
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; S.on = v.on === true; S.fresh = v.fresh > 0 ? Math.min(99, v.fresh | 0) : 0; S.list = notes(v.list, !v.hues); S.top = String(v.top || ''); } catch (e) { } }
  function store() { clearTimeout(timer); timer = 0; const n = top(); if (n && ink && ink.dataset.id === n.id) { const h = clean(ink.innerHTML); if (h !== n.html) { n.html = h; n.t = Date.now(); const s = tabs.querySelector('[aria-selected=true] span'); if (s) s.textContent = title(h); } } try { localStorage.setItem(KEY, JSON.stringify({ ...S, hues: 1 })); } catch (e) { } }
  const later = () => { if (!timer) timer = setTimeout(store, 350); };

  const spot = () => { const s = getSelection(); let n = s.rangeCount ? s.anchorNode : null; if (n && n.nodeType === 3) n = n.parentElement; return n && ink.contains(n) ? n : null; }, up = sel => { const e = spot()?.closest(sel); return e && e !== ink && ink.contains(e) ? e : null; };
  const caret = (e, end = true) => { const r = document.createRange(), s = getSelection(); r.selectNodeContents(e); r.collapse(!end); s.removeAllRanges(); s.addRange(r); }, run = (c, v = null) => { document.execCommand('styleWithCSS', false, c === 'hiliteColor'); document.execCommand(c, false, v); };
  const lit = () => /255,176,58/.test(`${document.queryCommandValue('hiliteColor')} ${document.queryCommandValue('backColor')}`.replace(/\s/g, ''));
  const lean = () => { for (const e of ink.querySelectorAll('[style*="font"]')) { e.style.fontSize = e.style.fontFamily = ''; if (!e.getAttribute('style')) e.removeAttribute('style'); } };
  function group(todo) {
    const s = getSelection(), n = s.anchorNode, o = s.anchorOffset, f = s.focusNode, q = s.focusOffset, lists = new Set([...ink.querySelectorAll('ul>li:not([data-k])')].map(li => li.parentElement));
    for (const u of lists) { let to = null, kind = ''; for (const li of [...u.children]) { const k = li.tagName !== 'LI' ? kind : li.dataset.k || (todo ? 'todo' : 'dots'); if (!to || k !== kind) { to = el('ul'); if (k === 'todo') to.className = 'todo'; u.before(to); kind = k; } to.append(li); } u.remove(); }
    if (lists.size && n && ink.contains(n)) s.setBaseAndExtent(n, o, f, q);
  }
  function list(kind) {
    const u = up('ul'), ticks = !!u && u.classList.contains('todo');
    if (kind === 'ol') run('insertOrderedList'); else if (!u) { for (const li of ink.querySelectorAll('ul>li')) li.dataset.k = li.parentElement.matches('.todo') ? 'todo' : 'dots'; run('insertUnorderedList'); group(kind === 'todo'); } else if (ticks === (kind === 'todo')) run('insertUnorderedList'); else u.classList.toggle('todo', kind === 'todo');
    for (const li of ink.querySelectorAll('li.done')) if (!li.parentElement.matches('ul.todo')) li.classList.remove('done'); for (const li of ink.querySelectorAll('[data-k]')) delete li.dataset.k; lean();
  }
  function glow() {
    const s = getSelection(), e = up('span'); if (!lit()) return run('hiliteColor', PEN); if (!s.isCollapsed || !e) return run('hiliteColor', 'transparent');
    const r = s.getRangeAt(0).cloneRange(), z = document.createTextNode('\u200b'); r.setEndAfter(e.lastChild); const tail = r.extractContents(), rest = e.cloneNode(false); e.after(z); if (tail.textContent) { rest.append(tail); z.after(rest); } if (!e.textContent) e.remove(); r.setStart(z, 1); r.collapse(true); s.removeAllRanges(); s.addRange(r);
  }
  const TOOLS = [
    ['bold', 'Bold', 'Ctrl+B', '<b>B</b>', () => run('bold')], ['italic', 'Italic', 'Ctrl+I', '<i>I</i>', () => run('italic')], ['underline', 'Underline', 'Ctrl+U', '<u>U</u>', () => run('underline')], ['strike', 'Strike through', '', '<s>S</s>', () => run('strikeThrough')],
    ['large', 'Large text', '', '<svg class="i" viewBox="0 0 24 24"><path d="M3.500 18.500 8.500 5.500l5 13M5.300 14h6.400M18 18.500V8.500M15 11.500l3-3 3 3"/></svg>', () => run('formatBlock', up('h3') ? '<div>' : '<h3>')], ['mark', 'Highlighter', '', '<svg class="i" viewBox="0 0 24 24"><path d="M8.500 14.800 16.800 4.800l3.400 2.900-8.200 9.800-4.200.8zM4 21.300h12"/></svg>', glow],
    ['ul', 'Bullet points', 'type - and a space', '<svg class="i" viewBox="0 0 24 24"><path d="M10 6.500h10M10 12h10M10 17.500h10"/><circle class="f" cx="5" cy="6.500" r="1.500"/><circle class="f" cx="5" cy="12" r="1.500"/><circle class="f" cx="5" cy="17.500" r="1.500"/></svg>', () => list('ul')], ['ol', 'Numbered list', 'type 1. and a space', '<svg class="i" viewBox="0 0 24 24"><path d="M11 6.500h9M11 12h9M11 17.500h9M3.800 5.200l1.900-1.200v6M3.600 14.500c.7-1.500 3.200-1.100 2.900.5-.2 1.200-2 2-2.900 3.500h3.200"/></svg>', () => list('ol')], ['todo', 'Tick boxes', 'type [] and a space', '<svg class="i" viewBox="0 0 24 24"><rect x="3.500" y="3.800" width="7" height="7" rx="1.600"/><path d="m5.300 7.200 1.600 1.700 3.900-4.700M14.500 7.500H21M14.500 16.700H21"/><rect x="3.500" y="13.200" width="7" height="7" rx="1.600"/></svg>', () => list('todo')],
    ['tint', 'Paper colour', '', '<svg class="i" viewBox="0 0 24 24"><path d="M12 4c-4.700 0-8.200 3.400-8.200 8s3.500 8 8 8c1.700 0 2-1.200 1.400-2.300-.7-1.300 0-2.500 1.500-2.500h2.100c2 0 3.400-1.400 3.400-3.600C20.200 7.200 16.700 4 12 4z"/><circle class="f" cx="8" cy="11" r="1"/><circle class="f" cx="11.500" cy="8" r="1"/><circle class="f" cx="15.700" cy="9.600" r="1"/></svg>', () => pick(hues.hidden)],
    ['bin', 'Throw this note away', '', '<svg class="i" viewBox="0 0 24 24"><path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.200 10.500v5.500M13.800 10.500v5.500"/></svg>', bin],
  ];
  function bin() {
    const n = top(), b = $('t-bin'); if (!n) return; store(); if (!blank(n.html) && !sure) { b.classList.add('sure'); b.title = 'Click again to throw it away'; b.setAttribute('aria-label', b.title); sure = setTimeout(spare, 3500); return; }
    spare(); const i = S.list.indexOf(n); S.list.splice(i, 1); S.top = (S.list[i] || S.list[i - 1] || {}).id || ''; if (n.k) S.fresh = 0; if (!S.list.length) S.list.push(make('', -1)); draw(); store();
  }
  function spare() { clearTimeout(sure); sure = 0; const b = $('t-bin'); b.classList.remove('sure'); b.title = 'Throw this note away'; b.setAttribute('aria-label', b.title); }
  function marks() { const here = !!spot(), on = { bold: () => document.queryCommandState('bold'), italic: () => document.queryCommandState('italic'), underline: () => document.queryCommandState('underline'), strike: () => !!up('s,strike') || document.queryCommandState('strikeThrough') && !up('li.done'), large: () => !!up('h3'), mark: lit, ul: () => !!up('ul') && !up('ul').matches('.todo'), ol: () => !!up('ol'), todo: () => !!up('ul') && up('ul').matches('.todo') }; for (const k in on) { let v = false; try { v = here && on[k](); } catch (e) { } $('t-' + k).setAttribute('aria-pressed', v); } }
  function open(id) { if (id === S.top) return; store(); S.top = id; draw(); store(); }
  function fresh() { store(); const n = make('', -1); S.list.push(n); S.top = n.id; draw(); store(); ink.focus({ preventScroll: true }); }
  const look = n => { if (n.c >= 0) return PAPER[n.c]; const p = place.note; return [p[S.list.filter(q => q.c < 0).indexOf(n) % 3], p[3], p[4]]; }, dye = (e, [paper, dark, pen]) => { e.style.setProperty('--paper', paper); e.style.setProperty('--ink', dark); e.style.setProperty('--pen', pen); };
  function tone() { const n = top(); if (!n) return; dye(box, look(n)); box.style.setProperty('--back', look(S.list[(S.list.indexOf(n) + 1) % S.list.length])[0]); S.list.forEach((q, i) => { if (tabs.children[i]) dye(tabs.children[i], look(q)); }); [...hues.children].forEach((b, i) => b.setAttribute('aria-pressed', n.c === i - 1)); hues.children[0].style.setProperty('--hue', `conic-gradient(from 210deg,${place.note[0]} 0 33.3%,${place.note[1]} 0 66.6%,${place.note[2]} 0)`); }
  function pick(open) { hues.hidden = !open; $('t-tint').setAttribute('aria-expanded', open); }
  function paint(c) { const n = top(); if (!n) return; store(); n.c = c; n.t = Date.now(); tone(); store(); pick(false); }
  function draw(same) {
    const n = top(); if (!n) return; S.top = n.id; pick(false); if (!same) { ink.innerHTML = n.html; ink.scrollTop = 0; ink.dataset.id = n.id; ink.dataset.hint = n.k ? 'Key N catches a thought here while you walk.' : 'Write something down.'; ink.setAttribute('aria-label', title(n.html)); spare(); } tabs.textContent = '';
    for (const q of S.list) { const b = el('button'), s = el('span'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', q === n); s.textContent = title(q.html); b.title = s.textContent; b.append(s); b.onclick = () => open(q.id); tabs.append(b); }
    if (S.list.length < MOST) { const b = el('button'); b.type = 'button'; b.className = 'more'; b.textContent = '+'; b.title = 'New note'; b.setAttribute('aria-label', 'New note'); b.onclick = fresh; tabs.append(b); } tone(); marks();
  }
  function show() { const on = S.on || !!peek; if (on && !S.list.length) { S.list.push(todo(), mind()); S.top = S.list[0].id; } const n = top(); if (on && n && ink.dataset.id !== n.id) draw(); document.body.classList.toggle('notes', on); $('pin').setAttribute('aria-pressed', S.on); hook.change?.(); }
  function toggle(on = !S.on) { if (api.typing) ink.blur(); store(); peek = ''; S.on = on; if (on) S.fresh = 0; show(); store(); }
  const filled = () => [...ink.querySelectorAll('ul:not(.todo)>li')].filter(li => li.textContent.trim()).length;
  function prune() { for (const li of ink.querySelectorAll('ul:not(.todo)>li')) if (!li.textContent.trim()) li.remove(); for (const u of ink.querySelectorAll('ul,ol')) if (!u.children.length) u.remove(); }
  function jot() {
    if (!S.on) peek = 'jot'; let n = S.list.find(q => q.k); if (!n) { if (!S.list.length) S.list.push(todo()); n = mind(); S.list.push(n); } store(); S.top = n.id; show(); draw(); prune(); count = filled(); let u = ink.lastElementChild; if (!u || !u.matches('ul:not(.todo)')) { u = el('ul'); ink.append(u); } const li = el('li'); li.append(el('br')); u.append(li); ink.focus({ preventScroll: true }); caret(li, false); ink.scrollTop = 1e6; marks();
  }
  function done() { const more = count < 0 ? 0 : filled() - count, quick = peek === 'jot'; count = -1; if (more > 0) { S.fresh += more; hook.jotted?.(more, quick); } if (more >= 0) prune(); store(); if (api.typing) ink.blur(); if (quick) { peek = ''; setTimeout(show, more > 0 ? 700 : 0); } }
  function tick(li) { li.classList.toggle('done'); store(); }
  function keys(e) {
    e.stopPropagation(); if (e.isComposing) return; const cmd = e.ctrlKey || e.metaKey, stop = () => { e.preventDefault(); return true; };
    if (e.key === 'Escape') { stop(); done(); if (api.typing) ink.blur(); return; } if (e.key === 'Enter' && peek === 'jot' && !e.shiftKey) { stop(); return done(); } if (e.key === 'Enter' && cmd) { const li = up('ul.todo>li'); if (li) { stop(); tick(li); } return; }
    if (e.key === 'Tab' && up('li')) { stop(); const ticks = up('ul')?.matches('.todo'); run(e.shiftKey ? 'outdent' : 'indent'); if (ticks) up('ul')?.classList.add('todo'); return later(); }
    if (e.key === ' ' && !cmd && !up('li') && spot()) { const s = getSelection(); if (!s.isCollapsed || s.anchorNode.nodeType !== 3 || s.anchorNode.previousSibling?.nodeType === 3) return; const t = s.anchorNode.nodeValue.slice(0, s.anchorOffset), b = up('div,h3') || ink, r = document.createRange(); r.setStart(b, 0); r.setEnd(s.anchorNode, 0); if (r.toString().trim() && b !== ink) return; const k = /^[-*\u2022]$/.test(t) ? 'ul' : /^1[.)]$/.test(t) ? 'ol' : /^\[[ \u00a0]?\]$/.test(t) ? 'todo' : ''; if (!k) return; stop(); r.setStart(s.anchorNode, 0); r.setEnd(s.anchorNode, t.length); s.removeAllRanges(); s.addRange(r); run('delete'); list(k); later(); marks(); }
  }
  load();
  const api = {
    S, clean, tidy, jot, toggle, PAPER, get open() { return S.on || !!peek; }, get typing() { return !!ink && document.activeElement === ink; }, store: () => ink && store(),
    rest(on) { if (on) { const k = S.fresh, n = S.list.find(q => q.k); if (!k || !n || api.typing) return 0; S.fresh = 0; store(); S.top = n.id; if (!S.on) peek = 'break'; show(); store(); return k; } if (peek === 'break') { if (api.typing) ink.blur(); store(); peek = ''; show(); } return 0; },
    merge(list, hued) { store(); let k = 0; for (const n of notes(list, !hued)) { const i = n ? S.list.findIndex(q => q.id === n.id) : -1; if (!n || i < 0 && (blank(n.html) || S.list.length >= 24)) continue; if (i < 0) S.list.push(n); else if (n.t > S.list[i].t) S.list[i] = n; else continue; k++; } const mine = S.list.filter(n => n.k); if (mine.length > 1) S.list = S.list.filter(n => !n.k || !blank(n.html) || n === mine[0] && mine.every(q => blank(q.html))); if (!top()) S.top = ''; ink.dataset.id = ''; show(); store(); return k; },
    place(region) { if (region === place) return; place = region; if (!box || !top()) return; clearTimeout(turning); box.classList.add('turn'); turning = setTimeout(() => box.classList.remove('turn'), 1500); tone(); },
    init(h) {
      hook = h; box = $('notes'); ink = $('ink'); tabs = $('ntabs'); tools = $('tools'); try { document.execCommand('defaultParagraphSeparator', false, 'div'); } catch (e) { }
      for (const [k, name, keys, icon, go] of TOOLS) { const b = el('button'), act = k === 'tint' || k === 'bin'; b.id = 't-' + k; b.type = 'button'; b.innerHTML = icon; b.setAttribute('aria-label', name); b.title = keys ? `${name} (${keys})` : name; if (!act) b.setAttribute('aria-pressed', false); b.onpointerdown = b.onmousedown = e => e.preventDefault(); b.onclick = () => { if (!act && !spot()) { ink.focus({ preventScroll: true }); caret(ink); } go(); if (!act) { lean(); later(); marks(); } }; tools.append(b); }
      hues = el('div'); hues.id = 'hues'; hues.hidden = true; hues.setAttribute('role', 'group'); hues.setAttribute('aria-label', 'Paper colour'); $('t-tint').setAttribute('aria-expanded', false); $('t-tint').setAttribute('aria-controls', 'hues'); [['', '', '', 'Suits the place'], ...PAPER].forEach((p, i) => { const b = el('button'); b.type = 'button'; b.title = p[3]; b.setAttribute('aria-label', p[3]); if (i) b.style.setProperty('--hue', p[0]); else b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M4.500 17.500 10 8.500l3.500 5.500 1.800-2.500 4.200 6z"/></svg>'; b.onpointerdown = b.onmousedown = e => e.preventDefault(); b.onclick = () => paint(i - 1); hues.append(b); }); tools.append(hues); addEventListener('pointerdown', e => { if (!hues.hidden && !e.target.closest('#hues,#t-tint')) pick(false); }, true); tools.addEventListener('keydown', e => { if (e.key === 'Escape' && !hues.hidden) { e.stopPropagation(); pick(false); $('t-tint').focus(); } });
      let wide = false; ink.addEventListener('beforeinput', e => { const s = getSelection(); wide = /^delete/.test(e.inputType) && !s.isCollapsed; });
      ink.oninput = e => { if (wide && !ink.textContent.trim()) { ink.textContent = ''; caret(ink); } wide = false; if (e.inputType === 'insertParagraph') { const li = up('li.done'); if (li && !li.textContent.trim()) li.classList.remove('done'); } if (!ink.textContent.trim() && !ink.querySelector('li')) { ink.textContent = ''; } lean(); later(); marks(); };
      ink.onkeydown = keys; ink.addEventListener('keyup', e => e.stopPropagation()); ink.onpaste = e => { e.preventDefault(); const t = e.clipboardData?.getData('text/plain') || ''; if (t) document.execCommand('insertText', false, t.slice(0, LONG)); }; ink.ondrop = e => e.preventDefault(); ink.onblur = () => count >= 0 ? done() : store();
      ink.onclick = e => { const li = e.target.closest('ul.todo>li'); if (li && ink.contains(li) && e.clientX < li.getBoundingClientRect().left + 28) tick(li); }; document.addEventListener('selectionchange', () => { if (api.typing) marks(); }); addEventListener('storage', e => { if (e.key === KEY && !api.typing) { load(); ink.dataset.id = ''; show(); } }); $('pin').onclick = () => toggle(); show();
    },
  };
  return api;
})();

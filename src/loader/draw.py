import json, math, random, re, pathlib
here = pathlib.Path(__file__).parent
walk = json.loads((here / 'walk.json').read_text())
U = 130


def f(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.') if '.' in f'{v:.2f}' else f'{v:.2f}'


def wave(x, w, parts):
    return sum(a * math.sin(2 * math.pi * (k * x / w) + p) for a, k, p in parts)


def fir(x, y, h, r):
    s, d, n = h * .23, '', r.choice([4, 5])
    left, right = [], []
    for i in range(n):
        t, b = 1 - i * .8 / n, 1 - (i + 1) * .86 / n
        wide = s * ((i + 1) / n) ** .85 * (1 + .1 * (r.random() - .5))
        left.append((x - wide, y - h * b)); right.append((x + wide, y - h * b))
        if i < n - 1:
            left.append((x - wide * .42, y - h * (b + .035))); right.append((x + wide * .42, y - h * (b + .035)))
    pts = [(x, y - h)] + right + [(x + h * .02, y - h * .13), (x + h * .02, y + .1), (x - h * .02, y + .1), (x - h * .02, y - h * .13)] + left[::-1]
    px, py = pts[0]
    d = f'M{f(px)} {f(py)}'
    for a, b in pts[1:]:
        d += f'l{f(a - px)} {f(b - py)}'; px, py = round(px + float(f(a - px)), 2), round(py + float(f(b - py)), 2)
    return d + 'z'


def ridge(w, h, base, parts, n, bottom):
    d = f'M0 {bottom}L0 {f(base - wave(0, w, parts))}'
    for i in range(1, n + 1):
        x = w * i / n
        d += f'L{f(x)} {f(base - wave(x, w, parts))}'
    return d + f'h.06V{bottom}z'


def peaks(w, base, bottom, seed, n, lo, hi, cap=0):
    r = random.Random(seed); xs = [(i + .5 + .5 * (r.random() - .5)) * w / n for i in range(n)]; hs = [lo + (hi - lo) * r.random() for _ in xs]
    def flank(x, y, u, v, k, jag):
        q = [(x, y)]
        for i in range(1, k):
            t = i / k; q.append((x + (u - x) * t + jag * (r.random() - .5), y + (v - y) * t ** 1.12 + jag * .8 * (r.random() - .5)))
        return q + [(u, v)]

    order = sorted(range(n), key=lambda i: hs[i]); out = ''
    for i in order:
        x, t = xs[i], hs[i]; a, b = x - t * (.86 + .3 * r.random()), x + t * (.92 + .3 * r.random()); L = flank(x, base - t, a, base, 5, t * .07); R = flank(x, base - t, b, base, 5, t * .07)
        mid = [(x, base - t)]
        for k in range(1, 6):
            mid.append((x + t * (.05 * k + .11 * (r.random() - .35) * (1 if k % 2 else -1.2)), base - t + t * k / 5))
        for off in (0, w, -w):
            if x + off + t * 1.3 < 0 or x + off - t * 1.3 > w: continue
            put = lambda pts: 'M' + 'L'.join(f'{f(min(w + .06, max(0, px + off)))} {f(py)}' for px, py in pts) + 'z'
            out += f'<path d="{put(L[::-1] + R[1:])}"/><path style="fill:var(--lit)" d="{put(mid + R[::-1][:-1])}"/>'
            if cap and t > cap:
                z = t * (.19 + .06 * r.random()); at = lambda q, yy: next((q[k][0] + (q[k + 1][0] - q[k][0]) * (yy - q[k][1]) / max(.001, q[k + 1][1] - q[k][1]) for k in range(len(q) - 1) if q[k][1] <= yy <= q[k + 1][1]), x)
                y1 = base - t + z; xl, xr = at(L, y1), at(R, y1 * 1); m = 8
                saw = [(xr + (xl - xr) * k / m, y1 + (t * .05 if k % 2 else -t * .022) * (.7 + .6 * r.random())) for k in range(1, m)]
                xm = at(mid, y1); near = [q for q in saw if q[0] > xm + t * .02]
                out += f'<path style="fill:var(--cop)" d="{put([(x, base - t), (xr, y1)] + saw + [(xl, y1)])}"/><path style="fill:var(--cap)" d="{put([(x, base - t), (xr, y1)] + near + [(xm, y1 - t * .02)] + [q for q in mid[::-1] if q[1] < y1 - t * .03 and q[1] > base - t])}"/>'
    return out + f'<path d="M0 {base - .02}H{w + .06}V{bottom}H0z"/>'


def layer(name, w, h, body, n=2):
    return f'<div class="lay {name}"><svg viewBox="0 0 {w * n} {h}" preserveAspectRatio="none"><defs><g id="l-{name}">{body}</g></defs>' + ''.join(f'<use href="#l-{name}" x="{w * i}"/>' for i in range(n)) + '</svg></div>'


def build():
    out = []
    r = random.Random(5)
    out.append(layer('peak', 64, 15, peaks(64, 13, 15, 11, 9, 4.2, 9.2, 6)))
    out.append(layer('high', 56, 11, peaks(56, 9, 11, 29, 13, 1.9, 4.6)))
    parts = [(1.1, 1, .4), (.55, 3, 2.1), (.2, 7, 1)]
    d = ridge(48, 9, 5.4, parts, 48, 9)
    for i in range(46):
        x = (i + r.random() * .9) * 48 / 46
        if math.sin(x * .55) + .7 * math.sin(x * 1.3 + 1) > -.25 and 1 < x < 47:
            d += fir(x, 5.5 - wave(x, 48, parts), 1 + 1.1 * r.random(), r)
    out.append(layer('hill', 48, 9, f'<path d="{d}"/>'))
    parts = [(.35, 1, 1.2), (.16, 3, .3)]
    d = ridge(44, 9, 7.2, parts, 40, 9); x = 1.8
    while x < 42.4:
        d += fir(x, 7.35 - wave(x, 44, parts), 2.6 + 3.9 * r.random() ** 1.4, r)
        x += (.7 + 1.3 * r.random()) if r.random() < .62 else 3.2 + 3.6 * r.random()
    out.append(layer('wood', 44, 9, f'<path d="{d}"/>'))
    d = ridge(28, 4, 2.98, [(.008, 3, .4), (.004, 8, 1.9)], 56, 4); lamps = ''
    for i in range(150):
        x = .3 + 27.4 * r.random(); h = .07 + .16 * r.random() ** 2; lean = .1 * (r.random() - .35)
        d += f'M{f(x - .018)} 3.05l{f(.018 + lean)}-{f(h + .05)} {f(.018 - lean)} {f(h + .05)}z'
    for x in (5.5, 19.5):
        d += f'M{f(x - .035)} 3.1v-1.72h-.12l.04-.36h.23l.04.36h-.12v1.72z'; d += f'M{f(x - .17)} 1.03l.17-.17.17.17z'
        lamps += f'<circle fill="url(#l-glow)" cx="{f(x)}" cy="1.2" r="1.15"/><path fill="#ffe3a6" d="M{f(x - .07)} 1.08h.14l-.02.24h-.1z"/>'
    for x, s in ((2.4, .24), (11.8, .34), (12.25, .2), (24.6, .28)):
        d += f'M{f(x - s)} 3.06c{f(s * .1)}-{f(s * .7)} {f(s * .7)}-{f(s * .95)} {f(s * 1.1)}-{f(s * .8)}s{f(s * .8)} {f(s * .3)} {f(s * .9)} {f(s * .8)}z'
    d += 'M14.6 3.1v-1.5h.09v1.5zM14.42 1.66h.62l.14.12-.14.12h-.62z'
    for k in range(5):
        d += f'M{f(8 + k * .9)} 3.08v-.62h.08v.62z'
    d += 'M7.8 2.56h4v.06h-4zM7.8 2.76h4v.05h-4z'
    glow = '<radialGradient id="l-glow"><stop stop-color="#ffcf7d" stop-opacity=".75"/><stop offset=".3" stop-color="#ffc56b" stop-opacity=".3"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient>'
    out.append(layer('path', 28, 4, glow + f'<path d="{d}"/>' + lamps, 3))
    def strip(name, frames, cols, w, h):
        g = ''.join(f'<path d="{p}" transform="translate({k % cols * w * U:g} {k // cols * h * U:g})"/>' for k, p in enumerate(frames)); rows = len(frames) // cols
        return f'<div class="{name}"><div><div><svg viewBox="0 0 {cols * w * U:g} {rows * h * U:g}">{g}</svg></div></div></div>'
    out.append(strip('him', walk['h'], 8, 2.4, 2.2)); out.append(strip('pal', walk['d'], 6, 2, 1.2))
    dots = random.Random(3); spots = [(3 + 94 * dots.random(), 3 + 94 * dots.random(), .18 + .3 * dots.random(), int(180 * dots.random())) for _ in range(16)]
    fall = lambda turn: '<g style="display:var(--flake)">' + ''.join(f'<circle cx="{f(y if turn else x)}" cy="{f(x if turn else y)}" r="{f(z)}"/>' for x, y, z, a in spots) + '</g><g style="display:var(--leaf)">' + ''.join(f'<path transform="translate({f(y if turn else x)} {f(x if turn else y)}) rotate({a}) scale({f(z * 1.7)})" d="M-1 0Q0-.85 1 0 0 .85-1 0z"/>' for x, y, z, a in spots) + '</g>'
    sky = f'<div class="sun"><i></i></div>'
    snow = ''.join(f'<div class="fall {k}"><svg viewBox="0 0 200 200"><defs><g id="l-{k}">{fall(k == "fast")}</g></defs><use href="#l-{k}"/><use href="#l-{k}" x="100"/><use href="#l-{k}" y="100"/><use href="#l-{k}" x="100" y="100"/></svg></div>' for k in ('slow', 'fast'))
    way = 'M2 17C22 17 30 9 50 10s30 7 52 6 26-11 48-10 28 8 50 7 24-9 38-9'
    line = f'<div class="way"><svg viewBox="0 0 240 22"><path d="{way}"/></svg><div><div><svg viewBox="0 0 240 22"><path d="{way}"/></svg></div></div></div>'
    say = ''.join(f'<span>{t}</span>' for t in ('Lacing the boots', 'Filling the thermos', 'Waking the dog', 'Lighting the lantern'))
    slow = 'This takes longer than usual. If nothing happens, reload the page or open it in a current Chrome, Edge, Safari or Firefox.'
    still = 'This preview shows only the landscape. Open the file in your browser to start the timer.'
    text = f'<div class="word"><b>Trail timer</b>{line}<p aria-hidden="true">{say}</p><small>{slow}</small><noscript><style>#load{{--p:.62!important}}#load p,#load .way,#load small{{display:none}}#load .still{{display:block;opacity:1;margin-top:14px}}</style><small class="still">{still}</small></noscript></div>'
    return '<div id="load" role="status" aria-label="Trail timer is loading"><div class="air" aria-hidden="true">' + sky + ''.join(out[:3]) + '<div class="haze"></div>' + out[3] + '<div class="haze low"></div>' + snow + ''.join(out[4:]) + '</div>' + text + '</div>'


page = here.parent / 'index.html'
lines = page.read_text(encoding='utf-8').split('\n')
spot = [i for i, line in enumerate(lines) if line.startswith('<div id="load"')]
assert len(spot) == 1
lines[spot[0]] = build()
page.write_text('\n'.join(lines), encoding='utf-8')

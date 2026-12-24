import hashlib, json, os, pathlib, re, shutil, sys
source, out, here = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(__file__).parent
out.mkdir(parents=True, exist_ok=True)
html = source.read_text(encoding='utf-8')
blocks = list(re.finditer(r'<script>\n(.*?)\n</script>\n?', html, re.S))
assert len(blocks) > 1 and 'three' in blocks[0][1][:400].lower()
files = []


def store(name, kind, text):
    data = text.encode()
    file = f'{name}.{hashlib.sha256(data).hexdigest()[:12]}.{kind}'
    (out / file).write_bytes(data)
    files.append(file)
    return file


three = store('three', 'js', blocks[0][1] + '\n')
game = store('game', 'js', '\n'.join([b[1] for b in blocks[1:]] + [(here / 'visit.js').read_text(encoding='utf-8')]))
owner, _, repo = os.environ.get('GITHUB_REPOSITORY', 'adiikxx/trail-timer').partition('/')
site = f'https://{owner.lower()}.github.io/{repo}/'
about = 'An immersive Pomodoro focus timer. Name a goal and walk one long journey through nine landscapes.'
card = {'og:type': 'website', 'og:title': 'Trail timer', 'og:description': about, 'og:url': site, 'og:image': site + 'preview.jpg', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': 'A hiker and a dog walking through a valley at sunrise', 'twitter:card': 'summary_large_image'}
tags = f'<meta name="description" content="{about}">\n' + ''.join(f'<meta {"name" if name.startswith("twitter") else "property"}="{name}" content="{text}">\n' for name, text in card.items())
assert html.count('<meta name="viewport"') == 1
html = html.replace('<meta name="viewport"', tags + '<meta name="viewport"')
shutil.copy(here / 'preview.jpg', out / 'preview.jpg')
blocks = list(re.finditer(r'<script>\n(.*?)\n</script>\n?', html, re.S))
page = html[:blocks[0].start()] + f'<script src="{three}"></script>\n<script src="{game}"></script>\n' + html[blocks[-1].end():]
(out / 'index.html').write_text(page, encoding='utf-8')
home = store('page', 'html', page)
version = hashlib.sha256(' '.join(files).encode()).hexdigest()[:12]
worker = (here / 'sw.js').read_text(encoding='utf-8').replace('__PAGE__', home).replace('__FILES__', json.dumps(files)).replace('__VERSION__', version)
(out / 'sw.js').write_text(worker, encoding='utf-8')

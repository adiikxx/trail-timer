import re, pathlib
here = pathlib.Path(__file__).parent
page = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (here / m[1]).read_text() + '\n</script>', (here / 'index.html').read_text())
assert 'script src=' not in page
(here.parent / 'trail-timer.html').write_text(page)

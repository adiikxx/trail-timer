import re, pathlib, shutil
here = pathlib.Path(__file__).parent
source = (here / 'index.html').read_text(encoding='utf-8')
names = re.findall(r'<script src="([^"]+)"></script>', source)
page = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (here / m[1]).read_text(encoding='utf-8') + '\n</script>', source)
assert 'script src=' not in page
(here.parent / 'trail-timer.html').write_text(page, encoding='utf-8')
online = here.parent / 'online'
shutil.rmtree(online, ignore_errors=True)
online.mkdir()
three = '<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js" integrity="sha384-qOkzR5Ke/XkQxuGVJ9hpFEpDlcoLtWwVYhnJf06cLIZa2vaIptSqaubivErzmD5O" crossorigin="anonymous"></script>'
(online / 'index.html').write_text(source.replace('<script src="three.min.js"></script>', three), encoding='utf-8')
for name in names:
    if name != 'three.min.js':
        shutil.copy(here / name, online / name)

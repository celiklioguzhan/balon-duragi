#!/usr/bin/env python3
"""Balon Durağı derlemesi.

src/head.html + src/core.js + src/track.js + src/cats.js + src/ui.js
  -> index.html            okunaklı tek dosya (gizli depoda kalır, geliştirme için)
  -> ../balon-oyunu/        yayın deposu: sıkıştırılmış oyun + sw.js + manifest + simgeler + Android kabuğu

Kullanım: python3 build.py [yayın deposu yolu]
Sıkıştırma için esbuild gerekir (ESBUILD ortam değişkeni ya da PATH).
"""
import os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'balon-oyunu')
ESBUILD = os.environ.get('ESBUILD') or shutil.which('esbuild') or '/opt/npm-tools/node_modules/esbuild/bin/esbuild'
NOTICE = '<!-- © 2026 Oğuzhan Çelikli. Tüm hakları saklıdır. Kopyalanması, değiştirilmesi ve yeniden yayımlanması yasaktır. -->'

def read(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()

head, core, ui = read('src/head.html'), read('src/core.js'), read('src/track.js') + read('src/cats.js') + read('src/ui.js')
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(head + '<script>\n' + core + ui + '</script>\n</body>\n</html>\n')

# JS: tek bir kapalı fonksiyona sarılır, esbuild bütün adları kısaltır
js = subprocess.run([ESBUILD, '--loader=js', '--minify', '--target=es2019', '--legal-comments=none'],
                    input='(()=>{\n' + core + ui + '\n})();', capture_output=True, text=True, check=True).stdout.strip()
m = re.search(r'<style>(.*?)</style>', head, re.S)
css = subprocess.run([ESBUILD, '--loader=css', '--minify'], input=m.group(1), capture_output=True, text=True, check=True).stdout.strip()
html = head[:m.start()] + '<style>' + css + '</style>' + head[m.end():]
html = re.sub(r'<!--.*?-->', '', html, flags=re.S)
html = re.sub(r'>\s+<', '><', html).replace('<!DOCTYPE html>', '<!DOCTYPE html>' + NOTICE, 1)
game = html + '<script>' + js + '</script></body></html>\n'

os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(game)
for f in ['sw.js', 'manifest.webmanifest']:
    shutil.copy(os.path.join(ROOT, f), os.path.join(OUT, f))
for d in ['icons', 'android', '.github']:
    src = os.path.join(ROOT, 'publish', d) if d == '.github' else os.path.join(ROOT, d)
    if os.path.isdir(src):
        shutil.copytree(src, os.path.join(OUT, d), dirs_exist_ok=True)
for f in ['LICENSE', 'README.md', '.gitignore']:
    p = os.path.join(ROOT, 'publish', f)
    if os.path.exists(p): shutil.copy(p, os.path.join(OUT, f))
print('yayın dosyası:', os.path.join(OUT, 'index.html'), len(game), 'bayt')

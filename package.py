from pathlib import Path
import subprocess as sp, sys, zipfile, re, base64
import imageio_ffmpeg
root=Path(__file__).resolve().parent
out=root/'release'/sys.argv[1]
web=root/'web'
dist=out/'dist'
dist.mkdir(parents=True,exist_ok=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
for src in web.iterdir():
 if src.name=='cat.svg' or src.suffix not in ['.js','.css','.html','.webp','.svg']:continue
 assert not src.is_symlink()
 dst=dist/src.name
 if src.suffix=='.webp':
  w={'room':960,'night':960,'items':864,'furniture':776}.get(src.stem)
  if w:sp.run([ff,'-loglevel','error','-y','-i',str(src),'-vf',f'scale={w}:-2','-quality','81',str(dst)],check=True)
  else:dst.write_bytes(src.read_bytes())
  continue
 s=src.read_text()
 if src.name=='app.js':
  s=s[:s.index('function demo()')]+s[s.index('let snapshot='):]
  s=s.replace('sample?demo():empty()','empty()').replace('if(sample&&!book.jars)book.jars=seedJars();','')
 if src.name=='runtime.js':s=(root/'platform/runtime.js').read_text()
 if src.name=='style.css':s+='\n'+(root/'platform/host.css').read_text()
 if src.name=='wishes.js':
  s=s[:s.index('function seedJars()')]+s[s.index('function validJars'):]
  prefix='data:image/webp;base64,'
  images=re.findall(prefix+'([A-Za-z0-9+/=]+)',s)
  assert len(images)==2
  (dist/'poster-cat.webp').write_bytes(base64.b64decode(images[1]))
  s=s.replace(prefix+images[0],'./portraits.webp').replace(prefix+images[1],'./poster-cat.webp')
 assert not re.search(r'localStorage|sessionStorage|navigator.clipboard|data:image/|https?://(?!www.w3.org)|\beval\(|\bdownload=',s),src.name
 dst.write_text(s)
for src in dist.glob('*.js'):sp.run(['node','--check',str(src)],check=True)
with zipfile.ZipFile(out/'jindou.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for f in sorted(dist.iterdir()):
  assert f.is_file() and not f.is_symlink() and f.stat().st_size>0
  z.write(f,f.name)
with zipfile.ZipFile(out/'jindou.zip') as z:
 assert z.testzip()==None and z.namelist().count('index.html')==1
 print(len(z.namelist()),(out/'jindou.zip').stat().st_size)

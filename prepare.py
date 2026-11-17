from pathlib import Path
from html.parser import HTMLParser
import re,json,struct,hashlib,shutil
from pypdf import PdfReader,PdfWriter
from pypdf.generic import NameObject
from PIL import Image
src=Path('ramp-project-page');dst=Path('ramp-anonymous-pages');assert not dst.exists();(dst/'assets').mkdir(parents=True)
s=(src/'index.html').read_text().replace('Local research preview','Anonymous research project').replace('Local preview · Not yet a public release.','Anonymous supplementary material.').replace('from the existing RAMP workspace','from saved RAMP experiments')
s=s.replace('<meta name="description"','<meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer"><meta name="description"',1)
(dst/'index.html').write_text(s);(dst/'app.js').write_text((src/'app.js').read_text());(dst/'style.css').write_text(re.sub(r"@import url\([^\n]+\);",'',(src/'style.css').read_text()))
class Parser(HTMLParser):
 def __init__(self):super().__init__();self.files=set()
 def handle_starttag(self,t,a):
  for k,v in a:
   if k in ('src','href','poster') and v.startswith('assets/'):self.files.add(v)
p=Parser();p.feed(s)
p.files.update(f'assets/sample{n}_comparison.mp4' for n in [105,140,160]);p.files.add('assets/sample160_raw.mp4')
container={b'moov',b'trak',b'mdia',b'minf',b'stbl',b'edts',b'dinf',b'mvex'}
def scrub_mp4(data):
 d=bytearray(data)
 def walk(lo,hi):
  while lo+8<=hi:
   n,typ=struct.unpack_from('>I4s',d,lo);header=8
   if n==1:n=struct.unpack_from('>Q',d,lo+8)[0];header=16
   if n==0:n=hi-lo
   assert n>=header and lo+n<=hi,(lo,n,hi)
   body=lo+header
   if typ in (b'udta',b'meta'):
    d[lo+4:lo+8]=b'free';d[body:lo+n]=bytes(n-header)
   elif typ in (b'mvhd',b'tkhd',b'mdhd'):
    width=8 if d[body]==1 else 4;d[body+4:body+4+width*2]=bytes(width*2)
   elif typ in container:walk(body,lo+n)
   lo+=n
 walk(0,len(d));return d
report=[]
for rel in sorted(p.files):
 a=src/rel;b=dst/rel;assert a.is_file(),rel
 if a.suffix=='.pdf':
  reader=PdfReader(a);writer=PdfWriter();writer.clone_document_from_reader(reader);writer.metadata=None
  writer.root_object.pop(NameObject('/Metadata'),None)
  for page in writer.pages:page.pop(NameObject('/Metadata'),None)
  with b.open('wb') as f:writer.write(f)
  assert not PdfReader(b).metadata
 elif a.suffix in ('.jpg','.png'):
  with Image.open(a) as im:
   clean=Image.new(im.mode,im.size);clean.paste(im);clean.save(b,**({'quality':96} if a.suffix=='.jpg' else {}))
 elif a.suffix=='.mp4':b.write_bytes(scrub_mp4(a.read_bytes()))
 elif a.suffix=='.json':
  data=json.loads(a.read_text());data.pop('source_sha256',None);b.write_text(json.dumps(data,indent=2))
 else:shutil.copyfile(a,b)
 report.append({'file':rel,'bytes':b.stat().st_size,'sha256':hashlib.sha256(b.read_bytes()).hexdigest()})
(dst/'.nojekyll').write_text('')
(dst/'.gitignore').write_text('.DS_Store\n')
(dst/'README.md').write_text('# RAMP\n\nAnonymous supplementary project website.\n\nThe website includes original generated motion examples and a separately labeled visualization-only smoothing preview. Quantitative results correspond to unmodified model outputs.\n\nHost with GitHub Pages: deploy the `main` branch, root directory. The intended URL is https://mamkpd.github.io/RAMP/.\n\nOnly website assets are distributed here. No training data, model checkpoints or body-model files are included.\n')
Path('outputs/ramp_anonymous_release_20261117/manifest.json').write_text(json.dumps(report,indent=2))
print('Prepared',len(report),'assets;',sum(x['bytes'] for x in report),'bytes')

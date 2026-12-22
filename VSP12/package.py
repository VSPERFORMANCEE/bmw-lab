from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json,re,struct
root=Path(__file__).resolve().parent.parent
site=root/'output/VSP12'
archive=root/'output/VSP12-Full.zip'
for key in 'R3 R4 R5 R6 V6 V8 V10 V12 B4 B6 VR6 W12'.split():
    f=site/('3D/'+key+'.glb')
    raw=f.read_bytes()
    assert len(raw)==struct.unpack_from('<I',raw,8)[0] and raw.startswith(b'glTF')
    doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
    assert len(doc['animations'])==1
    assert (f.with_suffix('.blend')).stat().st_size>500000
    assert (f.with_suffix('.webp')).read_bytes()[8:12]==b'WEBP'
    assert 'Motors.html#'+key in (site/'index.html').read_text('utf8')
for page in site.glob('*.html'):
    content=page.read_text('utf8')
    assert not re.search(r'@@[A-Z]+@@',content)
    for link in re.findall(r'(?:href|src)="((?:3D/)?[A-Za-z0-9._-]+\.(?:html|webp))(?:#[A-Za-z0-9]+)?"',content):
        assert (site/link).is_file(),link
with ZipFile(archive,'w',compression=ZIP_DEFLATED,compresslevel=5) as z:
    for folder in [root/'VSP12',site,root/'output/EA888']:
        for f in sorted(folder.rglob('*')):
            if f.is_file() and (folder.name!='EA888' or f.suffix in ('.glb','.blend')):
                z.write(f,f.relative_to(root).as_posix())
    z.writestr('START.txt','Откройте output/VSP12/index.html после распаковки архива. Подробности в VSP12/README.md.\n')
with ZipFile(archive) as z:
    assert z.testzip() is None
    print(len(z.namelist()),'files,',archive.stat().st_size,'bytes, all links and CRCs verified')

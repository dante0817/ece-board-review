"""Offline negative-case QA. Synthetic ZIP files are never installable Android APKs."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys
import tempfile
import zipfile


def digest(data):
    return hashlib.sha256(data).hexdigest()

with tempfile.TemporaryDirectory(prefix='bsece-mob05-test-') as d:
    base=Path(d)
    dist=base/'dist'
    dist.mkdir()
    content={'index.html':b'<html>test</html>','manifest.webmanifest':b'{"name":"test"}',
             'assets/index.js':b'console.log("a")','assets/app.css':b'body{}'}
    assets=[{'path':p,'bytes':len(data),'sha256':digest(data)} for p,data in sorted(content.items())]
    inv={'format':'BSECE-offline-study-assets','schema':1,'buildId':'a'*20,
         'count':len(assets),'totalBytes':sum(len(x) for x in content.values()),'assets':assets}
    invraw=(json.dumps(inv,indent=2)+'\n').encode()
    (dist/'study-assets.json').write_bytes(invraw)
    path=base/'synthetic-not-real.apk'
    def create(override=None,omit=()):
        with zipfile.ZipFile(path,'w') as z:
            entries={'AndroidManifest.xml':b'fake manifest', 'classes.dex':b'fake dex',
                     'resources.arsc':b'fake resources', 'assets/public/study-assets.json':invraw,
                     **{'assets/public/'+p:data for p,data in content.items()}}
            if override: entries.update(override)
            for name,data in entries.items():
                if name not in omit:z.writestr(name,data)
    def should_fail(reason,mandatory_signature=False):
        receipt=base/'receipt.json'
        receipt.write_text('stale')
        cmd=[sys.executable,'scripts/verifyAndroidApk.py','--apk',str(path),
             '--dist',str(dist),'--receipt',str(receipt)]
        if mandatory_signature:cmd.append('--require-signature')
        result=subprocess.run(cmd,capture_output=True,text=True)
        assert result.returncode != 0, f'Unsafe verifier PASS: {reason}, {result.stdout}'
        assert not receipt.exists(),f'Stale release receipt survived a failed verification: {reason}'
    create(omit=('AndroidManifest.xml',))
    should_fail('missing Android manifest')
    create({'assets/public/assets/index.js':b'tampered JS'})
    should_fail('modified bundled code')
    create({'assets/public/study-assets.json':b'{"bad":true}'})
    should_fail('modified inventory')
    create()
    should_fail('synthetic APK must fail mandatory signature check',True)
    path.write_bytes(b'NOT AN APK')
    should_fail('corrupt APK')
print('PASS MOB-05: missing manifest, tampered JS/inventory, unsigned synthetic, corrupt APK and stale receipt are rejected')

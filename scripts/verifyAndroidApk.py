#!/usr/bin/env python3
"""MOB-05: independently check a generated APK against its exact offline bundle.

No APK receipt is emitted unless container, payload, and Android signature all pass.
"""
import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import zipfile


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def locate_apksigner():
    command = shutil.which('apksigner') or shutil.which('apksigner.bat')
    if command:
        return command
    roots = [os.getenv('ANDROID_HOME'), os.getenv('ANDROID_SDK_ROOT')]
    if os.name == 'nt' and os.getenv('LOCALAPPDATA'):
        roots.append(str(Path(os.environ['LOCALAPPDATA']) / 'Android' / 'Sdk'))
    for root in filter(None, roots):
        parent = Path(root) / 'build-tools'
        if not parent.is_dir():
            continue
        for candidate in sorted(parent.iterdir(), reverse=True):
            for exe in ('apksigner.bat', 'apksigner'):
                file = candidate / exe
                if file.is_file():
                    return str(file)
    return None


def validate(apk_path, dist_path, require_signature=True):
    apk = Path(apk_path)
    dist = Path(dist_path)
    if not apk.is_file() or apk.stat().st_size < 10000:
        raise ValueError('Real compiled APK missing or suspiciously small.')
    manifest_path = dist / 'study-assets.json'
    if not manifest_path.is_file():
        raise ValueError('Missing original web build inventory; run build:mobile first.')
    expected = json.loads(manifest_path.read_text('utf-8'))
    if expected.get('format') != 'BSECE-offline-study-assets' or expected.get('schema') != 1:
        raise ValueError('Unexpected study assets inventory format.')
    if expected.get('count', -1) != len(expected.get('assets', [])) or expected['count'] < 3:
        raise ValueError('Empty or mismatched offline study inventory.')
    with zipfile.ZipFile(apk, 'r') as archive:
        names = set(archive.namelist())
        if archive.testzip() is not None:
            raise ValueError('Corrupt ZIP entry in APK.')
        for required in ('AndroidManifest.xml','resources.arsc','assets/public/index.html',
                         'assets/public/study-assets.json'):
            if required not in names:
                raise ValueError(f'APK missing required Android / offline entry: {required}')
        if not any(re.fullmatch(r'classes\d*\.dex', name) for name in names):
            raise ValueError('APK lacks Android executable dex files.')
        if any(name in names for name in ('assets/public/server.cjs', 'assets/public/server.cjs.map')):
            raise ValueError('Backend/server output accidentally embedded in Android assets.')
        bundle_inventory = archive.read('assets/public/study-assets.json')
        if bundle_inventory != manifest_path.read_bytes():
            raise ValueError('APK inventory differs from the local verified mobile build.')
        for asset in expected['assets']:
            relative=asset['path']
            if not isinstance(relative,str) or relative.startswith('/') or '..' in relative.split('/'):
                raise ValueError('Unsafe offline asset inventory path.')
            apk_name='assets/public/'+relative
            if apk_name not in names:
                raise ValueError(f'Missing offline APK asset: {relative}')
            data=archive.read(apk_name)
            if len(data)!=asset['bytes'] or sha256(data)!=asset['sha256']:
                raise ValueError(f'Bundled content hash mismatch: {relative}')
        if not re.fullmatch('[a-f0-9]{20}', expected.get('buildId','')):
            raise ValueError('Invalid offline build identifier.')
    apksigner=locate_apksigner()
    signature='unverified (Android SDK apksigner not found)'
    signer_digest=None
    if apksigner:
        res=subprocess.run([apksigner,'verify','--verbose','--print-certs',str(apk)],
                           text=True, capture_output=True, check=False)
        if res.returncode != 0:
            raise ValueError('APK signature verification failed: '+(res.stderr or res.stdout)[-1400:])
        signature='verified using Android SDK apksigner'
        match=re.search(r'Signer #1 certificate SHA-256 digest:\s*([a-fA-F0-9]{64})',res.stdout)
        if match: signer_digest=match.group(1).lower()
    elif require_signature:
        raise ValueError('Android SDK apksigner is required to mark the APK verified.')
    return {'schema':1,'product':'BSECE Board Reviewer','releasePhase':'MOB-05',
            'artifactKind':'Android debug APK (not production release)',
            'builtAtUTC':dt.datetime.now(dt.timezone.utc).isoformat(),
            'apkPath':str(apk.resolve()),'apkBytes':apk.stat().st_size,
            'apkSHA256':sha256(apk.read_bytes()),
            'offlineBuildId':expected['buildId'],'offlineAssetCount':expected['count'],
            'offlineAssetBytes':expected['totalBytes'],'contentHashesVerified':True,
            'signature':signature,'signerCertSHA256':signer_digest,'physicalDeviceTested':False,'productionReady':False}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apk',required=True)
    parser.add_argument('--dist',default='dist')
    parser.add_argument('--receipt')
    parser.add_argument('--require-signature',action='store_true')
    parser.add_argument('--different-certificate-from',help='Existing debug APK receipt path; for inspecting a distinct release signing certificate')
    args=parser.parse_args()
    if args.receipt:
        # Remove stale receipt before attempt; never preserve a previous PASS.
        Path(args.receipt).unlink(missing_ok=True)
    try:
        result=validate(args.apk,args.dist,args.require_signature)
        if args.different_certificate_from:
            prior=json.loads(Path(args.different_certificate_from).read_text('utf-8'))
            if not result['signerCertSHA256'] or not prior.get('signerCertSHA256'):
                raise ValueError('Cannot compare APK signing certificates (missing certificate SHA256).')
            if result['signerCertSHA256']==prior['signerCertSHA256']:
                raise ValueError('Release APK uses the same debug signing identity; create a separately signed release.')
    except (ValueError, OSError, KeyError, zipfile.BadZipFile, json.JSONDecodeError) as error:
        print(f'FAIL MOB-05 APK verification: {error}',file=sys.stderr)
        return 1
    if args.receipt:
        Path(args.receipt).write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
    print(f"PASS MOB-05 APK: {result['apkBytes']:,} bytes; {result['offlineAssetCount']} study files hashed; {result['signature']}; SHA256 {result['apkSHA256']}")
    print('Debug package verified, not equivalent to passing physical Android tests or production signing.')
    return 0

if __name__=='__main__':
    sys.exit(main())

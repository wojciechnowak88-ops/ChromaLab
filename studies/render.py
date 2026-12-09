"""Serve the study in-process and exercise its actual PNG download button."""
import json
import subprocess
import hashlib
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=root))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox','--disable-gpu'])
    page = browser.new_page()
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    sheet = Image.new('RGB',(720,5*230),'#22252a')
    labels = ImageDraw.Draw(sheet)
    manifest = dict(engine='studies/0.3', commit=subprocess.check_output(
        ['git','rev-parse','HEAD'],cwd=root,text=True).strip(),browser=browser.version,
        seed=42, dimensions=[3840,2160], step_seconds=1/60, samples=360, renders=[])
    for row, technique in enumerate(['action','liquid','geometry','flow','impasto']):
        page.select_option('#tech',technique)
        for column, sequence in enumerate(['sparse','burst']):
            page.select_option('#sequence',sequence)
            hashes=[]
            for repeat in range(2):
                page.get_by_text('Maluj',exact=True).click()
                with page.expect_download() as dl:
                    page.get_by_text('Eksport PNG 4K').click()
                path=root / 'renders' / f'{technique}-{sequence}.png'
                dl.value.save_as(path)
                with Image.open(path) as im:
                    assert im.size==(3840,2160)
                    hashes.append(hashlib.sha256(im.tobytes()).hexdigest())
                    im.thumbnail((350,197))
                    sheet.paste(im,(column*360,row*230+22))
            assert hashes[0]==hashes[1]
            labels.text((column*360+4,row*230+4),f'{technique.upper()} / {sequence}',fill='white')
            manifest['renders'].append(dict(technique=technique,sequence=sequence,
                file=path.name,pixel_sha256=hashes[0]))
    sheet.save(root/'renders'/'comparison.png')
    (root/'renders'/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
server.shutdown()

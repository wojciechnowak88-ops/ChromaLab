"""Exercise the real painter panel with two documented synthetic recordings."""
import io
import math
import os
import tempfile
import wave
from array import array
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
def sample(burst):
    samples=array('h')
    for i in range(44100*4):
        t=i/44100
        envelope=(math.exp(-(t-2.2)*3) if t>=2.2 else 0) if burst else max(0,math.cos(t*4))**2
        f=370 if burst else 262
        samples.append(int(10000*envelope*(math.sin(2*math.pi*f*t)+.35*math.sin(3*math.pi*f*t))))
    data=io.BytesIO()
    with wave.open(data,'wb') as out:
        out.setparams((1,2,44100,0,'NONE',''));out.writeframes(samples.tobytes())
    return data.getvalue()

private = os.getenv('PRIVATE_AUDIO_DIR')
tracks = sorted(Path(private).glob('*.mp3')) if private else []
if private:
    assert len(tracks)==2
with sync_playwright() as p,tempfile.TemporaryDirectory() as temp:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
    tab=b.new_page(accept_downloads=True);errors=[]
    tab.on('pageerror',lambda e: errors.append(str(e)))
    tab.goto(f'http://127.0.0.1:{server.server_port}/');tab.click('#openPainter')
    tab.select_option('#brush','geometry')
    for i,burst in enumerate([False,True,True]):
        tab.set_input_files('#instantFile',str(tracks[int(burst)]) if private else {'name':'synthetic.wav','mimeType':'audio/wav','buffer':sample(burst)})
        tab.click('#instantRender')
        tab.wait_for_function("document.querySelector('#instantStatus').textContent.startsWith('Gotowe')")
        print(tab.locator('#instantStatus').inner_text())
        with tab.expect_download() as dl:tab.click('#exportPainting')
        dl.value.save_as(Path(temp)/f'{i}.png')
        assert tab.locator('#player').evaluate('el=>el.paused')
    images=[Image.open(Path(temp)/f'{i}.png').convert('RGB') for i in range(3)]
    assert images[0].size==(3840,2160)
    delta=ImageStat.Stat(ImageChops.difference(images[0],images[1])).mean
    assert max(delta)>3 and not ImageChops.difference(images[1],images[2]).getbbox()
    print('Source change, mean RGB difference',delta,'repeat identical, playback paused',errors)
    assert not errors
    board=Image.new('RGB',(960,270))
    for i in range(2):board.paste(images[i].resize((480,270)),(i*480,0))
    board.save(Path(private)/'comparison.png' if private else root/'studies/renders/instant-synthetic.png')
server.shutdown()

"""Validate live input paths and full PNG exports using generated local audio."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os, tempfile, wave
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    work=Path(work)
    # Independent musical fixture: tonic triad with a tonic pedal and pulsing dynamics.
    t=np.arange(44100*18)/44100
    tone=sum(a*np.sin(2*np.pi*f*t) for a,f in [(0.4,261.63),(.18,329.63),(.23,392)])
    signal=tone*(.55+.45*np.cos(2*np.pi*2*t)**2)
    wav=work/'tonic.wav'
    with wave.open(str(wav),'wb') as out:
        out.setparams((1,2,44100,0,'NONE',''));out.writeframes((signal*32767).astype('<i2').tobytes())
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+str(wav)])
    tab=b.new_page(permissions=['microphone']);errors=[]
    tab.on('pageerror',lambda e:errors.append(str(e)))
    tab.goto(f'http://127.0.0.1:{server.server_port}/')
    tab.click('#openPainter');tab.click('#unlock')
    for source in ['synth','file','mic']:
        tab.click('#newPainting')
        if source=='file':tab.set_input_files('#file',wav)
        else:
            tab.click('#'+source)
            if source=='synth':
                tab.select_option('#tone','sine')
                tab.click('#play')
                tab.wait_for_function("liveKeyTime>=12",timeout=40000)
                states=[]
                for key in ['0','5','7','0','5','7','0']:
                    tab.select_option('#root',key);tab.click('#play');tab.wait_for_timeout(500)
                    states.append(tab.evaluate("({locked:liveGroundLocked,pixel:Array.from(pg.getImageData(0,0,1,1).data)})"))
                locked=[state['pixel'] for state in states if state['locked']]
                assert all(pixel==locked[0] for pixel in locked)
                assert sum(states[i]['pixel']!=states[i-1]['pixel'] for i in range(1,len(states)))<=1
                print('Live chord changes',states,flush=True)
        tab.wait_for_function('(s)=>sourceMode===s && paintCount>=3',arg=source,timeout=20000)
        with tab.expect_download() as dl:tab.click('#exportPainting')
        dl.value.save_as(work/(source+'.png'))
        with Image.open(work/(source+'.png')) as im:
            assert im.size==(3840,2160) and max(im.convert('RGB').getextrema()[0])-min(im.convert('RGB').getextrema()[0])>10
        print('Live',source,tab.locator('#paintInfo').inner_text(),flush=True)
    for source in ['file','mic','synth']:
        if source=='file':
            tab.set_input_files('#file',wav);tab.locator('#player').evaluate('el=>el.loop=true')
        else:
            tab.click('#'+source)
            if source=='synth':tab.click('#play')
        tab.wait_for_function('(s)=>sourceMode===s',arg=source)
        for style in ['action','liquid','geometry','flow','impasto']:
            tab.select_option('#brush',style);tab.click('#newPainting')
            tab.wait_for_function('paintCount>=2')
            with tab.expect_download() as dl:tab.click('#exportPainting')
            dl.value.save_as(work/('live-'+style+'.png'))
            with Image.open(work/('live-'+style+'.png')) as im:
                assert im.size==(3840,2160)
                assert im.convert('RGB').getextrema()[0][1]-im.convert('RGB').getextrema()[0][0]>8
            print('Live engine',source,style,flush=True)
    tab.click('#pausePainting')
    frozen=tab.evaluate('paperCanvas.toDataURL()')
    tab.evaluate("""()=>{const draw=gl.drawArrays.bind(gl);gl.drawArrays=(...args)=>{
       draw(...args);if(window.frameProbe)return;
       const p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
       gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);
       window.frameProbe=[...new Set(p.filter((_,i)=>i%4!==3))].length;
    }}""")
    tab.click('#openVisual')
    for mode in ['fractal','wave','xy','field','fft','orbit']:
        tab.select_option('#view',mode);tab.wait_for_timeout(200)
        assert tab.evaluate('previousMode')==mode
        if mode=='fractal':
            tab.wait_for_function("gl && gpuCanvas.style.display!=='none' && document.querySelector('#renderstatus').textContent.includes('96')")
            info=tab.evaluate("""()=>{const e=gl.getExtension('WEBGL_debug_renderer_info'),p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
              gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);
              return [gl.getParameter(e.UNMASKED_RENDERER_WEBGL),window.frameProbe,gl.getError()]}""")
            print('WebGL',info,flush=True);assert info[1]>1 and info[2]==0
    tab.click('#openPainter')
    assert frozen==tab.evaluate('paperCanvas.toDataURL()')
    print('Six visualization modes and exact painting preservation passed',flush=True)
    tab.set_input_files('#instantFile',wav)
    for style in ['geometry','liquid','impasto','action','flow']:
        tab.select_option('#brush',style);tab.click('#instantRender')
        tab.wait_for_function("s=>document.querySelector('#instantStatus').textContent.includes(' s · '+s+' ·')",arg=style)
        with tab.expect_download() as dl:tab.click('#exportPainting')
        dl.value.save_as(work/(style+'.png'))
        with Image.open(work/(style+'.png')) as im:
            assert im.size==(3840,2160);im.thumbnail((640,360))
            assert im.convert('RGB').getextrema()[0][1]-im.convert('RGB').getextrema()[0][0]>8
            im.save(root.parent/(style+'-tonal.png'))
        print('Instant',tab.locator('#instantStatus').inner_text(),flush=True)
    assert not errors,errors
server.shutdown()

# try.py <tier> file.glsl out.png t[,t2...] [--size] : sketch a fragment shader on top of the shared library
import asyncio, sys, argparse, base64, io
from PIL import Image
from playwright.async_api import async_playwright
ap=argparse.ArgumentParser(); ap.add_argument('tier'); ap.add_argument('file'); ap.add_argument('out'); ap.add_argument('ts'); ap.add_argument('--size',default='480x480'); ap.add_argument('--cols',type=int,default=3)
a=ap.parse_args(); W,H=map(int,a.size.split('x'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']); pg=await b.new_page(); pg.set_default_timeout(280000)
        pg.on('console',lambda m:print(m.type,m.text[:700]) if m.type=='error' and 'SHADER' in m.text else None); pg.on('pageerror',lambda e:print('PE',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:8123/secondorder/t/dev-{a.tier}.html?test'); await pg.wait_for_timeout(200); ims=[]
        for t in a.ts.split(','):
            d=await pg.evaluate('([f,t,w,h])=>SO.try(f,t,w,h)',[open(a.file).read(),float(t),W,H]); ims.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
        c=min(a.cols,len(ims)); S=Image.new('RGB',(W*c,H*((len(ims)+c-1)//c)))
        for i,im in enumerate(ims): S.paste(im,(i%c*W,i//c*H))
        S.save(a.out); await b.close()
asyncio.run(main())

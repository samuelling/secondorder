# sheet.py <tier> "part:t,part:t,..." out.png [--size WxH --cols n --seed hex --url file] : frames of parts side by side, drawn in headless Chrome
import asyncio, sys, argparse, base64, io, time
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
ap=argparse.ArgumentParser(); ap.add_argument('tier'); ap.add_argument('parts'); ap.add_argument('out'); ap.add_argument('--size',default='480x270'); ap.add_argument('--cols',type=int,default=3); ap.add_argument('--seed',default='C0FFEE'); ap.add_argument('--url'); ap.add_argument('--tt',default='4')
a=ap.parse_args(); W,H=map(int,a.size.split('x'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        pg=await b.new_page(viewport={'width':640,'height':360}); pg.set_default_timeout(280000); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERROR '+str(e)[:400])); pg.on('console',lambda m:errs.append(m.type+': '+m.text[:700]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
        await pg.goto((a.url or f'http://127.0.0.1:8123/secondorder/t/dev-{a.tier}.html')+'?test'); await pg.wait_for_timeout(300)
        L=[x for x in a.parts.split(',') if x]
        if a.parts=='all' or a.parts.startswith('all:'):
            tt=a.parts[4:] or a.tt; L=[f'{n}:{tt}' for n,c in sorted(await pg.evaluate('SO.parts()'),key=lambda x:x[1])]
        ims=[]
        for x in L:
            n,_,t=x.partition(':'); T=time.time()
            try: d=await pg.evaluate(f'SO.frame({n!r},{float(t or 4)},{W},{H},0x{a.seed})')
            except Exception as e: errs.append(f'{n}: '+str(e)[:300]); continue
            im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'); ImageDraw.Draw(im).text((5,4),f'{n} {t}  {time.time()-T:.1f}s',fill=(255,255,0)); ims.append(im)
        if ims:
            c=min(a.cols,len(ims)); r=(len(ims)+c-1)//c; S=Image.new('RGB',(W*c,H*r))
            for i,im in enumerate(ims): S.paste(im,(i%c*W,i//c*H))
            S.save(a.out)
        try: print('mem',await pg.evaluate('JSON.stringify(SO.mem())'))
        except Exception as e: errs.append('no SO')
        for e in errs[:10]: print(e)
        await b.close()
asyncio.run(main())

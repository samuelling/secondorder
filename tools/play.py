# play.py <file.html#SEED> secs out.png [--size WxH] [--mobile] : press the button, let it run, report state every few seconds, keep three screenshots
import asyncio, sys, argparse, json
from PIL import Image
from playwright.async_api import async_playwright
ap=argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('secs',type=float); ap.add_argument('out'); ap.add_argument('--size',default='640x360'); ap.add_argument('--mobile',action='store_true'); ap.add_argument('--n',type=int,default=4)
a=ap.parse_args(); W,H=map(int,a.size.split('x'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio'])
        c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=2 if a.mobile else 1,is_mobile=a.mobile,has_touch=a.mobile); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERROR '+str(e)[:400])); pg.on('console',lambda m:errs.append(m.type+': '+m.text[:400]) if m.type=='error' and '404' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/secondorder/t/'+a.url); await pg.wait_for_timeout(500); await pg.evaluate("document.getElementById('go').click()"); ims=[]
        for i in range(a.n):
            await pg.wait_for_timeout(int(a.secs/a.n*1000)); s=await pg.evaluate('SO.now()'); sh=s.pop('shots'); print(json.dumps(s)[:420]); 
            if i==a.n-1: print('shots:',sh)
            await pg.screenshot(path='/tmp/_p.png'); ims.append(Image.open('/tmp/_p.png').convert('RGB').copy())
        S=Image.new('RGB',(ims[0].width*2,ims[0].height*((len(ims)+1)//2)))
        for i,im in enumerate(ims): S.paste(im,(i%2*im.width,i//2*im.height))
        S.save(a.out)
        for e in errs[:8]: print(e)
        await b.close()
asyncio.run(main())

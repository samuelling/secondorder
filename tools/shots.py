# shots.py url out.png [--eval js]* [--wait ms] [--size WxH] [--click] : open, optionally click and run code, report errors, screenshot
import asyncio, sys, argparse
from playwright.async_api import async_playwright
ap=argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('out'); ap.add_argument('--eval',action='append',default=[]); ap.add_argument('--wait',type=int,default=1500); ap.add_argument('--size',default='960x600'); ap.add_argument('--click',action='store_true'); ap.add_argument('--full',action='store_true'); ap.add_argument('--mobile',action='store_true')
a=ap.parse_args(); W,H=map(int,a.size.split('x'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio'])
        c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=2 if a.mobile else 1,is_mobile=a.mobile,has_touch=a.mobile)
        pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERROR '+str(e)[:300])); pg.on('console',lambda m:errs.append(m.type+': '+m.text[:300]) if m.type in('error','warning') else None)
        await pg.goto(a.url); await pg.wait_for_timeout(600)
        if a.click: await pg.mouse.click(W//2,H//2)
        await pg.wait_for_timeout(a.wait)
        for i,e in enumerate(a.eval):
            r=await pg.evaluate(e); 
            if r is not None: print(str(r)[:1500])
            await pg.wait_for_timeout(400)
        await pg.screenshot(path=a.out,full_page=a.full)
        for e in errs[:12]: print(e)
        await b.close()
asyncio.run(main())

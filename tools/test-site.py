# test-site.py : walks the page like a visitor. Press the 4K, climb through the sizes, hold an effect, skip a song, type a seed, scroll away.
import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])  # real autoplay rules
        pg=await b.new_page(viewport={'width':1280,'height':860}); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERROR '+str(e)[:300])); pg.on('console',lambda m:errs.append(m.type+': '+m.text[:300]) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:8123/secondorder/'); await pg.wait_for_timeout(1200)
        async def say(l): s=await pg.evaluate('SITE()'); q=s['st'] or {}; print(l.ljust(26),s['tier'],s['seed'],'on' if s['on'] else 'off',s['ac'],{k:q.get(k) for k in('playing','boot','pos','label','part','c','frames')})
        await say('loaded'); r=await pg.locator('#stage').bounding_box(); await pg.mouse.click(r['x']+r['width']/2,r['y']+r['height']/2); await pg.wait_for_timeout(1500); await say('pressed the 4K')
        for t,w in(('40k',5000),('400k',7000),('4m',9000),('40m',16000)):
            await pg.click(f'.sizes [data-t="{t}"]'); await pg.wait_for_timeout(w); await say('size '+t)
        await pg.screenshot(path='/tmp/site_40m.png')
        await pg.click('#nx'); await pg.wait_for_timeout(5000); await say('next song')
        await pg.locator('.mx button[data-t="40m"][data-c="9"]').scroll_into_view_if_needed(); await pg.wait_for_timeout(600); await say('scrolled to the sheet'); print('   nap note',await pg.evaluate("!document.querySelector('#nap').hidden"))
        await pg.screenshot(path='/tmp/site_mx.png'); await pg.click('.mx button[data-t="40m"][data-c="9"]'); await pg.wait_for_timeout(4000); await say('hold demon at 40M'); await pg.click('#hold button'); await pg.wait_for_timeout(1500); await say('released')
        await pg.fill('#se','c0ffee'); await pg.press('#se','Enter'); await pg.wait_for_timeout(5000); await say('typed a seed')
        await pg.click('.mx button[data-t="4k"][data-c="9"]'); await pg.wait_for_timeout(2500); await say('hold demon at 4K'); await pg.screenshot(path='/tmp/site_4k.png'); await pg.click('#nx'); await pg.wait_for_timeout(1500); await say('next at 4K'); await pg.click('#mu'); await pg.wait_for_timeout(300)
        async with pg.expect_download() as d: await pg.click('#mi')
        print('midi',(await d.value).suggested_filename)
        for e in errs[:10]: print(e)
        await b.close()
asyncio.run(main())

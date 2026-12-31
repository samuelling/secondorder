# The packed 4K: does it unpack, start on a click, keep scheduling bars, and carry the same gene as src/gene.js?
import asyncio, json, subprocess, os
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        bad=0
        for seed in ['1A2B3C4D','C0FFEE','7','DEADBEEF','FFFFFFFF']:
            pg=await b.new_page(viewport={'width':640,'height':400}); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:200])); await pg.goto('file://'+R+'/t/4k.html#'+seed); await pg.wait_for_timeout(700)
            await pg.mouse.click(300,200); await pg.wait_for_timeout(2200)
            s=await pg.evaluate("({key:O,A:A,B:B,ma:l,mb:v,st:D,ct:C.join(),seed:(Z>>>0),bars:J,t:V.currentTime-Q,title:0,cs:document.characterSet})")
            g=json.loads(subprocess.check_output(['node','-e',f"const g=require('{R}/src/gene.js').gene(0x{seed});console.log(JSON.stringify({{key:g.key,A:g.A.join(''),B:g.B.join(''),ma:g.ma,mb:g.mb,st:g.st,ct:g.ct.join()}}))"]))
            ok=all(s[k]==g[k] for k in g); bad+=not ok or bool(errs)
            print(seed,'gene match' if ok else 'GENE MISMATCH',{k:s[k] for k in('bars','t','cs')},errs)
            if seed=='1A2B3C4D':
                await pg.screenshot(path='/tmp/4k_run.png'); z0=s['seed']; await pg.mouse.click(300,200); await pg.wait_for_timeout(500); print('  next seed',await pg.evaluate("(Z>>>0).toString(16)"))
            await pg.close()
        await b.close(); print('FAIL' if bad else 'OK')
asyncio.run(main())

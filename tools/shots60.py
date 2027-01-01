# shots60.py [tier] : the contact sheet. Twelve effects at five sizes, one seed, straight from the running code, into shots/<tier>-<effect>.webp
import asyncio, sys, base64, io, subprocess, os
from PIL import Image
from playwright.async_api import async_playwright
SEED='DECADE'; R='/home/claude/secondorder'; only=sys.argv[1] if len(sys.argv)>1 else None
P={'40k':'stars:5,plasma:4,shaft:4,julia:4,fleet:5,voxel:5,glenz:4,metab:4,lens:5,demon:5,city:5,vballs:4'.split(','),
'400k':'orbit:5,sheet:4,duct:4,frames:4,convoy:8,isle:6,solids:4.4,mercury:4,lens:4,idol:5,skyline:7,dancer:5'.split(','),
'4m':'galaxy:6,reactor:4,tunnel:3,gates:4,belt:5,peaks:5,cubes:3.3,liquid:5,prism:4,demon:4,rain:5,morph:2.2'.split(','),
'40m':'hole:5,fluid:4,nave:12,bulb:5,armada:9.5,ocean:5,still:4,ferro:4,photons:16.8,demon:7.55,mega:8,swarm:8'.split(',')}
def save(im,t,i): im.convert('RGB').resize((480,270),Image.LANCZOS if t not in('4k','40k') else Image.NEAREST).save(f'{R}/shots/{t}-{i}.webp',quality=78,method=6)
def crop(im):
    w,h=im.size; k=h-w*9//16; return im.crop((0,k//2,w,k//2+w*9//16))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--autoplay-policy=no-user-gesture-required'])
        if only in(None,'4k'):
            pg=await b.new_page(viewport={'width':960,'height':600}); await pg.goto(f'http://127.0.0.1:8123/secondorder/t/4k.html#{SEED}'); await pg.wait_for_timeout(900)
            await pg.evaluate("(()=>{window.HH=0;const U0=U;U=(n,...a)=>{if(n=='u'){a[2]=HH;a[1]=window.KK||.3;a[0]=(window.TT||5);a[3]=9}return U0(n,...a)}})()")
            for i in range(12):
                await pg.evaluate(f'HH={[0,1,2,3,4,5,6,7,8,9,11,10][i]};TT={[6,5,5,5,7,6,5,5,6,5,6,5][i]}'); await pg.wait_for_timeout(700); im=Image.open(io.BytesIO(await pg.screenshot())); im=im.resize((320,200),Image.NEAREST); save(im.crop((0,2,320,182)),'4k',i)
        if only in(None,'40k'):
            for i,x in enumerate(P['40k']): subprocess.run(['node',R+'/tools/fb.js',x,'/tmp/_f.png',SEED,'1'],check=True,capture_output=True); im=Image.open('/tmp/_f.png'); save(im.resize((320,200),Image.NEAREST).crop((0,12,320,192)),'40k',i)
        for t in('400k','4m','40m'):
            if only not in(None,t): continue
            pg=await b.new_page(); pg.set_default_timeout(280000); pg.on('console',lambda m:print(m.text[:300]) if 'SHADER' in m.text else None); await pg.goto(f'http://127.0.0.1:8123/secondorder/t/dev-{t}.html?test'); await pg.wait_for_timeout(300)
            for i,x in enumerate(P[t]):
                n,s=x.split(':'); d=await pg.evaluate(f"SO.frame('{n}',{s},960,540,0x{SEED},128,{{lb:0,gr:.006}})"); save(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))),t,i)
            await pg.close()
        await b.close()
asyncio.run(main())

# cal.py sound-file MODULE targets.json [apply]: play every patch alone, measure loudness, and set its gain so it hits its target
import sys,json,subprocess,re,numpy as np; from scipy.io import wavfile; from scipy import signal; import pyloudnorm as pyln, warnings; warnings.filterwarnings('ignore')
f,mod,tg=sys.argv[1:4]; T=json.load(open(tg)); ap=len(sys.argv)>4
js=f"""
const R=require('/home/claude/secondorder/tools/render.js');const wav=require('/home/claude/secondorder/tools/wav.js');Object.assign(globalThis,require('/home/claude/secondorder/src/sound-4m.js'));const M=require('/home/claude/secondorder/src/{f}').{mod}();const names=Object.keys(M.patches),SEC=2.4,sr=44100;
const L=new Float32Array(names.length*SEC*sr|0),Q=new Float32Array(L.length);
names.forEach((n,i)=>{{const p=M.patches[n],low=p.b=='b',dr=p.t=='drum',r=p.cal||(low?38:64),ev=[];if(dr||p.t=='noise'||n=='boom')for(let k=0;k<(dr?4:1);k++)ev.push([k*4,n,dr?0:45,dr?1:16,.85,p.calx]);else for(let k=0;k<2;k++)ev.push([k*8,n,r,7,.8,p.t=='say'?{{w:'FIIL'}}:p.t=='wub'?{{w:2,...p.calx}}:p.calx]);
const M1={{...M,amp:1,fx:{{...M.fx,drive:0,glue:0,ott:0,ceil:50}},pump:0,pumpb:0}};const E=engine({{ev,rows:20,sec:.13,amp:.5,secs:[]}},sr,M1);const o=Math.round(i*SEC*sr);for(let k=0;k<SEC*sr-2048;k+=2048)E.render(L.subarray(o+k,o+k+2048),Q.subarray(o+k,o+k+2048),2048);}});
wav('/tmp/cal.wav',L,Q,sr);console.log(JSON.stringify(names));"""
open('/tmp/cal.js','w').write(js); names=json.loads(subprocess.check_output(['node','/tmp/cal.js']).decode().strip().split('\n')[-1])
sr,x=wavfile.read('/tmp/cal.wav'); src=open('/home/claude/secondorder/src/'+f).read(); m=pyln.Meter(sr,block_size=.2)
for i,n in enumerate(names):
    s=x[int(i*2.4*sr):int((i+1)*2.4*sr)].astype(float)*2; 
    if np.abs(s).max()<1e-5: print(f'{n:8s} SILENT'); continue
    l=m.integrated_loudness(s); F,P=signal.welch(s.mean(1),sr,nperseg=4096); c=(F*P).sum()/P.sum(); hf=10*np.log10(P[F>2500].sum()/P.sum()+1e-9)
    t=T.get(n,T.get('*',-22)); d=t-l; pat=re.compile(r"(\b"+n+r": \{ t: '(?:[^{}]|\{[^{}]*\})*?\bg: )([0-9.]+)"); q=pat.search(src); g=float(q.group(2)) if q else None
    print(f'{n:8s} LUFS {l:6.1f} -> {t:4.0f}  centroid {c:5.0f}Hz  >2.5k {hf:4.0f}dB  g {g}' + (f' -> {g*10**(d/20):.3f}' if q else '  (no g found)'))
    if ap and q: src=src[:q.start(2)]+f'{g*10**(d/20):.3f}'.lstrip('0')+src[q.end(2):]
if ap: open('/home/claude/secondorder/src/'+f,'w').write(src)

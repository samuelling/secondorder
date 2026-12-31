# Audio check for renders I cannot hear: loudness, headroom, spectral balance, width, per-section level, spectrogram.
import sys, numpy as np, warnings; warnings.filterwarnings('ignore')
from scipy.io import wavfile; from scipy import signal
import pyloudnorm as pyln
def load(f):
    sr,x=wavfile.read(f); x=x.astype(np.float64)/(32768 if x.dtype==np.int16 else 1); return sr,(x if x.ndim>1 else np.stack([x,x],1))
B=[(20,60,'sub'),(60,120,'bass'),(120,250,'lowmid'),(250,500,'mud'),(500,1000,'mid'),(1000,2000,'upmid'),(2000,4000,'pres'),(4000,8000,'brill'),(8000,16000,'air')]
def rep(f,png=None,bars=None):
    sr,x=load(f); m=x.mean(1); s=(x[:,0]-x[:,1])/2; lu=pyln.Meter(sr).integrated_loudness(x) if len(x)>sr else -99
    F,P=signal.welch(m,sr,nperseg=8192); tot=P.sum()
    b=' '.join(f"{n}:{10*np.log10(P[(F>=lo)&(F<hi)].sum()/tot+1e-9):.0f}" for lo,hi,n in B)
    pk=np.abs(x).max(); clip=(np.abs(x)>.999).mean()*100; dc=abs(m.mean())
    w=np.sqrt((s**2).mean()/((m**2).mean()+1e-12))
    print(f"{f.split('/')[-1]:28s} {len(x)/sr:6.1f}s LUFS {lu:5.1f} peak {pk:.2f} clip {clip:.3f}% crest {20*np.log10(pk/np.sqrt((x**2).mean())):.1f}dB width {w:.2f} dc {dc:.4f}\n    {b}")
    n=16; k=len(m)//n; print('    level/16th of song:',' '.join(f"{20*np.log10(np.sqrt((m[i*k:(i+1)*k]**2).mean())+1e-6):.0f}" for i in range(n)))
    j=np.where(~np.isfinite(x))[0]; 
    if len(j): print('    !! non-finite samples',len(j))
    if png:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
        fig,ax=plt.subplots(2,1,figsize=(15,6.4),height_ratios=[1,4],sharex=True); t=np.arange(0,len(m),256)/sr; ax[0].plot(t,m[::256],lw=.3); ax[0].set_ylim(-1,1)
        f_,t_,S=signal.spectrogram(m,sr,nperseg=4096,noverlap=2048); ax[1].pcolormesh(t_,f_,10*np.log10(S+1e-10),vmin=-95,vmax=-35,cmap='magma',shading='auto'); ax[1].set_yscale('log'); ax[1].set_ylim(30,18000); plt.tight_layout(); plt.savefig(png,dpi=70)
if __name__=='__main__': rep(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else None)

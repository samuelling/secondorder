# piano-roll picture of a composed song (json from tools/dump.js)
import json,sys; import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from matplotlib.collections import LineCollection
S=json.load(open(sys.argv[1])); ev=S['ev']; ins=[]; [ins.append(e[1]) for e in ev if e[1] not in ins]
dr=[i for i in ins if all(e[2]<30 for e in ev if e[1]==i)]; ml=[i for i in ins if i not in dr]
cm=plt.get_cmap('tab20'); f,ax=plt.subplots(2,1,figsize=(17,7.5),height_ratios=[4,1.4],sharex=True)
for k,i in enumerate(ml): ax[0].add_collection(LineCollection([[(e[0]/16,e[2]),((e[0]+e[3])/16,e[2])] for e in ev if e[1]==i],colors=[cm(k%20)],linewidths=2.2,label=i,alpha=.85))
for k,i in enumerate(dr): p=[(e[0]/16,-k,e[4]) for e in ev if e[1]==i]; ax[1].scatter([x[0] for x in p],[x[1] for x in p],s=[x[2]*9 for x in p],color='k')
ax[1].set_yticks([-k for k in range(len(dr))]); ax[1].set_yticklabels(dr,fontsize=7); ax[0].set_ylim(24,100); ax[0].set_xlim(0,S['rows']/16); ax[0].legend(loc='upper left',ncol=10,fontsize=7)
for s in S['secs']: [a.axvline(s['r0']/16,color='.6',lw=.6) for a in ax]; ax[0].text(s['r0']/16+.2,97,s['name']+' '+s['th'],fontsize=7)
ax[0].set_title(f"{S['title']} / {S['label']} / {S['bpm']} bpm / {S['rows']*S['sec']:.0f}s / {len(ev)} events"); plt.tight_layout(); plt.savefig(sys.argv[2],dpi=62)

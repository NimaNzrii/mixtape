import numpy as np,json
from scipy.io.wavfile import write
sr=48000
a=np.zeros(sr*30)
rng=np.random.default_rng(42)
def sound(t,d,f,v,k=0):
 if t>=30:return
 x=np.arange(round(sr*d))/sr
 p=2*np.pi*x*f
 y=[lambda:np.sin(p)+.25*np.sin(2*p)+.14*np.sin(3.01*p),lambda:np.sin(300*x-9*np.exp(-45*x)),lambda:rng.normal(size=len(x)),lambda:np.tanh(2*np.sin(p)+.6*np.sin(p*1.005)),lambda:np.sin(p+1.6*np.sin(2*p)*np.exp(-22*x))][k]()
 j=round(t*sr);a[j:j+len(x)]+=(y*v*np.minimum(x*650,1)*np.exp(-4*x/d))[:len(a)-j]
notes=[]
i=2
for lane in 'CLRCWrlCRLCwLRCcRLWCLRlRCWCLR':
 if i>70:break
 h=2 if lane.islower() else 0
 notes.append(dict(frame=i*25,lane='LCRW'.index(lane.upper()),hold=h*25))
 i+=2+h
json.dump(notes,open('beatmap.json','w'),indent=2)
for i in range(72):
 t=i*25/60
 root=[45,41,48,43,45,41,43,40][i//4%8]
 hz=lambda n:440*2**((n-69)/12)
 sound(t,.39,0,.7,1)
 if i%2:sound(t,.18,0,.22,2);sound(t,.116,185,.24)
 for j in range(4):
  b=t+j*25/240
  sound(b,.105 if j==2 else .043,0,.079 if j==2 else .044,2)
  if j in [0,2,3]:sound(b,.26,hz(root-12+12*(j==3)),.28,3)
  n=root+12+[0,7,12,15 if root in [45,40] else 16,19,12,7,12][(i%2*4+j+i//16)%8]
  if j!=1 or i>=32:
   sound(b,.315,hz(n),.126,4);sound(b+.3125,.28,hz(n),.038,4)
 for n in [0,3 if root in [45,40] else 4,7]:sound(t+.11,.52,hz(root+n+12),.053,3)
for m in notes:
 t=m['frame']/60;f=[784,988,1175,1319][m['lane']]
 sound(t,.27,f,.24,4);sound(t+.043,.25,f*1.5,.14);sound(t,.076,0,.126,2)
 if m['hold']:sound(t,.88,f/2,.12);sound(t+m['hold']/60,.3,f*2,.14)
a[-24000:]*=np.linspace(1,0,24000)
write('track.wav',sr,(np.tanh(a*1.45)*30500).astype('int16'))

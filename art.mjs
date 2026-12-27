export function design(g,notes,canvas){
 const P='#ff2886',B='#32ecff',Y='#dfff69',W='#fffaff',K='#110d29',cols=[P,Y,B,Y]
 function poly(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
 function rect(c,...a){g.fillStyle=c;g.fillRect(...a)}
 function line(c,w,...a){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
 function oval(c,x,y,w,h){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function text(t,x,y,size,c=W,italic=false){g.textAlign='center';g.fillStyle=c;g.font='bold '+size+'px "DejaVu Sans", sans-serif';g.save();g.translate(x,y);if(italic)g.transform(1,0,-.17,1,0,0);g.fillText(t,0,0);g.restore()}
 function gradient(y,end,...cs){let a=g.createLinearGradient(0,y,0,end);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a}
 function glow(c,r){g.shadowColor=c;g.shadowBlur=r}
 function backdrop(){
 rect(gradient(0,1750,'#0e0a23','#694298','#e28cac','#552784','#211335'),0,0,1080,1920)
 for(let s of [-1,1]){
 let a=s===1?B:P
 for(let j=0;j<12;j++){
 let q=1.38**j*.061,x=540+s*400*q,u=540+s*552*q
 poly(gradient(500,1100,'#221b54','#765697','#2f1e58'),x,690-390*q,u,690-540*q,u,690+660*q,x,690+480*q)
 poly(gradient(300,1000,'#46439e',s===1?'#70deff':'#ff9fc6','#efbbfb'),x,690-347*q,u,690-479*q,u,690+187*q,x,690+136*q)
 for(let y of [-346,-110,28,139,395,467])line('#2a1e51',12*q,x,690+y*q,u,690+y*q*1.38)
 line('#291b4c',17*q,x,690-390*q,x,690+480*q)
 line(a,2*q,x+s*10*q,690-340*q,x+s*10*q,690+133*q)
 poly('#fffaffab',540-99*q,690-390*q,540+99*q,690-390*q,540+108*q,690-422*q,540-108*q,690-422*q)
 }
 }
 rect(gradient(690,1920,'#52388100','#452873','#1c1236','#120f29'),0,690,1080,1230)
 for(let j=-15;j<=15;j++)line('#ce96ff26',2,540,690,540+j*220,1920)
 for(let j=0;j<16;j++)rect('#d9baff23',0,690+38*1.26**j,1080,2)
 rect(gradient(0,920,'#0d0922','#150a32ed','#21134561','#27124522'),0,0,1080,920)
 for(let i=0;i<1080;i+=12)for(let y=0;y<600;y+=12)if(Math.abs(i-540)>300+y*.24)oval('#caa0ff30',i,y,1.9,1.9)
 for(let s of [-1,1]){
 let col=s<0?P:B
 glow(col,32)
 for(let i=0;i<5;i++)poly(col+'29',540+480*s,990,540+540*s,1060,540+s*(196+i*85),1920,540+s*(95+i*85),1920)
 glow(col,0)
 }
 poly('#100a29ef',421,340,659,340,1051,1015,29,1015)
 for(let j of [-3,-1,1,3]){
 let c=Math.abs(j)==1?'#7968af':j<0?P:B
 glow(c,17);line(c,Math.abs(j)==1?3:7,540+j*39,340,540+j*170,1015);glow(c,0)
 }
 rect(gradient(240,445,'#170e33','#170e3300'),0,240,1080,205)
 text('R H Y T H M    /    F I T N E S S',540,76,25,Y)
 text('MUSCLE MIXTAPE',537,183,94,P,true);text('MUSCLE MIXTAPE',544,175,94,B,true);text('MUSCLE MIXTAPE',540,177,94,W,true)
 text('PUSH-UP BEAT     /     LEVEL  03     /     144 BPM',540,239,27,W)
 rect('#554274',87,278,906,8)
 for(let j=0;j<3;j++){
 let x=540+(j-1)*309
 oval(cols[j],x,983,146,59);oval(K,x,983,140,53)
 text(['LEFT','DOWN','RIGHT'][j],x,996,36,cols[j],true)
 }
 oval('#10092190',540,1622,386,76)
 for(let s of [-1,1]){glow(s<0?P:B,36);oval(s<0?P:B,540+s*235,1717,87,9);glow(K,0)}
 }
 backdrop()
 const bg=canvas();bg.getContext('2d').drawImage(g.canvas,0,0)
 return function draw(f,actor){
 g.drawImage(bg,0,0)
 let hits=notes.filter(n=>n.frame<=f),n=hits.at(-1),delta=n?f-n.frame:999,flash=Math.max(0,1-delta/22),hold=n&&n.hold&&delta<n.hold
 rect(B,87,278,906*f/1799,8);rect(W,87+906*f/1799,273,6,18)
 text('REPS   '+String(hits.length).padStart(2,'0')+' / '+notes.length,876,355,26)
 for(let j=0;j<6;j++){let p=((f%25)/25+j)/6,h=p*p;line('#decaff33',2,426-367*h,360+620*h,654+367*h,360+620*h)}
 for(let m of notes){
 let pass=1-(m.frame-f)/114
 if(pass<0||m.frame+m.hold<f)continue
 let p=Math.min(1,pass)**2,u=Math.max(0,pass-m.hold/114)**2,x=540+((m.lane%3)-1)*(78+p*231),y=360+p*620,col=cols[m.lane],r=28+43*p
 if(m.lane===3)x=540
 if(m.hold){
 let a=540+(m.lane-1)*(78+231*u),b=360+620*u
 line(col+'aa',r,a,b,x,y);line(W,6,a,b,x,y)
 }
 glow(col,22);oval(col,x,y,r,r);glow(K,0);oval(W,x,y,r*.89,r*.89);oval(col,x,y,r*.76,r*.76)
 text(m.hold?'II':['‹','↓','›','↔'][m.lane],x,y+r*.37,r*1.17,K)
 }
 if(flash||hold){
 let col=cols[n.lane],x=n.lane===3?540:540+(n.lane-1)*309
 g.globalAlpha=hold?1:flash
 glow(col,15);text(hold?'HOLD':n.lane===3?'WIDE!':'PERFECT',x,885+flash*23,49,col,true);glow(K,0)
 for(let i=0;i<15;i++){let a=i*2.4,r=86+(1-flash)*142;line(col,5,x+r*Math.cos(a),980+r*.53*Math.sin(a),x+(r+32)*Math.cos(a),980+(r+32)*.53*Math.sin(a))}
 g.globalAlpha=1
 }
 for(let i=0;i<54;i++){
 let x=(i*341.8+27*Math.sin(i+f/71))%1080,y=1810-(i*193+f*(.65+i%3))%1450
 if(Math.abs(x-540)>204)rect(i%2?'#ffffffb0':'#ffaddef0',x,y,i%5+1,i%5+1)
 }
 g.save();g.translate(0,1746);g.scale(1,-.38);g.globalAlpha=.15;g.drawImage(actor,0,-728);g.restore()
 g.drawImage(actor,0,1000)
 for(let j=0;j<42;j++){let h=5+Math.abs(Math.sin(j*2.22+f*.08)*Math.cos(j*.21-f*.03))*35*(1-f%25/40);rect(j<21?P:B,298+j*11.6,1828-h/2,6,h)}
 text('TAP    /    HOLD    /    WIDE',540,1890,23,W)
 }
}

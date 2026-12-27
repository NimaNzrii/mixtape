let offline=false
import * as T from './node_modules/three/build/three.module.js'
const S=new T.Scene(),V=(...v)=>new T.Vector3(...v),R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),C=new T.OrthographicCamera(-2.35,2.35,2,-2,.1,50)
R.setSize(1080,920);C.position.set(0,4.7,10);C.lookAt(0,1.05,0)
const ink=0x21162f,hair=0x2b2130,mint=0x65ffce,rose=0xff468a,skin=0xffd5bd,white=0xfff9fe,navy=0x353156,gray=0xb3abc6
function bone(p,x=0,y=0,z=0){let a=new T.Bone();p.add(a);a.position.set(x,y,z);return a}
function mesh(p,g,c,x=0,y=0,z=0,line=.009){
 let a=new T.Mesh(g,new T.ShaderMaterial({uniforms:{col:{value:new T.Color(c)}},vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 col;varying vec3 n;void main(){vec3 N=normalize(n);float d=dot(N,vec3(-.55,.65,.53));vec3 k=d<-.22?vec3(.48,.33,.52):d<.22?vec3(.87,.64,.76):vec3(1.);
vec3 rim=N.x>0.?vec3(.03,.72,.92):vec3(1.,.09,.32);
gl_FragColor=vec4(col*k+rim*.69*(1.-smoothstep(.06,.25,N.z)),1.);
#include <colorspace_fragment>
}`}))
 p.add(a);a.position.set(x,y,z)
 if(line){let b=new T.Mesh(g,new T.MeshBasicMaterial({color:ink,side:T.BackSide}));b.material.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*'+line.toFixed(5)+';');b.material.customProgramCacheKey=()=>String(line);a.add(b)}
 return a
}
function oval(p,c,x,y,z,w,h,d,l){return mesh(p,new T.SphereGeometry(1,36,24).scale(w,h,d),c,x,y,z,l)}
function wire(p,c,r,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(t=>V(...t))),32,r,9),c,0,0,0,0)}
// Swept elliptical sections along the local Y axis
function form(p,c,rows,l=.009){
 let v=[],f=[],g=new T.BufferGeometry()
 rows.forEach(([y,w,d,x=0,z=0],j)=>{for(let i=0;i<48;i++){let t=i*Math.PI/24,a=j*48+i,b=j*48+(i+1)%48;v.push(x+w*Math.sin(t),y,z+d*Math.cos(t));if(j)f.push(a-48,b-48,a,a,b-48,b)}})
 g.setIndex(f);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return mesh(p,g,c,0,0,0,l)
}
let head=bone(S),tail=bone(head,0,.39,-.32),eyes=[],arms=[],mouth
form(head,skin,[[-.51,.01,.01,0,.26],[-.47,.15,.13,0,.19],[-.36,.33,.27,0,.12],[-.22,.435,.363,0,.061],[0,.47,.44],[.28,.45,.4],[.44,.28,.26],[.5,.01,.01]])
oval(head,hair,0,.14,-.103,.555,.537,.495)
oval(tail,mint,0,.2,0,.19,.16,.19)
for(let i=-3;i<=3;i++){
 let k=i*.044
 let path=new T.CatmullRomCurve3([[0,.18,0],[-.38,.47+k,k],[-.84,.39+k*1.6,k],[-1.28,-.04+k*2,-.12],[-1.57,-.06+k*2,-.1],[-1.7,.1+k*2,0]].map(a=>V(...a)))
 let strand=new T.TubeGeometry(path,48,.12,12),pos=strand.attributes.position
 for(let j=0;j<=48;j++){let center=path.getPointAt(j/48);for(let n=0;n<13;n++){let id=j*13+n,u=V().fromBufferAttribute(pos,id).sub(center).multiplyScalar(Math.sin(Math.PI*(j+3)/51)**.74).add(center);pos.setXYZ(id,u.x,u.y,u.z)}}
 strand.computeVertexNormals();mesh(tail,strand,i%2?hair:0x52384f,0,0,0,.005)
}
for(let s of [-1,1]){
 let e=bone(head,s*.199,-.105,.409);e.rotation.y=s*.38;eyes.push(e)
 oval(e,white,0,0,0,.128,.112,.027,0)
 oval(e,ink,0,0,.021,.081,.11,.015,0)
 oval(e,0x327fac,0,-.013,.032,.066,.089,.009,0)
 oval(e,0x65edff,0,-.061,.04,.055,.033,.004,0)
 oval(e,ink,0,.018,.044,.042,.065,.005,0)
 oval(e,white,-.035,.051,.05,.024,.024,.004,0);oval(e,white,.04,-.033,.05,.011,.011,.004,0)
 wire(e,ink,.014,[-s*.119,.027,.04],[0,.11,.04],[s*.105,.086,.04],[s*.165,.121,.04])
 wire(head,hair,.014,[s*.09,.109,.44],[s*.21,.143,.4],[s*.32,.113,.34])
 let lens=bone(head,s*.213,-.106,.478);lens.rotation.y=s*.32
 let ring=mesh(lens,new T.TorusGeometry(.194,.014,10,64),0xd8343f,0,0,0,0);ring.scale.y=.866
 wire(lens,white,.005,[s*.144,.11,.014],[s*.17,.083,.014],[s*.186,.05,.014])
 wire(head,0xd8343f,.015,[s*.39,-.056,.43],[s*.474,-.037,.26],[s*.48,-.02,0])
 for(let i=0;i<3;i++)wire(head,0xf38b8c,.005,[s*(.22+i*.024),-.294,.39-i*.014],[s*(.23+i*.024),-.259,.39-i*.014])
 oval(head,skin,s*.455,-.136,0,.071,.11,.065)
 for(let i=0;i<3;i++){
 let x=s*(.4+i*.045)
 form(head,i==1?0x50344c:hair,[[-.47+i*.06,.001,.001,x+s*.065,.18],[-.19,.049,.072,x+s*.048,.24-i*.1],[.14,.074,.1,x,.28-i*.09],[.43,.09,.11,x*.79,.19],[.62,.001,.001,x*.27,.07]],.005)}

}
wire(head,ink,.013,[-.04,-.081,.536],[0,-.069,.538],[.04,-.081,.536])
mouth=oval(head,0x843453,0,-.357,.397,.065,.028,.009,0)
oval(head,0xf59988,0,-.233,.427,.012,.009,.006,0)
for(let i=-4;i<=4;i++){
 let x=i*.096,z=.49-x*x*.93
 form(head,i%3?hair:0x4b3147,[[.045+.105*Math.abs(Math.sin(i*2)),.001,.001,x-.074,z],[.235,.074,.049,x,z],[.409,.119,.078,x+.055,z-.062],[.56,.116,.067,x*.8+.06,z-.19],[.66,.018,.025,x*.32,.018]],.004)
 wire(head,0x885668,.009,[x+.003,.32,z+.029],[x+.032,.362,z+.026],[x+.048,.394,z+.017])
}
wire(head,hair,.019,[0,.64,0],[.13,.804,0],[.27,.815,0],[.31,.731,0],[.22,.663,0])
let body=bone(S)
// headphones rest on the collarbone, inside the open jacket
for(const s of [-1,1]){
 let cup=bone(body,s*.36,.02,.24);cup.rotation.set(1.2,0,s*.34)
 oval(cup,ink,0,0,0,.217,.234,.123);oval(cup,0xd8d2e4,0,0,.056,.186,.203,.114)
 mesh(cup,new T.TorusGeometry(.128,.012,10,48),mint,0,0,.146,0);oval(cup,navy,0,0,.152,.108,.108,.021,0)
}
form(body,0xefe8f7,[[-1.59,.31,.215],[-1.48,.46,.29],[-1.38,.42,.26],[-1.24,.461,.283],[-.93,.386,.246],[-.56,.45,.295],[-.21,.563,.315],[0,.539,.262],[.15,.297,.18],[.16,.01,.01]])
for(let s of [-1,1]){
 let leg=bone(S),upper=bone(S),lower=bone(S),hand=bone(S)
 arms.push({s,leg,upper,lower,hand})
 form(leg,navy,[[-2.37,.07,.07],[-2.21,.095,.102],[-1.59,.144,.154],[-1.27,.118,.128],[-1.09,.149,.143],[-.39,.23,.217],[0,.225,.21],[.16,.01,.01]])
 oval(leg,white,0,-2.29,.061,.14,.196,.195)
 form(upper,0xe6def0,[[-.91,.01,.01],[-.87,.137,.14],[-.8,.181,.17],[-.71,.161,.156],[-.6,.19,.18],[-.39,.178,.19],[-.17,.23,.237],[0,.226,.217],[.139,.163,.15],[.19,.01,.01]])
 form(lower,0xe6def0,[[-.76,.11,.1],[-.68,.17,.159],[-.57,.156,.148],[-.48,.184,.165],[-.19,.193,.18],[0,.162,.17],[.107,.11,.11],[.14,.001,.001]])
 for(let j=0;j<3;j++)oval(lower,j==1?mint:navy,0,-.727-j*.048,0,.144,.063,.145,.004)
 oval(hand,skin,0,.089,.093,.149,.083,.194)
 for(let i=-2;i<=2;i++){let thumb=i==-2;let f=oval(hand,skin,s*i*.073,.046,thumb?.16:.304-Math.abs(i)*.029,thumb?.048:.036,.044,thumb?.136:.154-i*.011,.004);f.rotation.y=s*i*(thumb?.42:.134)}
}
function align(a,p,q){a.position.copy(p);a.quaternion.setFromUnitVectors(V(0,-1,0),q.clone().sub(p).normalize())}
function pose(d,x,w,t){
 let y=1.65-.82*d,base=V(x,y,0),end=V(0,.21,-Math.sqrt(3.83**2-(y-.21)**2-x*x))
 align(body,base,end)
 let hip=base.clone().lerp(end,1.49/3.83)
 for(let {s,leg,upper,lower,hand} of arms){
 let offset=V(s*.19,0,0);align(leg,hip.clone().add(offset),end.clone().add(offset))
 let a=base.clone().add(V(s*.516,0,0)),b=V(s*(.99+.32*w),.126,.165)
 hand.position.set(b.x,0,b.z)
 let axis=b.clone().sub(a),pole=V(s,0,-1.45).projectOnPlane(axis).normalize()
 let elbow=a.clone().lerp(b,.5).addScaledVector(pole,Math.sqrt(Math.max(0,.857**2-axis.lengthSq()/4)))
 align(upper,a,elbow);align(lower,elbow,b)
 }
 head.position.set(x*1.14,y+.103,.48);head.rotation.set(-.14+.26*d,x*.39,-x*.28)
 tail.rotation.z=.12*Math.sin(t*7)-d*.21;tail.rotation.y=.27*Math.sin(t*7)
 for(let e of eyes)e.scale.y=1-.96*Math.pow(Math.max(0,Math.sin(t*7-1.57)*(x<-.2?1:0)),90)
 mouth.scale.y=.48+d*.96
 if(!offline)R.render(S,C)
}
const c=document.querySelector('canvas'),g=c.getContext('2d'),pink='#ff348e',cyan='#39f6ff',colors=[pink,'#d7ff70',cyan]
window.test=(d,x,w)=>{g.fillStyle='#594276';g.fillRect(0,0,1080,1920);pose(d,x,w,0);g.drawImage(R.domElement,0,1000);return c.toDataURL('image/jpeg',.92).split(',')[1]}
const notes=await (await fetch('beatmap.json')).json(),ease=gsap.parseEase('sine.inOut'),clamp=x=>Math.max(0,Math.min(x,1))
function actor(f){
 let d=0,x=0,w=0
 for(let n of notes){
 let delta=Math.max(n.frame-f,f-n.frame-n.hold,0),v=ease(clamp(1-delta/25))
 d+=v;if(n.lane<3)x+=v*(n.lane-1)*.369
 else w=ease(clamp((37-delta)/15))
 }
 pose(d,x,w,f/60)
}
window.actor=f=>{actor(f);return R.domElement.toDataURL('image/png').split(',')[1]}
window.cycle=(lane,j)=>{
 const d=ease(clamp(1-Math.abs(j)/25)),w=lane===3?ease(clamp((37-Math.abs(j))/15)):0
 pose(d,lane===3?0:d*(lane-1)*.369,w,(j+25)/50*Math.PI*2/7)
 return R.domElement.toDataURL().split(',')[1]
}
window.model=async()=>{
 const {GLTFExporter}=await import('./node_modules/three/examples/jsm/exporters/GLTFExporter.js')
 offline=true
 let items=[],tracks=[],times=[]
 S.traverse(o=>{if(o.isBone||o===mouth){
 o.name='Joint_'+items.length;items.push({o,p:[],r:[],s:[]})}})
 for(let i=0;i<1800;i++){
 actor(i);times.push(i/60)
 for(let {o,p,r,s} of items){p.push(...o.position.toArray());r.push(...o.quaternion.toArray());s.push(...o.scale.toArray())}
 }
 for(let {o,p,r,s} of items){
 tracks.push(new T.VectorKeyframeTrack(o.name+'.position',times,p),new T.QuaternionKeyframeTrack(o.name+'.quaternion',times,r),new T.VectorKeyframeTrack(o.name+'.scale',times,s))
 }
 const clip=new T.AnimationClip('Push-up mix',30,tracks),revert=[]
 S.traverse(o=>{if(o.isMesh&&o.material.isShaderMaterial){let mat=o.material;revert.push(()=>o.material=mat);o.material=new T.MeshStandardMaterial({color:mat.uniforms.col.value,roughness:.84});for(const child of o.children)if(child.isMesh){child.visible=false;revert.push(()=>child.visible=true)}}})
 const data=await new GLTFExporter().parseAsync(S,{binary:true,animations:[clip]})
 revert.forEach(fn=>fn());offline=false
 return await new Promise(resolve=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([data]))})
}
if(!location.search.includes('bake')){
 const {design}=await import('./art.mjs')
 const draw=design(g,notes,()=>c.cloneNode(false))
 function frame(f){actor(f);draw(f,R.domElement)}
 frame(0)
 const ctx=new AudioContext(),audio=fetch('track.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
 let running=false
 c.style.cursor='pointer';c.title='Click to play'
 c.onclick=async()=>{
 if(running)return
 running=true;await ctx.resume()
 const source=ctx.createBufferSource();source.buffer=await audio;source.connect(ctx.destination)
 const start=ctx.currentTime+.08;source.start(start)
 function tick(){let f=Math.max(0,Math.floor((ctx.currentTime-start)*60));frame(Math.min(f,1799));if(f<1800)requestAnimationFrame(tick);else running=false}
 tick()
 }
}

import {design} from './art.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
import {once} from 'node:events'
const canvas=()=>createCanvas(1080,1920),c=canvas(),g=c.getContext('2d'),notes=JSON.parse(fs.readFileSync('beatmap.json')),draw=design(g,notes,canvas)
const cache=new Map()
for(let f=0;f<1800;f++){
 let lane=1,j=-25
 for(let n of notes){
 let k=f<n.frame?f-n.frame:Math.max(0,f-n.frame-n.hold)
 if(Math.abs(k)<=25){lane=n.lane;j=lane===3?Math.round(k*37/25):k;if(lane===3)break}
 }
 let path='poses/'+lane+'_'+j+'.png'
 if(process.argv[2]){draw(+process.argv[2],await loadImage('poses/3_0.png'));fs.writeFileSync('/tmp/look.jpg',c.toBuffer('image/jpeg',95));break}
 while(!fs.existsSync(path)||fs.statSync(path).size<1000)await new Promise(r=>setTimeout(r,300))
 if(!cache.has(path))cache.set(path,await loadImage(path))
 draw(f,cache.get(path))
 if(f%100===0)console.error(f,Date.now())
 if(!process.stdout.write(c.data()))await once(process.stdout,'drain')
}

// Makes web/map/land.js and web/map/south.js, the coastlines on the paper map, from Natural Earth (public domain).
// Needs: npm install --no-save world-atlas topojson-client. Run it from the project folder.
const t=require('topojson-client'),w=require('world-atlas/land-110m.json');
const f=t.feature(w,w.objects.land);
// 1200 wide, lon -170..190, lat 82..-58
const X=l=>((l+170)/360*1200), Y=a=>((82-a)/140*600);
let d='';const polys=[];
for(const g of f.features){const gs=g.geometry.type=='Polygon'?[g.geometry.coordinates]:g.geometry.coordinates;for(const p of gs)polys.push(p)}
let n=0;
for(const p of polys){if(p[0].some(c=>c[0]>0)||p[0].every(c=>c[0]<-168))p.forEach(r=>r.forEach(c=>{if(c[0]<-168)c[0]+=360}));for(const r of p){let area=0;for(let i=0;i<r.length-1;i++)area+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];
 if(Math.abs(area)/2<3)continue; if(r.every(c=>c[1]<-58))continue;
 let last='',s='';r.forEach((c,i)=>{const q=Math.round(X(c[0]))+' '+Math.round(Y(Math.max(-62,c[1])));if(q!==last){s+=(s?'L':'M')+q;n++}last=q});d+=s+'Z'}}
// Antarctica from above, with the pole at 0 0, 60 south at 100 from it, and Greenwich up
let south='';
for(const p of polys)for(const r of p){if(!r.every(c=>c[1]<-60))continue;
 const pts=[];for(const [l,a] of r){if(a<-89)continue;const m=(90+a)/30*100,q=[Math.sin(l*Math.PI/180)*m,-Math.cos(l*Math.PI/180)*m],b=pts[pts.length-1];if(!b||Math.hypot(q[0]-b[0],q[1]-b[1])>1.8)pts.push(q)}
 if(pts.length>4)south+='M'+pts.map(q=>q.map(Math.round).join(' ')).join('L')+'Z'}
const {writeFileSync}=require('fs');
writeFileSync('web/map/land.js','// World coastline, simplified from Natural Earth (public domain).\nexport const LAND='+JSON.stringify(d)+';\n');
// a file of its own, so that a browser that still has the older land.js can open the new map
writeFileSync('web/map/south.js','// Antarctica from above, simplified from Natural Earth (public domain). The pole is 0 0, 60 south is 100 from it, and Greenwich is up.\nexport const SOUTH='+JSON.stringify(south)+';\n');
console.log(d.length,n,south.length)

// Makes web/map/land.js, the coastlines on the paper map, from Natural Earth (public domain).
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
require('fs').writeFileSync('web/map/land.js','// World coastline, simplified from Natural Earth (public domain).\nexport const LAND='+JSON.stringify(d)+';\n');
console.log(d.length,n)

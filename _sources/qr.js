/* Petit générateur de QR code (mode octets, correction M), d'après l'algorithme de référence de Nayuki (MIT).
   qrMatrix(texte) renvoie une grille de booléens ; qrSVG(texte) renvoie une image SVG. */
function qrMatrix(text,forceMask){
  const data=[...new TextEncoder().encode(text)];
  const ECC=[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
  const NB=[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
  const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
  const dcw=v=>Math.floor(raw(v)/8)-ECC[v]*NB[v];
  let ver=1;for(;ver<=40;ver++){if(4+(ver<10?8:16)+8*data.length<=dcw(ver)*8)break}
  if(ver>40)throw new Error('Texte trop long pour un QR code');
  const bits=[];const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};
  put(4,4);put(data.length,ver<10?8:16);data.forEach(b=>put(b,8));
  const cap=dcw(ver)*8;put(0,Math.min(4,cap-bits.length));put(0,(8-bits.length%8)%8);
  for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)put(p,8);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255};
  const deg=ECC[ver],div=Array(deg).fill(0);div[deg-1]=1;let root=1;
  for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){div[j]=mul(div[j],root);if(j+1<deg)div[j]^=div[j+1]}root=mul(root,2)}
  const rem=d=>{const r=Array(deg).fill(0);for(const b of d){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=mul(c,f))}return r};
  const nb=NB[ver],rc=Math.floor(raw(ver)/8),ns=nb-rc%nb,sl=Math.floor(rc/nb),blocks=[];
  for(let i=0,k=0;i<nb;i++){const d=cw.slice(k,k+sl-deg+(i<ns?0:1));k+=d.length;const e=rem(d);if(i<ns)d.push(0);blocks.push(d.concat(e))}
  const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-deg||j>=ns)all.push(b[i])});
  const N=ver*4+17,M=[...Array(N)].map(()=>Array(N).fill(false)),F=[...Array(N)].map(()=>Array(N).fill(false));
  const set=(x,y,v)=>{M[y][x]=v;F[y][x]=true};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  for(const [cx,cy] of [[3,3],[N-4,3],[3,N-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<N&&y>=0&&y<N)set(x,y,d!==2&&d!==4)}
  if(ver>1){const na=Math.floor(ver/7)+2,st=Math.floor((ver*8+na*3+5)/(na*4-4))*2,ps=[6];for(let p=N-7;ps.length<na;p-=st)ps.splice(1,0,p);
    ps.forEach((x,i)=>ps.forEach((y,j)=>{if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}))}
  const fmt=m=>{const d=(0<<3)|m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,true)};
  fmt(0);
  if(ver>=7){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(ver<<12)|r;for(let i=0;i<18;i++){const v=((b>>>i)&1)===1,a=N-11+i%3,c=Math.floor(i/3);set(a,c,v);set(c,a,v)}}
  let i=0;for(let r=N-1;r>=1;r-=2){if(r===6)r=5;for(let v=0;v<N;v++)for(let j=0;j<2;j++){const x=r-j,up=((r+1)&2)===0,y=up?N-1-v:v;if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)===1;i++}}}
  const MK=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&MK[m](x,y))M[y][x]=!M[y][x]};
  const pen=()=>{let p=0;const line=g=>{for(let a=0;a<N;a++){let run=1;for(let b=1;b<=N;b++){if(b<N&&g(a,b)===g(a,b-1))run++;else{if(run>=5)p+=run-2;run=1}}}};
    line((a,b)=>M[a][b]);line((a,b)=>M[b][a]);
    for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    const pat=[true,false,true,true,true,false,true];const chk=g=>{for(let a=0;a<N;a++)for(let b=0;b+7<=N;b++){if(pat.every((v,k)=>g(a,b+k)===v)){const l=b-4>=0&&[1,2,3,4].every(k=>!g(a,b-k)),r=b+11<=N&&[7,8,9,10].every(k=>!g(a,b+k));if(l||r||b-4<0||b+11>N)p+=40}}};
    chk((a,b)=>M[a][b]);chk((a,b)=>M[b][a]);
    let dark=0;M.forEach(r=>r.forEach(v=>{if(v)dark++}));p+=Math.floor(Math.abs(dark*20-N*N*10)/(N*N))*10;return p};
  let best=forceMask??-1;
  if(best<0){let bp=Infinity;for(let m=0;m<8;m++){apply(m);fmt(m);const q=pen();if(q<bp){bp=q;best=m}apply(m)}}
  apply(best);fmt(best);return M;
}
function qrSVG(text,px=8){const M=qrMatrix(text),n=M.length,q=4;let d='';M.forEach((r,y)=>r.forEach((v,x)=>{if(v)d+=`M${x+q} ${y+q}h1v1h-1z`}));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+2*q} ${n+2*q}" width="${(n+2*q)*px}" height="${(n+2*q)*px}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
if(typeof module!=='undefined')module.exports={qrMatrix,qrSVG};

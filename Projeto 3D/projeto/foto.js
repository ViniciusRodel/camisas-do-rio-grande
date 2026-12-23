// Le a foto de uma camisa pronta (frente e costas lado a lado) e acha o contorno de cada uma.
const FOTO=(()=>{
const LADO_MAX=900;
// 1 = camisa, 0 = fundo
const mascara=(d,w,h,leve)=>{
 const n=w*h,m=new Uint8Array(n).fill(1),L=i=>[d[i*4],d[i*4+1],d[i*4+2]];
 let vazio=0;for(let i=0;i<n;i++)if(d[i*4+3]<40)vazio++;
 if(vazio>n*.08){for(let i=0;i<n;i++)m[i]=d[i*4+3]>=128?1:0;return m}
 // cores mais comuns na borda da imagem
 const bd=[];for(let x=0;x<w;x++)for(const y of[0,1,2,3,4,5,h-6,h-5,h-4,h-3,h-2,h-1])bd.push(y*w+x);for(let y=0;y<h;y++)for(const x of[0,1,2,3,4,5,w-6,w-5,w-4,w-3,w-2,w-1])bd.push(y*w+x);
 const H={};for(const i of bd){const[r,g,b]=L(i),k=(r>>4)+','+(g>>4)+','+(b>>4);const q=H[k]||(H[k]=[0,0,0,0]);q[0]++;q[1]+=r;q[2]+=g;q[3]+=b}
 const C=Object.values(H).filter(q=>q[0]>bd.length*.02).map(q=>[q[1]/q[0],q[2]/q[0],q[3]/q[0],q[0]]).sort((a,b)=>b[3]-a[3]).slice(0,8);
 const neutro=C.every(c=>Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])<14&&c[0]>170),lu=C.map(c=>c[0]);
 if(neutro&&C.length>1&&Math.max(...lu)-Math.min(...lu)>8){// xadrez de "fundo transparente": fundo e onde os dois tons se alternam
  const hi=C.reduce((a,c)=>c[0]>a[0]?c:a)[0],lo=C.reduce((a,c)=>c[0]<a[0]?c:a)[0],fx=(hi-lo)*.32,I=()=>new Int32Array((w+1)*(h+1)),A=I(),B=I(),TH=I(),TV=I(),z=new Int8Array(n);
  for(let i=0;i<n;i++){const[r,g,b]=L(i);z[i]=Math.max(r,g,b)-Math.min(r,g,b)<14?(r>hi-fx?1:r<lo+fx&&r>lo-16?-1:r>=lo?0:2):2}
  // tamanho do quadradinho, medido na borda da imagem
  const cor=[];for(const y of[2,3,4,h-4,h-3]){let c=0;let u=0;for(let x=0;x<w;x++){const q=z[y*w+x];if(q==1||q==-1){if(u*q<0)c++;u=q}}cor.push(c/w)}const dens=cor.sort((a,b)=>a-b)[2];
  const col=new Int8Array(w);for(let y=0;y<h;y++)for(let x=0,a=0,b=0,e=0,v=0,u=0;x<w;x++){const q=z[y*w+x];if(q==1)a++;else if(q==-1)b++;if(q==2){u=0;col[x]=0}else if(q){if(u*q<0)e++;u=q;if(col[x]*q<0)v++;col[x]=q}TH[(y+1)*(w+1)+x+1]=TH[y*(w+1)+x+1]+e;TV[(y+1)*(w+1)+x+1]=TV[y*(w+1)+x+1]+v;A[(y+1)*(w+1)+x+1]=A[y*(w+1)+x+1]+a;B[(y+1)*(w+1)+x+1]=B[y*(w+1)+x+1]+b}
  const R=Math.max(5,Math.round(w/110)),S=(T,x0,y0,x1,y1)=>T[y1*(w+1)+x1]-T[y0*(w+1)+x1]-T[y1*(w+1)+x0]+T[y0*(w+1)+x0],f=new Uint8Array(n),NQ=I();for(let y=0;y<h;y++)for(let x=0,a=0;x<w;x++){if(z[y*w+x]==2)a++;NQ[(y+1)*(w+1)+x+1]=NQ[y*(w+1)+x+1]+a}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const x0=Math.max(0,x-R),x1=Math.min(w,x+R+1),y0=Math.max(0,y-R),y1=Math.min(h,y+R+1),t=(x1-x0)*(y1-y0),a=S(A,x0,y0,x1,y1)/t,b=S(B,x0,y0,x1,y1)/t;f[y*w+x]=a>.15&&b>.15&&S(NQ,x0,y0,x1,y1)/t<.14&&S(TH,x0,y0,x1,y1)/t>dens*.55&&S(TV,x0,y0,x1,y1)/t>dens*.55?1:0}
  // devolve a margem comida pela janela
  const F=new Int32Array((w+1)*(h+1));for(let y=0;y<h;y++)for(let x=0,a=0;x<w;x++){a+=f[y*w+x];F[(y+1)*(w+1)+x+1]=F[y*(w+1)+x+1]+a}
  const q=R>>1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const x0=Math.max(0,x-q),x1=Math.min(w,x+q+1),y0=Math.max(0,y-q),y1=Math.min(h,y+q+1);m[y*w+x]=S(F,x0,y0,x1,y1)>0?0:1}
  // barras lisas ao lado do xadrez tambem sao fundo
  {const p=[],igual=(i,j)=>Math.abs(d[i*4]-d[j*4])+Math.abs(d[i*4+1]-d[j*4+1])+Math.abs(d[i*4+2]-d[j*4+2])<=2;for(const i of bd)if(m[i]){m[i]=0;p.push(i)}while(p.length){const i=p.pop(),x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&m[j]&&igual(i,j)){m[j]=0;p.push(j)}}}
  m.xadrez=true;return m}
 // fundo liso ou em degrade: espalha a partir da borda
 const pil=[],per=i=>{const c=L(i);let k=1e9;for(const q of C){const e=Math.abs(c[0]-q[0])+Math.abs(c[1]-q[1])+Math.abs(c[2]-q[2]);if(e<k)k=e}return k};
 for(const i of bd)if(m[i]&&per(i)<60){m[i]=0;pil.push(i)}
 while(pil.length){const i=pil.pop(),x=i%w,y=(i/w)|0,a=L(i);for(const[X,Y]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!m[j])continue;const b=L(j),p=per(j),g=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);if(leve?p<16||(g<5&&p<36):p<22||(g<9&&p<110)){m[j]=0;pil.push(j)}}}
 return m};
const blocos=(m,w,h)=>{const id=new Int32Array(w*h),R=[];for(let s=0;s<w*h;s++)if(m[s]&&!id[s]){const k=R.length+1,p=[s];id[s]=k;let n=0,x0=w,x1=0,y0=h,y1=0;while(p.length){const i=p.pop(),x=i%w,y=(i/w)|0;n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(x&&m[i-1]&&!id[i-1])id[i-1]=k,p.push(i-1);if(x<w-1&&m[i+1]&&!id[i+1])id[i+1]=k,p.push(i+1);if(y&&m[i-w]&&!id[i-w])id[i-w]=k,p.push(i-w);if(y<h-1&&m[i+w]&&!id[i+w])id[i+w]=k,p.push(i+w)}R.push({k,n,x0,x1,y0,y1})}return{id,R}};
// recorta um bloco numa mascara propria, sem buracos
const alisa=(t,w,h,q)=>{const F=new Int32Array((w+1)*(h+1)),o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0,a=0;x<w;x++){a+=t[y*w+x];F[(y+1)*(w+1)+x+1]=F[y*(w+1)+x+1]+a}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const x0=Math.max(0,x-q),x1=Math.min(w,x+q+1),y0=Math.max(0,y-q),y1=Math.min(h,y+q+1);o[y*w+x]=2*(F[y1*(w+1)+x1]-F[y0*(w+1)+x1]-F[y1*(w+1)+x0]+F[y0*(w+1)+x0])>(2*q+1)**2?1:0}return o};
const conta=(t,w,h,q,f)=>{const F=new Int32Array((w+1)*(h+1)),o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0,a=0;x<w;x++){a+=t[y*w+x];F[(y+1)*(w+1)+x+1]=F[y*(w+1)+x+1]+a}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const x0=Math.max(0,x-q),x1=Math.min(w,x+q+1),y0=Math.max(0,y-q),y1=Math.min(h,y+q+1);o[y*w+x]=f(F[y1*(w+1)+x1]-F[y0*(w+1)+x1]-F[y1*(w+1)+x0]+F[y0*(w+1)+x0],(x1-x0)*(y1-y0))?1:0}return o};
const ERO=3;
const isola=(id,k,w,h,xa,xb,q,m)=>{let t=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=xa;x<=xb;x++)if(id[y*w+x]==k)t[y*w+x]=1;t=conta(t,w,h,ERO,n=>n>0);for(let i=0;i<w*h;i++)t[i]&=m[i];t=alisa(t,w,h,q);
 const b=blocos(t,w,h).R.sort((a,b)=>b.n-a.n)[0],i2=blocos(t,w,h);for(let i=0;i<w*h;i++)t[i]=i2.id[i]==b.k?1:0;
 const v=new Uint8Array(w*h),p=[];const poe=i=>{if(!t[i]&&!v[i]){v[i]=1;p.push(i)}};for(let x=0;x<w;x++)poe(x),poe((h-1)*w+x);for(let y=0;y<h;y++)poe(y*w),poe(y*w+w-1);
 while(p.length){const i=p.pop(),x=i%w;if(x)poe(i-1);if(x<w-1)poe(i+1);if(i>=w)poe(i-w);if(i<w*(h-1))poe(i+w)}for(let i=0;i<w*h;i++)t[i]=v[i]?0:1;return{m:t,...b}};
const contorno=(m,w,h,s)=>{// Moore, sentido horario
 const V=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],M=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x],P=[];let x=s%w,y=(s/w)|0,d=7;const sx=x,sy=y;for(let n=0;n<w*h;n++){P.push([x,y]);let ok=false;for(let q=0;q<8;q++){const e=(d+5+q)%8,X=x+V[e][0],Y=y+V[e][1];if(M(X,Y)){x=X;y=Y;d=e;ok=true;break}}if(!ok||(x==sx&&y==sy&&P.length>2))break}return P};
// pontos de referencia da camisa: gola, punhos, axilas e barra
const pontos=(o,w,h)=>{const{m,x0,x1,y0,y1}=o,A=y1-y0,run=(y,c)=>{if(!m[y*w+c])return null;let l=c,r=c;while(l>0&&m[y*w+l-1])l--;while(r<w-1&&m[y*w+r+1])r++;return[l,r]};
 let cx=(x0+x1)>>1,s=0,n=0;for(let y=y0+(A*.72|0);y<y0+A*.9;y++){const r=run(y,cx);if(r){s+=(r[0]+r[1])/2;n++}}if(!n)return null;cx=Math.round(s/n);
 let y=y0+(A*.8|0),u=run(y,cx),aL=null,aR=null;if(!u)return null;const pul=(x1-x0)*.035;let l=u[0],r=u[1];
 for(;y>y0+A*.12&&(!aL||!aR);y--){const v=run(y,cx);if(!v)break;if(!aL){if(l-v[0]>pul)aL=[l,y+1];else l=v[0]}if(!aR){if(v[1]-r>pul)aR=[r,y+1];else r=v[1]}}
 if(!aL||!aR)return null;const W=aR[0]-aL[0];
 const ach=(f,g)=>{let k=-1e9,q=null;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(m[y*w+x]&&f(x,y)){const v=g(x,y);if(v>k){k=v;q=[x,y]}}return q};
 const P={aL,aR,pL:ach((x)=>x<aL[0],(x,y)=>-x+.12*y),qL:ach((x,y)=>x<aL[0]-W*.03&&y<aL[1]+A*.16,(x,y)=>y+.15*x),pR:ach((x)=>x>aR[0],(x,y)=>x+.12*y),qR:ach((x,y)=>x>aR[0]+W*.03&&y<aR[1]+A*.16,(x,y)=>y-.15*x),bL:ach((x,y)=>x<cx&&y>aL[1],(x,y)=>y-x),bR:ach((x,y)=>x>cx&&y>aR[1],(x,y)=>y+x)};
 const topo=x=>{x=Math.round(x);for(let y=y0;y<=y1;y++)if(m[y*w+x])return[x,y];return null};P.nL=topo(cx-.27*W);P.nR=topo(cx+.27*W);if(Object.values(P).some(v=>!v))return null;P.cx=cx;P.W=W;return P};
const SEG=[['nL','nR',14],['nR','pR',22],['pR','qR',6],['qR','aR',7],['aR','bR',16],['bR','bL',14],['bL','aL',16],['aL','qL',7],['qL','pL',6],['pL','nL',22]];
// amostra o contorno entre os pontos de referencia, sempre na mesma quantidade e ordem
const amostra=(o,w,h)=>{const P=pontos(o,w,h);if(!P){if(window.DEP)console.log('sem pontos',o.x0,o.x1,o.y0,o.y1);return null}let s=-1;for(let i=0;i<w*h&&s<0;i++)if(o.m[i])s=i;const c=contorno(o.m,w,h,s),N=c.length,perto=p=>{let k=1e9,q=0;c.forEach((a,i)=>{const e=(a[0]-p[0])**2+(a[1]-p[1])**2;if(e<k){k=e;q=i}});return q},I={};for(const k in P)if(Array.isArray(P[k]))I[k]=perto(P[k]);
 const S=[];let volta=0;for(const[a,b,n]of SEG){let i=I[a],t=(I[b]-i+N)%N;volta+=t;const ac=[0];for(let q=1;q<=t;q++){const A=c[(i+q-1)%N],B=c[(i+q)%N];ac.push(ac[q-1]+Math.hypot(A[0]-B[0],A[1]-B[1]))}for(let k=0;k<n;k++){const z=ac[t]*k/n;let q=0;while(q<t&&ac[q+1]<z)q++;S.push(c[(i+q)%N].slice())}}
 if(volta>N*1.05){if(window.DEP)console.log('ordem',JSON.stringify(I),N,JSON.stringify(P));return null}
 const g=S.map((p,i)=>{const n=S.length,a=S[(i+n-1)%n],b=S[(i+1)%n];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const q=Math.hypot(nx,ny)||1;return[p[0]+nx/q*o.recuo,p[1]+ny/q*o.recuo]});
 return{p:g,P}};
const acha=(d,w,h,recuo=2,leve=false)=>{const m=mascara(d,w,h,leve),q0=m.xadrez?Math.round(w/130):2,{id,R}=blocos(conta(m,w,h,ERO,(n,a)=>n==a),w,h),g=R.filter(b=>b.n>w*h*.03&&b.n/((b.x1-b.x0+1)*(b.y1-b.y0+1))<.93).sort((a,b)=>b.n-a.n),out=[];
 for(const b of g){if((b.x1-b.x0)>1.45*(b.y1-b.y0)){const v=[];for(let x=b.x0;x<=b.x1;x++){let n=0;for(let y=b.y0;y<=b.y1;y++)if(id[y*w+x]==b.k)n++;v.push(n)}let k=1e9,q=0;const l=v.length;for(let i=l*.38|0;i<l*.62;i++)if(v[i]<k||(v[i]==k&&Math.abs(i-l/2)<Math.abs(q-l/2))){k=v[i];q=i}out.push(isola(id,b.k,w,h,b.x0,b.x0+q-1,q0,m),isola(id,b.k,w,h,b.x0+q+1,b.x1,q0,m))}else out.push(isola(id,b.k,w,h,b.x0,b.x1,q0,m))}
 const a=out.filter(b=>b.n>out.reduce((q,e)=>Math.max(q,e.n),0)*.55).map(b=>{b.recuo=recuo+(m.xadrez?2:0);return{...b,c:amostra(b,w,h)}}).sort((a,b)=>a.x0-b.x0);return{mask:m,w,h,camisas:a}};
// deformacao suave (thin plate spline) que leva os pontos A nos pontos B
const tps=(A,B)=>{const n=A.length,N=n+3,M=[],U=r=>r?r*Math.log(r):0;for(let i=0;i<n;i++){const l=new Float64Array(N+2);for(let j=0;j<n;j++)l[j]=U((A[i][0]-A[j][0])**2+(A[i][1]-A[j][1])**2);l[i]+=1e-3;l[n]=1;l[n+1]=A[i][0];l[n+2]=A[i][1];l[N]=B[i][0];l[N+1]=B[i][1];M.push(l)}for(let k=0;k<3;k++){const l=new Float64Array(N+2);for(let j=0;j<n;j++)l[j]=k?A[j][k-1]:1;M.push(l)}
 for(let i=0;i<N;i++){let p=i;for(let j=i+1;j<N;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];for(let j=0;j<N;j++)if(j!=i){const f=M[j][i]/M[i][i];if(f)for(let k=i;k<N+2;k++)M[j][k]-=f*M[i][k]}}
 const X=M.map((l,i)=>[l[N]/l[i],l[N+1]/l[i]]);return(x,y)=>{let a=X[n][0]+X[n+1][0]*x+X[n+2][0]*y,b=X[n][1]+X[n+1][1]*x+X[n+2][1]*y;for(let j=0;j<n;j++){const u=U((x-A[j][0])**2+(y-A[j][1])**2);a+=X[j][0]*u;b+=X[j][1]*u}return[a,b]}};
const sobra=(A,B)=>{const n=A.length,a=A.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]),b=B.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]);let e=0;for(const k of[0,1]){let u=0,v=0;A.forEach((p,i)=>{u+=(p[k]-a[k])*(B[i][k]-b[k]);v+=(p[k]-a[k])**2});const f=u/v;A.forEach((p,i)=>e+=((p[k]-a[k])*f-(B[i][k]-b[k]))**2)}let q=0;B.forEach(p=>q+=(p[0]-b[0])**2+(p[1]-b[1])**2);return e/q};
const dados=im=>{const e=Math.min(1,LADO_MAX/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*e);c.height=Math.round(im.height*e);const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);return x.getImageData(0,0,c.width,c.height)};
const limpa=(im,D,cs,rec=3)=>{const w=D.width,h=D.height,n=w*h,u=new Uint8Array(n);for(const c of cs){const e=conta(c.m,w,h,rec,(q,a)=>q==a);for(let i=0;i<n;i++)u[i]|=e[i]}
 const X=new Int32Array(n).fill(-1);for(let i=0;i<n;i++)if(u[i])X[i]=i;const ds=(i,j)=>{const x=i%w-j%w,y=((i/w)|0)-((j/w)|0);return x*x+y*y},t=(i,j)=>{if(X[j]>=0&&(X[i]<0||ds(i,X[j])<ds(i,X[i])))X[i]=X[j]};
 for(let y=0;y<h;y++){for(let x=0;x<w;x++){const i=y*w+x;if(x)t(i,i-1);if(y){t(i,i-w);if(x)t(i,i-w-1);if(x<w-1)t(i,i-w+1)}}for(let x=w-2;x>=0;x--)t(y*w+x,y*w+x+1)}
 for(let y=h-1;y>=0;y--){for(let x=w-1;x>=0;x--){const i=y*w+x;if(x<w-1)t(i,i+1);if(y<h-1){t(i,i+w);if(x)t(i,i+w-1);if(x<w-1)t(i,i+w+1)}}for(let x=1;x<w;x++)t(y*w+x,y*w+x-1)}
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},A=mk(),B=mk(),a=new ImageData(w,h),b=new ImageData(w,h),s=D.data;for(let i=0;i<n;i++){const k=Math.max(0,X[i])*4;for(let q=0;q<3;q++)a.data[i*4+q]=s[k+q];a.data[i*4+3]=255;b.data[i*4+3]=u[i]?255:0}A.getContext('2d').putImageData(a,0,0);B.getContext('2d').putImageData(b,0,0);
 const W=im.width,H=im.height,o=document.createElement('canvas'),f=document.createElement('canvas');o.width=f.width=W;o.height=f.height=H;const x=o.getContext('2d'),y=f.getContext('2d');x.imageSmoothingQuality=y.imageSmoothingQuality='high';y.drawImage(im,0,0);y.globalCompositeOperation='destination-in';y.drawImage(B,0,0,W,H);x.drawImage(A,0,0,W,H);x.drawImage(f,0,0);return o};
return{limpa,acha,tps,sobra,dados}})();

{
document.title='Camisas do '+CLUBE.nome;document.getElementById('rodape').innerHTML=CLUBE.rodape;document.getElementById('clube').textContent=CLUBE.frase;
// estampas do time em um arquivo so: tamanho do indice, indice e as imagens em seguida
const EST=k=>`tex/${k}.webp`;
const NOTAS=Array.isArray(CAMISAS[0].s);
const $=i=>document.getElementById(i),EIXO=['Originalidade','Identidade','Uso no dia a dia','Fabricação'],med=c=>c.s.reduce((a,b)=>a+b)/4,br=v=>v.toFixed(2).replace('.',',');
if(NOTAS)$('tb').innerHTML=CAMISAS.filter(c=>Array.isArray(c.s)).sort((a,b)=>med(b)-med(a)).map(c=>`<tr><td>${c.n}<small>${c.clube}</small></td>${c.s.map(v=>`<td>${v}</td>`).join('')}<td>${br(med(c))}</td></tr>`).join('');
$('abas').innerHTML=[...new Set(CAMISAS.map(c=>c.clube))].map(k=>`<div><h2>Escolha a camisa</h2><div>${CAMISAS.map((c,i)=>c.clube==k?`<button id="aba-${c.id}" data-i="${i}"><img src="img/${c.id}.webp" alt="" width="104" height="104" loading="lazy">${c.g||c.n}</button>`:'').join('')}</div></div>`).join('');
if(NOTAS)$('notas').innerHTML=EIXO.map((e,i)=>`<div class="nota"><span>${e}</span><i><b id="b${i}"></b></i><span id="v${i}"></span></div>`).join('');
CAMISAS.forEach(c=>{if(c.vars){const{vars,...b}=c;c.vars=[b,...vars.map(v=>({...b,...v}))];c.sel=0}});const real=i=>CAMISAS[i].vars?CAMISAS[i].vars[CAMISAS[i].sel]:CAMISAS[i];
const CHAMA=decodeURIComponent(location.hash.slice(1));let at=Math.max(0,CAMISAS.findIndex(c=>(c.vars||[c]).some((v,k)=>v.id==CHAMA&&(c.vars&&(c.sel=k),true)))),troca=()=>{};const LADO={f:'Frente',b:'Costas'},IMG=c=>`img/${c.id}.webp`;
const mostra=i=>{at=i;const c=real(i),V=CAMISAS[i].vars,r=document.documentElement.style;r.setProperty('--bg',c.bg);r.setProperty('--ink',c.ink);
 if(c.id!=location.hash.slice(1)&&(location.hash||i||CAMISAS[i].sel))history.replaceState(null,'','#'+c.id);$('nome').textContent=c.n;$('hist').textContent=c.h;$('porque').textContent=c.p||'';if(NOTAS)$('notas').hidden=!Array.isArray(c.s);if(Array.isArray(c.s))c.s.forEach((v,k)=>{$('b'+k).style.width=v*10+'%';$('v'+k).textContent=v});
 document.querySelectorAll('#abas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==i));$('aviso').textContent='';$('capa').src=IMG(c);$('capa').style.opacity=1;$('vars').innerHTML=V?V.map((v,k)=>`<button id="v-${v.id}" data-k="${k}" aria-pressed="${k==CAMISAS[i].sel}"><i style="background:${v.cor}"></i>${v.v}</button>`).join(''):'';$('vars').hidden=!V;document.querySelector('#aba-'+CAMISAS[i].id+' img').src=IMG(c);troca(c)};
$('vars').onclick=e=>{const b=e.target.closest('button');if(b){const id=b.id;CAMISAS[at].sel=+b.dataset.k;mostra(at);$(id).focus({preventScroll:true})}};
$('abas').onclick=e=>{const b=e.target.closest('button');if(b)mostra(+b.dataset.i)};
mostra(at);
const cv=$('cena');let ren;
try{ren=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:!!window.TESTE})}catch(e){$('gira').hidden=true}
if(ren)(async()=>{
 ren.toneMapping=THREE.NoToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
 const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(23,1,1,60);cam.position.set(0,.9,20.6);cam.lookAt(0,-.14,0);
 const est=new THREE.Scene(),cx=(w,h,x,y,z,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);est.add(m)};
 est.background=new THREE.Color(.34,.34,.36);cx(5,6,-6,5,5,5);cx(2,8,7,1,3,2.6);cx(8,1.5,0,-1,9,1.2);cx(12,12,0,-7,0,.2);
 cena.environment=new THREE.PMREMGenerator(ren).fromScene(est,.03).texture;
 const sol=new THREE.DirectionalLight(0xffffff,1.75);sol.position.set(-6,7,9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:2,far:24});sol.shadow.bias=-.002;sol.shadow.normalBias=.05;sol.shadow.radius=5;cena.add(sol);
 const tras=new THREE.DirectionalLight(0xffffff,.55);tras.position.set(6,3,-5);cena.add(tras);
 const LUZ={velha:{s:1.75,t:.55,e:.72,b:.8,h:.12,r:5},nova:CLUBE.novo?{s:1.12,t:.62,e:.84,b:.42,h:.04,r:14,p:.45}:{s:1.12,t:.62,e:.98,b:.42,h:.04,r:14}};const luz=v=>{const q=v?LUZ.velha:LUZ.nova;ren.shadowMap.type=v?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;ren.shadowMap.needsUpdate=true;for(const m of[mF,mB,mG])m.needsUpdate=true;sol.intensity=q.s;sol.shadow.radius=q.r;tras.intensity=q.t;for(const m of[mF,mB,mG]){m.envMapIntensity=q.e;m.specularIntensity=q.p||1;m.sheen=q.h;if(m!=mG)m.bumpScale=q.b}};
 let buf=Uint8Array.from(atob(MALHA),c=>c.charCodeAt(0)).buffer,o=0;const ger=()=>{const[nv,ni]=new Int32Array(buf,o,2);o+=8;const f=k=>{const a=new Float32Array(buf,o,nv*k);o+=nv*k*4;return new THREE.BufferAttribute(a,k)};const g=new THREE.BufferGeometry();g.setAttribute('position',f(3));g.setAttribute('normal',f(3));g.setAttribute('ocl',f(2));g.setAttribute('uv',f(2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf,o,ni),1));o+=ni*4;return g};
 const gF=ger(),gB=ger(),gG=ger();buf=Uint8Array.from(atob(GOLAV),c=>c.charCodeAt(0)).buffer;o=0;const vF=ger(),vG=ger(),vI=ger(),vE=ger();
 // malha do tecido
 const tec=(()=>{const n=64,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n);for(let y=0;y<n;y++)for(let q=0;q<n;q++){const u=q/16,v=y/16+(Math.floor(u)%2)*.5,a=Math.sin(u*Math.PI)**2,b=Math.sin(v*Math.PI)**2,k=255*(.35+.65*a*(.4+.6*b));I.data.set([k,k,k,255],(y*n+q)*4)}x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(86,74);t.anisotropy=8;return t})();
 const mk=(tipo)=>{const u={selo:{value:1},dentro:{value:new THREE.Color()},foto:{value:0}},m=new THREE.MeshPhysicalMaterial({roughness:.8,sheen:.12,sheenRoughness:.5,sheenColor:0xffffff,envMapIntensity:.72,side:2,bumpMap:tipo=='gola'?null:tec,bumpScale:tipo=='gola'?0:.8});m.shadowSide=2;m.userData=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 ocl;varying vec2 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=ocl;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vO;uniform vec3 dentro;uniform float selo;uniform float foto;float ouro;')
   .replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);ouro=smoothstep(.25,.75,(1.-tx.a)*2.);diffuseColor.rgb=tx.rgb;diffuseColor.a=1.;
    if(!gl_FrontFacing&&${tipo=='gola'?'false':'true'}){ouro=0.;diffuseColor.rgb=dentro;${tipo=='costas'?`${CLUBE.selo}`:''}}
    ${tipo=='gola'?'':'if(!gl_FrontFacing&&selo<.5)diffuseColor.rgb=dentro;'}float oc=gl_FrontFacing?vO.x:vO.y;diffuseColor.rgb*=mix(.32,1.,smoothstep(.0,.85,oc));`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.33,ouro);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,ouro*.85));').replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.02,gl_FrontFacing?foto:0.);\n#include <opaque_fragment>').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(0.,.85,ouro);')};
  m.customProgramCacheKey=()=>'camisa-'+tipo;return m};
 const mF=mk('frente'),mB=mk('costas'),mG=mk('gola'),corpo=new THREE.Group();
 const PC=[[gF,mF],[gB,mB],[gG,mG]].map(([g,m])=>{const a=new THREE.Mesh(g,m);a.castShadow=a.receiveShadow=true;corpo.add(a);return a}),ET=[vI,vE].map(g=>{const a=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({roughness:.75,envMapIntensity:.84,specularIntensity:.4,side:2}));a.receiveShadow=true;a.visible=false;corpo.add(a);return a});corpo.visible=false;cena.add(corpo);
 const TX={},SIG={},an=Math.min(8,ren.capabilities.getMaxAnisotropy()),W=4096,H=3548;
 const acha=k=>({sig:'orig',url:EST(k)});
 const carrega=(k,o)=>new Promise((ok,no)=>new THREE.TextureLoader().load(o.url,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=an;ok(t)},undefined,no));
 const tex=k=>{const o=acha(k);if(TX[k]&&SIG[k]==o.sig)return TX[k];const v=TX[k];SIG[k]=o.sig;const p=TX[k]=carrega(k,o);p.then(()=>v&&v.then(t=>setTimeout(()=>t.dispose(),500),()=>{}),()=>{});return p};
 const golaTx=c=>{const e=document.createElement('canvas');e.width=1024;e.height=64;const x=e.getContext('2d'),I=()=>x.getImageData(0,0,1024,64);let y=64;const f=c.gola,h=c.gh||[20,10,10,24],B=[];h.forEach((n,i)=>{for(let q=0;q<n;q++)B.push(i)});f.forEach((k,i)=>{y-=h[i];x.fillStyle=k=='ouro'?'#d6a650':k;x.fillRect(0,y,1024,h[i])});if(c.greca){for(let q=0;q<32;q++){const u=q*32+16;x.fillStyle=c.greca;x.beginPath();x.moveTo(u-13,32);x.lineTo(u,12);x.lineTo(u+13,32);x.lineTo(u,52);x.fill();x.fillStyle=f[0];x.beginPath();x.moveTo(u-6,32);x.lineTo(u,23);x.lineTo(u+6,32);x.lineTo(u,41);x.fill()}}const d=I();let yy=0;for(let r=0;r<64;r++)for(let q=0;q<1024;q++){const p=(r*1024+q)*4,b=63-r;const i=B[b];if(f[i]=='ouro')d.data[p+3]=128;else{const rib=.9+.1*Math.sin(q/1024*Math.PI*2*150);d.data[p]*=rib;d.data[p+1]*=rib;d.data[p+2]*=rib}}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=an;return t};
 luz(false);
 // gola em V: listras com canelado de malha. etiqueta: escudo por dentro, ano por fora
 const golaV=c=>{const e=document.createElement('canvas');e.width=4096;e.height=128;const x=e.getContext('2d'),f=c.gola,h=c.gh||[26,20,26,20,36],B=[];let y=128;const t=h.reduce((a,b)=>a+b)/128;h.forEach((n,i)=>{const q=Math.round(n/t);for(let k=0;k<q;k++)B.push(i);y-=n/t;x.fillStyle=f[i]=='ouro'?'#cf9738':f[i];x.fillRect(0,y,4096,n/t+1)});const d=x.getImageData(0,0,4096,128),K=new Float32Array(4096);for(let q=0;q<4096;q++)K[q]=.80+.20*Math.sqrt(Math.abs(Math.sin(q/4096*Math.PI*210)));for(let r=0;r<128;r++)for(let q=0;q<4096;q++){const p=(r*4096+q)*4,o=f[B[Math.min(B.length-1,127-r)]]=='ouro',k=K[q]*(.96+.04*Math.sin(r*1.7+q*.9));for(let j=0;j<3;j++)d.data[p+j]*=k;if(o)d.data[p+3]=196}x.putImageData(d,0,0);const T=new THREE.CanvasTexture(e);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=an;return T};
 const etiqueta=(c,fora)=>{const e=document.createElement('canvas');e.width=e.height=384;const x=e.getContext('2d'),E=c.et||['#efe6d6','#141416','#b07a1c'];x.fillStyle=E[0];x.fillRect(0,0,384,384);x.globalAlpha=.10;x.fillStyle='#000';for(let q=0;q<384;q+=4)x.fillRect(0,q,384,1.4);x.globalAlpha=1;x.strokeStyle=E[2];x.lineWidth=5;x.setLineDash([12,9]);x.strokeRect(16,16,352,352);x.setLineDash([]);x.fillStyle=E[1];x.textAlign='center';x.textBaseline='middle';if(fora&&c.s){bicho(x,c.s,192,158,214,E[1],E[0],{cima:0,lin:4});x.fillStyle=E[1];x.font='700 62px "Libre Caslon Display","Bodoni MT",Georgia,serif';x.fillText(c.ano||'',192,312,300)}else if(fora){x.font='700 128px "Libre Caslon Display","Bodoni MT",Georgia,serif';x.fillText(c.ano||'',192,200,300)}else{x.lineWidth=7;x.beginPath();x.arc(192,192,128,0,7);x.stroke();x.font='600 44px Inter,Arial,sans-serif';['ESCUDO','OFICIAL'].forEach((s,i)=>x.fillText(s,192,168+i*54))}const T=new THREE.CanvasTexture(e);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=an;return T};
 const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;let ang=-.3,alvo=null,inc=0,vx=0,solto=true,parado=calmo||!!window.TESTE,ult=0,suj=true,vez=0,uso=[],t0=0;
 const desenha=()=>{corpo.rotation.set(inc,ang,0);ren.render(cena,cam);const k=Math.cos(ang)<0;$('gira').textContent=k?'Ver frente':'Ver costas'};
 const veste=(c,a,b)=>{mF.map=a;mB.map=b;mF.userData.foto.value=a.foto||0;mB.userData.foto.value=b.foto||0;if(mG.map)mG.map.dispose();mG.map=c.gv||c.gr?golaV(c):golaTx(c);PC[0].geometry=c.gv?vF:gF;PC[2].geometry=c.gv?vG:gG;ET.forEach((m,i)=>{m.visible=!!(c.gv||c.gr);if(m.material.map)m.material.map.dispose();m.material.map=c.gv||c.gr?etiqueta(c,i):null;m.material.needsUpdate=true});for(const m of[mF,mB,mG]){m.userData.dentro.value.set(c.dentro);m.userData.selo.value=c.gv||c.gr?0:1;m.needsUpdate=true}corpo.visible=true};
 let atual=null;
 // renderiza a camisa fora da tela, na pose pedida, e devolve um canvas
 const foto=(c,a,b,n,pose)=>{const g=[ang,inc,ren.getPixelRatio(),cv.width];veste(c,a,b);ren.setPixelRatio(1);ren.setSize(n,n,false);corpo.rotation.set(0,pose,0);ren.render(cena,cam);
  const e=document.createElement('canvas');e.width=e.height=n;e.getContext('2d').drawImage(cv,0,0);if(atual)veste(...atual);ren.setPixelRatio(g[2]);tam();desenha();return e};
 window.MINIA=()=>{const e=document.createElement('canvas');e.width=e.height=520;const x=e.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(foto(...atual,1040,-.22),0,0,520,520);return e.toDataURL('image/webp',.85)};
 troca=async c=>{const v=++vez;try{const[a,b]=await Promise.all([tex(c.id+'-f'),tex(c.id+'-b')]);if(v!=vez)return;atual=[c,a,b];veste(c,a,b);
   uso=[c.id,...uso.filter(q=>q!=c.id)];for(const k of uso.splice(2))for(const s of['-f','-b'])if(TX[k+s]){TX[k+s].then(t=>t.dispose(),()=>{});delete TX[k+s]}
   
   desenha();$('capa').style.opacity=0;window.PRONTO=c.id;window.VEZES=(window.VEZES||0)+1}catch(e){console.log(e);if(v!=vez)return;for(const s of['-f','-b']){const k=c.id+s;if(TX[k])TX[k].catch(()=>{delete TX[k]})}
   $('aviso').textContent='Não consegui carregar esta camisa. Confira a internet e atualize a página.'}};
 $('salva').onclick=()=>{if(!atual)return;const[c,a,b]=atual,e=document.createElement('canvas');e.width=2700;e.height=1500;const x=e.getContext('2d');x.fillStyle=c.bg;x.fillRect(0,0,2700,1500);x.drawImage(foto(c,a,b,1500,-.22),-60,0);x.drawImage(foto(c,a,b,1500,3.36),1260,0);e.toBlob(o=>{const l=document.createElement('a');l.href=URL.createObjectURL(o);l.download=CLUBE.nome+' - '+c.n+(c.v?' - '+c.v:'')+'.png';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)})};
 const tam=()=>{const w=cv.clientWidth;ren.setPixelRatio(window.TESTE?1:Math.min(devicePixelRatio,2));ren.setSize(w,w,false);suj=true};const ro=new ResizeObserver(tam);ro.observe(cv);tam();
 let ini=null;cv.onpointerdown=e=>{ini=[e.clientX,e.clientY];solto=false;alvo=null;vx=0;parado=true;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!ini)return;vx=(e.clientX-ini[0])*3.4/cv.clientWidth;ang+=vx;inc=Math.max(-.25,Math.min(.35,inc+(e.clientY-ini[1])*1.2/cv.clientWidth));ini=[e.clientX,e.clientY];suj=true};
 cv.onpointerup=cv.onpointercancel=()=>{ini=null;solto=true};
 cv.onkeydown=e=>{const k={ArrowLeft:-.25,ArrowRight:.25}[e.key];if(k){e.preventDefault();parado=true;ang+=k;suj=true}};
 $('gira').onclick=()=>{parado=true;const b=Math.cos(ang)>=0;alvo=Math.round((ang-(b?Math.PI:0))/(2*Math.PI))*2*Math.PI+(b?Math.PI:0);if(calmo){ang=alvo;alvo=null}suj=true;if(window.TESTE){ang=alvo??ang;desenha()}};
 const passo=t=>{const dt=Math.min(.05,(t-ult)/1000);ult=t;if(alvo!=null){ang+=(alvo-ang)*Math.min(1,dt*6);if(Math.abs(alvo-ang)<.002){ang=alvo;alvo=null}suj=true}else if(solto&&Math.abs(vx)>.0005){ang+=vx;vx*=.92;suj=true}else if(!parado&&!document.hidden){t0+=dt;ang=-.3+.55*Math.sin(t0*.55);suj=true}if(suj){suj=false;desenha()}requestAnimationFrame(passo)};
 window.POSE=(a,i=0)=>{ang=a;inc=i;desenha()};
 mostra(at);if(!window.TESTE)requestAnimationFrame(passo);
})();
}

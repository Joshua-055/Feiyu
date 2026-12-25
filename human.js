/* 真人骨骼模型 + 羽毛球动作系统。人体网格来自 MakeHuman（CC0）。局部坐标：前方 -z，右手 +x */
window.Human=(H,FO,hq=1,AV=null)=>{
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const raw=H.raw||Uint8Array.from(atob(H.d),c=>c.charCodeAt(0)).buffer;H.d=H.raw=null;
const UP=V(0,1,0),FW=V(0,0,-1);
function cloth(draw,w=512,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function geo(d,bonesOff){const g=new T.BufferGeometry(),n=d.n,P=new Int16Array(raw,d.pos,n*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=P[i]/16000;
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(raw,d.nor,n*3),3,true));
 const C=new Uint8Array(raw,d.col,n*3),c=new Float32Array(n*3);for(let i=0;i<n*3;i++)c[i]=Math.pow(C[i]/255,2.2);g.setAttribute('color',new T.BufferAttribute(c,3));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(raw,d.si,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(raw,d.sw,n*4),4,true));
 g.setIndex(new T.BufferAttribute(new Uint16Array(raw,d.idx,d.f*3),1));return g}
let fz;
function fuzz(){if(fz)return fz;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=90+Math.random()*165|0;g.fillStyle=`rgb(${v},${v},${v})`;const x=Math.random()*256,y=Math.random()*256;g.fillRect(x,y,1.5,3+Math.random()*4)}fz=new T.CanvasTexture(c);fz.wrapS=fz.wrapT=1000;return fz}
/* 头发：多层薄壳，每层只留下一部分发丝 */
function hairGeo(d){const b=geo(d),n=d.n,L=9,t=new Uint16Array(raw,d.t,n),dir=new Int8Array(raw,d.d,n*3),g=new T.BufferGeometry(),A={};
 const pos=new Float32Array(n*L*3),nor=new Float32Array(n*L*3),col=new Float32Array(n*L*3),uv=new Float32Array(n*L*2),si=new Uint8Array(n*L*4),sw=new Uint8Array(n*L*4),lay=new Float32Array(n*L),ix=new Uint32Array(d.f*3*L);
 const p=b.attributes.position.array,no=new Int8Array(raw,d.nor,n*3),c=b.attributes.color.array,s=b.attributes.skinIndex.array,w=b.attributes.skinWeight.array;
 for(let l=0;l<L;l++){const u=l/(L-1),k=.3+.7*u;for(let i=0;i<n;i++){const o=l*n+i,h=Math.min(t[i]/1e6,FO?.0125:1)*k,sh=(.45+.9*u)*(FO?.62:1);for(let a=0;a<3;a++){pos[o*3+a]=p[i*3+a]+(dir[i*3+a]*u+no[i*3+a]*(1-u))/127*h;nor[o*3+a]=(dir[i*3+a]+no[i*3+a])/254;col[o*3+a]=c[i*3+a]*sh}
   uv[o*2]=Math.atan2(p[i*3],-p[i*3+2]+.02)*1.1;uv[o*2+1]=p[i*3+1]*7;si.set(s.subarray(i*4,i*4+4),o*4);sw.set(w.subarray(i*4,i*4+4),o*4);lay[o]=u}
  for(let i=0;i<d.f*3;i++)ix[l*d.f*3+i]=b.index.array[i]+l*n}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('lay',new T.BufferAttribute(lay,1));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));g.setIndex(new T.BufferAttribute(ix,1));return g}
function fnrm(P,I,n){const N=new Float32Array(n*3);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;N[a]+=x;N[a+1]+=y;N[a+2]+=z;N[b]+=x;N[b+1]+=y;N[b+2]+=z;N[c]+=x;N[c+1]+=y;N[c+2]+=z}for(let i=0;i<n*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
function dense(d,fo){const g=geo(d);if(!fo)return g;const n0=d.n,E=hq?fo.E:[],n=n0+E.length/2,I=hq?fo.J:g.index.array,up=(a,s)=>{const o=new Float32Array(n*s);o.set(a);for(let e=0;e<E.length;e+=2)for(let q=0;q<s;q++)o[(n0+e/2)*s+q]=(a[E[e]*s+q]+a[E[e+1]*s+q])/2;return o};
 const P=up(g.attributes.position.array,3),C=up(g.attributes.color.array,3),s0=g.attributes.skinIndex.array,w0=g.attributes.skinWeight.array,si=new Uint8Array(n*4),sw=new Float32Array(n*4);si.set(s0);for(let i=0;i<n0*4;i++)sw[i]=w0[i]/255;
 for(let e=0;e<E.length;e+=2){const m=new Map();for(const v of[E[e],E[e+1]])for(let q=0;q<4;q++){const w=w0[v*4+q];if(w)m.set(s0[v*4+q],(m.get(s0[v*4+q])||0)+w)}const l=[...m].sort((a,b)=>b[1]-a[1]).slice(0,4),t=l.reduce((a,b)=>a+b[1],0),o=(n0+e/2)*4;l.forEach(([b,w],q)=>{si[o+q]=b;sw[o+q]=w/t})}
 const o=new T.BufferGeometry(),N=fnrm(P,I,n),F=(a,s)=>new T.BufferAttribute(a,s);o.setAttribute('position',F(P,3));o.setAttribute('normal',F(N,3));o.setAttribute('color',F(C,3));o.setAttribute('skinIndex',F(si,4));o.setAttribute('skinWeight',F(sw,4));o.setIndex(F(I,1));
 const dg=new Float32Array(n),lap=(A,s)=>{const B=new Float32Array(n*s);for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const a=I[i+k],b=I[i+(k+1)%3];for(let q=0;q<s;q++){B[a*s+q]+=A[b*s+q];B[b*s+q]+=A[a*s+q]}}for(let i=0;i<n;i++)for(let q=0;q<s;q++)B[i*s+q]/=dg[i]||1;return B};for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){dg[I[i+k]]++;dg[I[i+(k+1)%3]]++}
 if(hq){const ec=new Map();for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const a=I[i+k],b=I[i+(k+1)%3],q=a<b?a*65536+b:b*65536+a;ec.set(q,(ec.get(q)||0)+1)}const bd=new Float32Array(n);for(const[q,c]of ec)if(c===1){bd[Math.floor(q/65536)]=1;bd[q%65536]=1}const b2=lap(bd,1);for(let i=0;i<n;i++){const w=bd[i]?.62:b2[i]>0?.3:0;for(let q=0;q<3;q++)C[i*3+q]*=1-w}}
 const mp=[],mn=[],mc=[];for(const D of fo.D){const X=new Float32Array(n*3);let d3=new Float32Array(n*3);for(let i=0;i<n*3;i++)d3[i]=D[i]*FO.q;if(hq){const l3=lap(d3,3);for(let i=0;i<n*3;i++)d3[i]+=(l3[i]-d3[i])*.5}for(let i=0;i<n*3;i++)X[i]=P[i]+d3[i];const M=fnrm(X,I,n);let L=lap(X,3),c=new Float32Array(n);for(let i=0;i<n;i++)c[i]=(L[i*3]-X[i*3])*M[i*3]+(L[i*3+1]-X[i*3+1])*M[i*3+1]+(L[i*3+2]-X[i*3+2])*M[i*3+2];const c1=lap(lap(lap(c,1),1),1),K=hq?1:.3,co=new Float32Array(n*3);for(let i=0;i<n;i++){const v=c1[i]*1.9*K,a=v>0?-Math.min(.5,v*250):Math.min(.14,-v*90);for(let q=0;q<3;q++)co[i*3+q]=C[i*3+q]*a}for(let i=0;i<n*3;i++)M[i]-=N[i];mp.push(F(d3,3));mn.push(F(M,3));mc.push(F(co,3))}
 o.morphAttributes={position:mp,normal:mn,color:mc};o.morphTargetsRelative=true;return o}
function shirtGeo(d,j,fo){const g=dense(d,fo),p=g.attributes.position.array,nv=g.attributes.position.count,uv=new Float32Array(nv*2),n=g.attributes.normal.array;d={n:nv};
 // 正面取贴图左半，背面取右半
 for(let i=0;i<d.n;i++){const f=n[i*3+2]<0?0:.5,x=clamp(p[i*3]/.62+.5,.01,.99);uv[i*2]=f+(f?x:1-x)*.5;uv[i*2+1]=clamp((p[i*3+1]-j.pelvis[1]+.12)/.72,0,1)}
 const ix=[],I=g.index.array,ex=[];let k=d.n; // 跨前后接缝的三角形复制顶点
 for(let f=0;f<I.length;f+=3){const t=[I[f],I[f+1],I[f+2]],s=t.map(i=>uv[i*2]>=.5?1:0),m=s[0]+s[1]+s[2];if(m===1||m===2){const to=m>1?1:0;t.forEach((i,q)=>{if(s[q]!==to){ex.push([i,to]);t[q]=k++}})}ix.push(...t)}
 const grow=(a,sz)=>{const o=new a.array.constructor((d.n+ex.length)*sz);o.set(a.array);ex.forEach(([i],e)=>{for(let q=0;q<sz;q++)o[(d.n+e)*sz+q]=a.array[i*sz+q]});return new T.BufferAttribute(o,sz,a.normalized)};
 const U=new Float32Array((d.n+ex.length)*2);U.set(uv);ex.forEach(([i,to],e)=>{const x=uv[i*2],u=x>=.5?(x-.5)*2:1-x*2;U[(d.n+e)*2]=to?.5+u*.5:(1-u)*.5;U[(d.n+e)*2+1]=uv[i*2+1]});
 for(const[a,s]of[['position',3],['normal',3],['color',3],['skinIndex',4],['skinWeight',4]])g.setAttribute(a,grow(g.attributes[a],s));for(const a in g.morphAttributes)g.morphAttributes[a]=g.morphAttributes[a].map(q=>grow(q,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(ix);return g}
/* 发丝：从头皮上长出几千条细带，按发型方向弯下来，成簇；永远面向镜头，远了也不会闪 */
const STY=[{len:2.05,min:.013,lift:.62,flow:[.34,-.05,-1],part:0,clump:150,curl:0,n:8200,w:.00062,top:1.5},{len:2.3,min:.0065,lift:1.15,flow:[0,0,-.25],part:0,clump:420,curl:1,n:7600,w:.00055,top:1},{len:1.75,min:.009,lift:.42,flow:[1,-.1,-.15],part:-.028,clump:120,curl:0,n:5200,w:.0006,top:1.1}];
function strands(d,j,idx){const S=(H.sty||STY)[idx]||STY[2],g0=geo(d),P=g0.attributes.position.array,N0=new Int8Array(raw,d.nor,d.n*3),I=g0.index.array,tl=new Uint16Array(raw,d.t,d.n),C=g0.attributes.color.array,nt=I.length/3,cum=new Float32Array(nt);let s=idx*977+31;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,A=V(),B=V(),D=V(),E=V(),F=V();let tot=0;
 for(let i=0;i<nt;i++){const a=I[i*3],b=I[i*3+1],c=I[i*3+2];A.fromArray(P,a*3);B.fromArray(P,b*3).sub(A);D.fromArray(P,c*3).sub(A);const l=(tl[a]+tl[b]+tl[c])/3e6;tot+=B.cross(D).length()*Math.max(clamp((l-S.min*.75)/(S.min*.6),0,1),(N0[a*3+2]<-45&&P[a*3+1]>j.eye.y+.04?.8:0))*(1+clamp((l-.02)/.01,0,1)*S.top*.4);cum[i]=tot}
 const pick=()=>{const x=rnd()*tot;let lo=0,hi=nt-1;while(lo<hi){const m=lo+hi>>1;cum[m]<x?lo=m+1:hi=m}let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const a=I[lo*3],b=I[lo*3+1],c=I[lo*3+2],w=1-u-v,f=(Z,k,q)=>Z[a*k+q]*w+Z[b*k+q]*u+Z[c*k+q]*v;return{p:V(f(P,3,0),f(P,3,1),f(P,3,2)),n:V(f(N0,3,0),f(N0,3,1),f(N0,3,2)).normalize(),l:f(tl,1,0)/1e6,c:f(C,3,0)}};
 const K=hq?5:4,n=hq?S.n:S.n*.4|0,hc=V(0,j.eye.y+.028,j.head.z+.004),noi=(p,k,f)=>Math.sin(p.x*f+k*1.7+Math.sin(p.z*f*.8+k)*1.3)*Math.sin(p.z*f*.9-k*2.1+Math.sin(p.y*f*.7+k*3.)*1.2);
 const curve=(q,seed)=>{const fr=clamp((-q.n.z-.25)/.5,0,1)*clamp((q.p.y-j.eye.y-.035)/.03,0,1)*(S.curl?.35:1),L=Math.max(q.l,fr*.0165)*S.len*(.8+.4*rnd()),fl=V(...S.flow);if(S.part)fl.x=q.p.x<S.part?-Math.abs(fl.x):Math.abs(fl.x);const top=clamp((q.n.y-.1)/.6,0,1);fl.x+=.5*noi(q.p,1,48);fl.z+=.35*noi(q.p,2,55);fl.y-=(1-top)*.9+fr*.75;fl.addScaledVector(q.n,-fl.dot(q.n)).normalize();const o=[],a=rnd()*6.28,cr=S.curl*(.0016+rnd()*.0012),x1=V().crossVectors(q.n,fl).normalize(),lf=S.lift*(.75+.5*rnd())*(.45+.55*top);
  for(let i=0;i<K;i++){const u=i/(K-1),p=q.p.clone().addScaledVector(q.n,L*lf*u*(1-.5*u)).addScaledVector(fl,L*(.28*u+.72*u*u));p.y-=L*.32*u*u*(1-.3*top);if(cr){const w=a+u*9;p.addScaledVector(x1,Math.cos(w)*cr*(.3+u)).addScaledVector(q.n,Math.sin(w)*cr*u)}
   const r0=V().subVectors(q.p,hc),e=V().subVectors(p,hc),m=r0.length()*(1+.004/.09*Math.min(1,u*3));if(e.length()<m)p.copy(hc).addScaledVector(e.normalize(),m);o.push(p)}return o};
 const cl=[];for(let i=0;i<S.clump;i++){const q=pick();cl.push({q,c:curve(q)})}
 const vn=n*K*2,ps=new Float32Array(vn*3),tn=new Float32Array(vn*3),no=new Float32Array(vn*3),co=new Float32Array(vn*3),sd=new Float32Array(vn*2),ix=new Uint32Array(n*(K-1)*6);let vi=0,ii=0;
 for(let h=0;h<n;h++){const q=pick(),c=curve(q);let bd=1e9,bc=null;for(const k of cl){const e=k.q.p.distanceToSquared(q.p);if(e<bd){bd=e;bc=k}}const pull=clamp(1-Math.sqrt(bd)/.028,0,1)*(S.curl?.75:.62),sh=.72+.56*rnd(),of=V().subVectors(q.p,bc.q.p).multiplyScalar(.28);for(let i=1;i<K;i++)c[i].lerp(E.copy(bc.c[i]).add(of),pull*Math.pow(i/(K-1),1.4));
  const b0=vi;for(let i=0;i<K;i++){const u=i/(K-1);A.subVectors(c[Math.min(K-1,i+1)],c[Math.max(0,i-1)]).normalize();F.subVectors(c[i],hc).normalize().multiplyScalar(.55).add(q.n).normalize();const dk=(.30+.70*Math.pow(u,.7))*sh;for(const z of[-1,1]){ps.set([c[i].x-j.head.x,c[i].y-j.head.y,c[i].z-j.head.z],vi*3);tn.set([A.x,A.y,A.z],vi*3);no.set([F.x,F.y,F.z],vi*3);co.set([C[0]*dk*.85,C[1]*dk*.8,C[2]*dk*.78],vi*3);sd[vi*2]=z*S.w*(u>.99?.15:1-.45*u);sd[vi*2+1]=u;vi++}if(i){const e=b0+i*2;ix.set([e-2,e-1,e,e-1,e+1,e],ii);ii+=6}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(ps,3));g.setAttribute('normal',new T.BufferAttribute(no,3));g.setAttribute('tn',new T.BufferAttribute(tn,3));g.setAttribute('color',new T.BufferAttribute(co,3));g.setAttribute('sd',new T.BufferAttribute(sd,2));g.setIndex(new T.BufferAttribute(ix,1));
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:2,envMapIntensity:.18});m.onBeforeCompile=q=>{q.vertexShader='attribute vec3 tn;attribute vec2 sd;varying vec3 vT;varying float vU;\n'+q.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);vT=normalize(normalMatrix*tn);vU=sd.y;{vec3 s_=normalize(cross(vT,-mvPosition.xyz));float px=-mvPosition.z*.00062;mvPosition.xyz+=s_*sign(sd.x)*max(abs(sd.x),px*(1.-.5*sd.y));}gl_Position=projectionMatrix*mvPosition;');
  q.fragmentShader='varying vec3 vT;varying float vU;\n'+q.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.12;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 T_=normalize(vT),V_=normalize(vViewPosition);for(int i=0;i<2;i++){DirectionalLight dl=directionalLights[i];vec3 H_=normalize(dl.direction+V_);float f=smoothstep(-.25,.45,dot(normal,dl.direction))*(.35+.65*vU),a=dot(normalize(T_+normal*.12),H_),b=dot(normalize(T_-normal*.1),H_);
 reflectedLight.directSpecular+=dl.color*f*(vec3(.0075)*pow(sqrt(max(0.,1.-a*a)),140.)+vec3(.0042,.0027,.0017)*pow(sqrt(max(0.,1.-b*b)),34.));}}
#endif`)};const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;return o}
let knT;function knit(){if(knT)return knT;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),m=g.createImageData(64,64),h=(x,y)=>{x=(x%16+16)%16;y=(y%16+16)%16;const a=Math.hypot(x-4,y-4),b=Math.hypot(x-12,y-12);return Math.min(1,Math.min(a,b)/3.4)};for(let y=0;y<64;y++)for(let x=0;x<64;x++){const dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1),l=Math.hypot(dx,dy,1),i=(y*64+x)*4;m.data[i]=(-dx/l*.5+.5)*255;m.data[i+1]=(dy/l*.5+.5)*255;m.data[i+2]=(1/l*.5+.5)*255;m.data[i+3]=255}g.putImageData(m,0,0);knT=new T.CanvasTexture(c);knT.wrapS=knT.wrapT=1000;knT.repeat.set(100,60);knT.anisotropy=4;return knT}
let strTex;
function racket(col){const g=new T.Group(),L=.46,M=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.4,...o}),cy=(a,b,h,m,y)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,20),m);o.position.y=y;o.castShadow=true;g.add(o);return o};
 const grip=cloth((x,w,h)=>{x.fillStyle='#16181b';x.fillRect(0,0,w,h);for(let k=-2;k<12;k++){x.strokeStyle='#2c3036';x.lineWidth=h*.075;x.beginPath();x.moveTo(-10,k*h*.1);x.lineTo(w+10,k*h*.1+h*.1);x.stroke();x.strokeStyle='#050607';x.lineWidth=2.5;x.beginPath();x.moveTo(-10,k*h*.1+h*.04);x.lineTo(w+10,k*h*.14+h*.0);x.stroke()}for(let i=0;i<900;i++){x.fillStyle=i%2?'#ffffff0a':'#00000030';x.fillRect(Math.random()*w,Math.random()*h,2,2)}},128,256);
 cy(.0141,.0146,.142,new T.MeshStandardMaterial({map:grip,roughness:.9}),.013);cy(.0149,.0162,.007,M('#0c0e10',{roughness:.7}),-.0605);cy(.0162,.0156,.004,M('#0c0e10',{roughness:.7}),-.066);cy(.0148,.0148,.01,M(col,{roughness:.35}),.089);cy(.0062,.0135,.036,M('#101316',{roughness:.3,metalness:.3}),.112);cy(.0066,.0064,.006,M('#e8c84a',{metalness:.7,roughness:.25}),.131);cy(.0034,.0038,.19,M('#14181b',{metalness:.55,roughness:.28}),.222);cy(.0037,.0037,.03,M('#e8c84a',{metalness:.6,roughness:.3}),.2);
 const pts=[];for(let i=0;i<40;i++){const a=i/40*6.28318,c=Math.cos(a),s=Math.sin(a),e=.86;pts.push(V(Math.sign(c)*Math.abs(c)**e*.1,L+Math.sign(s)*Math.abs(s)**e*.135,0))}
 const tg_=new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.0050,8,true),tc_=new Float32Array(tg_.attributes.position.count*3),C1=new T.Color('#0f1214'),C2=new T.Color(col),C3=new T.Color('#e8c84a');for(let i=0;i<=96;i++){const u=(i/96+.125)%1,a=(u*4)%1,k=a>.4&&a<.6?C2:(a>.36&&a<.64)?C3:C1;for(let q=0;q<=8;q++)tc_.set([k.r,k.g,k.b],(i*9+q)*3)}tg_.setAttribute('color',new T.BufferAttribute(tc_,3));
 const f=new T.Mesh(tg_,new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.2}));f.castShadow=true;g.add(f);cy(.0062,.0046,.032,M('#0f1214',{roughness:.3}),L-.146);
 if(!strTex){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=2.2;for(let i=0;i<=22;i++){x.beginPath();x.moveTo(i*11.6,0);x.lineTo(i*11.6,256);x.moveTo(0,i*11.6);x.lineTo(256,i*11.6);x.stroke()}strTex=new T.CanvasTexture(c);strTex.anisotropy=8}
 const sh=new T.Shape(pts.map(p=>new T.Vector2(p.x,p.y-L))),sg=new T.ShapeGeometry(sh),u=sg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.2+.5,u.getY(i)/.27+.5);
 const st=new T.Mesh(sg,new T.MeshBasicMaterial({map:strTex,transparent:true,side:2,opacity:.8,depthWrite:false}));st.position.y=L;g.add(st);g.userData.str=st.material;return g}
const basis=(d,n)=>{const x=V().copy(d).normalize(),y=V().copy(n).addScaledVector(x,-n.dot(x)).normalize();return new T.Matrix4().makeBasis(x,y,V().crossVectors(x,y))};
const aim=(d0,p0,d,p)=>Q().setFromRotationMatrix(basis(d,p).multiply(basis(d0,p0).transpose()));
const ypr=(y,p,r)=>Q().setFromEuler(new T.Euler(-p,y,-r,'YXZ'));
const slerp=(a,b,t)=>Q().slerpQuaternions(a,b,t);
function ik(a,b,l1,l2,pole,mn=0){const d=V().subVectors(b,a);let L=d.length();const mx=(l1+l2)*.998;if(mn){const k=Math.sqrt(l1*l1+l2*l2-2*l1*l2*Math.cos(mn));if(L<k){if(L<.02)d.set(0,-.3,-1);b=V().copy(a).addScaledVector(d,k/d.length());L=k;d.subVectors(b,a)}}if(L>mx){b=V().copy(a).addScaledVector(d,mx/L);L=mx}d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(1e-6,l1*l1-x*x)),n=V().copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return[V().copy(a).addScaledVector(d,x).addScaledVector(n,h),b,n]}

/* ---------- 动作关键姿势 ----------
 骨盆 x y z | 骨盆 转 前倾 侧倾 | 胸 转 前倾 侧倾 | 握拍手 xyz | 拍杆方向 xyz | 左手 xyz | 右肘指向 xyz | 右脚 x z 转 | 左脚 x z 转 */
const PZ={
 def:[0,-.285,.06, .04,.3,0, .08,.6,0, .14,.97,-.59, -.3,.8,-.5, -.55,.99,-.28, .85,-.35,.0, .54,-.05,-.62, -.54,.05,.62],
 bfwd:[-.03,-.24,-.03, .7,.22,0, 1.15,.42,-.02, -.3,1.04,-.42, -.72,.35,-.2, -.46,1.08,.4, .7,-.3,-.6, .14,-.06,.6, -.14,.06,.8],
 blprep:[-.06,-.38,-.1, .5,.28,-.03, .95,.5,-.05, -.22,.98,-.4, -.55,.5,.6, -.66,1.0,.42, .8,0,-.6, -.02,-.7,.35, -.2,.5,1.0],
 blload:[-.06,-.4,-.12, .46,.3,-.03, .85,.56,-.05, -.16,.8,-.46, -.55,-.7,.35, -.7,1.04,.46, .8,.0,-.5, -.02,-.72,.35, -.2,.5,1.0],
 blhit:[-.06,-.4,-.14, .3,.3,0, .5,.54,-.03, 0,0,0, 0,0,0, -.72,1.08,.48, .75,-.3,-.3, -.02,-.72,.3, -.2,.5,1.0],
 blf:[-.03,-.32,-.16, .1,.22,0, .12,.3,0, .32,1.4,-.66, .5,.82,-.3, -.66,1.08,.42, .75,-.45,0, .0,-.66,.3, -.2,.48,.9],
 kprep:[.05,-.1,-.06, -.2,.1,0, -.35,.12,.02, .36,1.62,-.3, .05,.9,.35, -.5,1.3,-.2, .8,-.4,.3, .2,-.5,-.15, -.16,.36,.6],
 khit:[.04,-.06,-.14, 0,.16,0, .02,.22,-.05, 0,0,0, 0,0,0, -.5,1.14,.05, .75,-.5,.2, .2,-.54,-.1, -.16,.4,.6],
 kf1:[.03,-.12,-.16, .1,.2,0, .16,.34,-.04, .24,1.42,-.8, -.05,-.45,-.88, -.5,1.1,.12, .75,-.5,.15, .2,-.54,-.1, -.16,.4,.6],
 str:[0,-.02,0, .05,.03,0, .1,.12,0, .2,1.08,-.34, -.55,.62,-.3, -.08,1.38,-.48, .7,-.6,.3, .16,.05,-.3, -.16,-.02,.25],
 wipe:[0,-.02,0, -.05,.02,0, -.1,.14,.03, .34,.9,-.1, -.1,-.4,-.9, -.02,1.63,-.2, .5,-.3,.8, .16,.05,-.3, -.16,-.02,.25],
 gasp:[0,-.15,.1, 0,.5,0, 0,.95,0, .24,.66,-.3, .25,-.5,-.8, -.24,.64,-.3, .8,-.2,.5, .24,-.02,-.3, -.24,.02,.3],
 win2:[0,-.05,0, 0,-.06,0, 0,-.14,0, .5,1.98,-.12, .2,.95,-.15, -.5,1.94,-.12, .9,-.1,.3, .24,.04,-.3, -.24,-.04,.3],
 sprep:[.1,-.36,.02, -.5,.2,-.1, -.75,.38,-.14, .78,.98,-.12, .82,.25,-.1, -.74,1.12,.22, .55,-.7,.5, .86,-.14,-1.25, -.62,.14,-.1],
 sf:[.1,-.36,-.04, -.1,.22,-.06, -.05,.36,-.1, .52,1.22,-.6, -.2,.85,-.45, -.7,1.1,.2, .75,-.5,.1, .86,-.14,-1.2, -.62,.14,-.1],
 sbprep:[-.12,-.36,-.06, 1.05,.24,.08, 1.6,.44,.06, -.62,.98,-.2, -.75,.3,.2, .12,1.0,.5, .3,-.6,-.75, -.72,-.3,1.5, .52,.22,.9],
 sbhit:[-.14,-.4,-.08, .95,.26,.08, 1.4,.46,.06, 0,0,0, 0,0,0, .1,1.02,.52, .35,-.6,-.7, -.74,-.3,1.5, .54,.22,.9],
 sbf:[-.1,-.36,-.08, .75,.22,.04, 1.0,.36,.02, -.32,1.24,-.62, .2,.9,-.35, -.1,1.04,.5, .6,-.55,-.4, -.72,-.3,1.4, .52,.22,.8],
 chg:[0,-.2,-.03, -.1,.3,0, -.15,.52,0, .36,1.12,-.52, .1,.85,-.45, -.42,1.06,-.3, .7,-.6,.2, .15,0,-.1, -.15,0,.1],
 sv0:[.02,-.04,.1, -.75,.02,.02, -1.05,.04,.02, .52,1.18,.34, .42,.8,.42, .08,1.26,-.54, .75,-.35,.6, .15,.34,-1.2, -.08,-.32,-.4],
 sv1:[.05,-.07,.17, -.9,.06,.03, -1.28,.1,.04, .56,1.26,.42, .5,.3,.8, .06,1.32,-.52, .8,-.1,.5, .15,.34,-1.2, -.08,-.32,-.4],
 sv2:[.03,-.09,.03, -.5,.14,.02, -.72,.26,.05, .46,.84,.2, .3,-.88,.36, -.24,1.18,-.4, .85,-.2,.45, .15,.34,-1.2, -.08,-.32,-.4],
 sv3:[.02,-.09,-.1, -.02,.2,0, -.05,.3,.03, 0,0,0, 0,0,0, -.44,1.06,-.08, .5,-.1,.85, .15,.34,-.8, -.08,-.32,-.25],
 sv4:[0,-.04,-.17, .28,.12,0, .42,.18,-.02, -.02,1.46,-.66, -.35,.72,-.6, -.44,1.04,.12, .75,-.5,-.1, .14,.3,-.5, -.08,-.32,-.2],
 sv5:[0,-.02,-.17, .45,.06,0, .68,.08,0, -.3,1.6,-.4, -.62,.45,.6, -.42,1.0,.16, .7,-.4,-.5, .13,.28,-.35, -.08,-.32,-.2],
 svl:[.01,-.07,-.15, .08,.18,0, .1,.28,0, .2,1.08,-.78, .05,.35,-.93, -.42,1.06,-.02, .75,-.5,.2, .15,.32,-.6, -.08,-.32,-.25],
 // 捡球：弓步下蹲，左手扶膝；起身；左手托球；伸左手接球
 pk0:[.06,-.43,-.02, -.1,.5,0, -.16,1.02,.02, 0,0,0, 0,0,0, -.25,.6,-.3, .8,.15,.5, .2,-.36,-.1, -.17,.4,.35],
 pk1:[.04,-.18,-.02, -.06,.18,0, -.08,.46,0, 0,0,0, 0,0,0, -.26,1.0,-.42, .8,-.2,.4, .18,-.26,-.1, -.16,.3,.3],
 pk2:[0,-.05,0, 0,.05,0, .04,.16,0, 0,0,0, 0,0,0, -.24,1.08,-.46, .8,-.35,.4, .16,-.14,-.12, -.15,.16,.22],
 carry:[0,-.02,0, 0,.03,0, .02,.07,0, .42,.92,-.06, .48,-.5,-.72, -.25,1.08,-.4, .5,-.25,.8, .13,-.03,-.15, -.13,.05,.2],
 catch:[0,-.05,-.02, 0,.06,0, -.06,.12,0, .42,.95,-.06, .48,-.46,-.74, -.2,1.34,-.46, .5,-.25,.8, .15,.06,-.2, -.14,-.1,.1],
 walk:[0,-.008,0, 0,.035,0, 0,.05,0, .3,.79,-.05, .16,-.7,-.7, -.285,.775,-.03, .35,-.1,.95, .07,0,-.08, -.07,0,.08],
 ready:[0,-.175,.05, -.05,.23,0, -.06,.47,0, .42,1.1,-.49, -.08,.84,-.52, -.48,1.06,-.38, .7,-.65,.25, .42,-.07,-.5, -.42,.07,.5],
 // 启动步落地：双脚大幅分开，上身挺直，两臂张开
 split:[0,-.26,.045, 0,.2,0, 0,.45,0, .48,1.04,-.44, -.1,.64,-.7, -.66,1.09,-.24, .75,-.55,.3, .56,.02,-.72, -.56,.02,.72],
 // 后退途中：侧身，拍竖在身侧，左手弯在胸前
 back:[.04,-.17,.03, -1.2,.08,.03, -1.45,.1,.05, .46,1.3,.2, .05,.97,.05, -.02,1.42,-.5, .55,-.75,.5, .26,.32,-1.55, -.16,-.3,-.95],
 bback:[-.03,-.18,.03, 1.45,.1,0, 1.9,.2,0, -.3,1.14,.12, -.4,.85,.3, -.4,.98,.34, .2,-.5,-.85, -.24,.3,1.9, .14,-.2,1.3],
 // 上网途中：左臂向侧后平伸，拍头在前
 fwd:[0,-.18,-.02, -.15,.25,0, -.25,.46,.02, .42,1.12,-.5, .05,.5,-.86, -.7,1.16,.1, .7,-.6,.3, .16,0,-.1, -.15,0,.1],
 // 转身追后场球：冲刺；正手一侧（R）从右后方甩到左上；背对网（Q）从身前往外往后甩
 rrun:[0,-.11,-.05, 0,.24,0, 0,.46,0, .36,1.06,-.36, .08,.6,-.78, -.38,1.08,-.28, .6,-.6,.5, .11,-.12,-.04, -.11,.12,.04],
 Rprep:[.04,-.2,-.08, -.15,.3,0, -.35,.58,-.06, .58,1.06,.02, .45,.5,.6, -.52,1.18,-.36, .7,-.55,.45, .34,-.42,-.35, -.16,.42,.1],
 Rload:[.06,-.28,-.12, -.2,.34,0, -.5,.7,-.08, .6,.94,.08, .75,-.12,.62, -.64,1.22,-.22, .7,-.3,.5, .36,-.5,-.35, -.18,.46,.1],
 Rhit:[.06,-.3,-.16, -.05,.34,0, -.15,.66,-.06, 0,0,0, 0,0,0, -.74,1.24,-.08, .75,-.5,.2, .38,-.52,-.3, -.2,.48,.1],
 Rf1:[.02,-.22,-.12, .25,.24,0, .55,.4,0, .16,1.2,-.62, -.6,.74,-.3, -.7,1.3,-.26, .8,-.35,-.2, .34,-.44,-.2, -.2,.42,.15],
 Rf2:[0,-.15,-.06, .3,.2,0, .6,.3,0, -.08,1.24,-.5, -.55,.72,.42, -.62,1.28,-.42, .7,-.5,-.4, .24,-.26,-.15, -.2,.24,.2],
 Qprep:[-.02,-.2,-.08, .3,.32,0, .5,.58,.04, .1,1.04,-.44, -.55,.6,-.5, -.52,1.12,.1, .7,-.55,-.2, .3,-.46,-.1, -.2,.4,.2],
 Qload:[0,-.28,-.12, .3,.36,0, .55,.7,.05, .06,.92,-.46, -.8,-.05,-.5, -.62,1.14,.2, .75,-.3,-.3, .32,-.5,-.1, -.2,.46,.2],
 Qhit:[.04,-.3,-.16, .05,.34,0, .1,.64,-.02, 0,0,0, 0,0,0, -.72,1.2,.24, .75,-.5,-.1, .34,-.54,-.2, -.2,.48,.15],
 Qf1:[.02,-.22,-.1, -.2,.24,0, -.4,.4,0, .62,1.24,-.22, .72,.55,.3, -.74,1.24,-.1, .6,-.6,.3, .32,-.44,-.2, -.2,.42,.2],
 Qf2:[0,-.15,-.06, -.25,.2,0, -.5,.3,0, .62,1.32,.0, .5,.75,.45, -.64,1.24,-.36, .6,-.6,.4, .24,-.26,-.15, -.2,.24,.2],
 // 击球后挺身小跑回中
 jog:[0,-.11,0, 0,.14,0, 0,.3,0, .38,1.04,-.32, -.08,.7,-.72, -.38,1.0,-.24, .55,-.5,.6, .12,0,-.1, -.12,0,.1],
 relax:[0,-.015,0, 0,.02,0, 0,.05,0, .37,.94,-.12, .34,-.38,-.86, -.3,.88,-.06, .5,-.3,.8, .13,.03,-.2, -.13,-.03,.2],
 // 架拍：侧身，左手指球，拍举在头侧
 prep:[.07,-.15,.17, -1.2,.0,.08, -1.5,-.1,.2, .42,1.6,.32, -.1,.95,-.3, -.18,1.96,-.46, .75,-.1,.65, .3,.48,-1.5, -.2,-.4,-.7],
 // 引拍：转髋，拍头落到背后
 load:[.05,-.1,.08, -.62,.02,0, -1.12,-.24,.08, .42,1.72,.3, .22,-.8,.55, -.5,1.66,-.4, .9,.42,0, .34,.46,-1.3, -.24,-.38,-.4],
 // 肘带前臂
 lag:[0,.0,-.04, .06,.08,-.05, -.22,-.06,-.16, .33,1.93,.06, .3,-.35,.88, -.42,1.14,-.16, .8,.4,-.5, .34,.34,-.9, -.24,-.3,0],
 hit:[0,.02,-.1, .34,.14,-.1, .46,.2,-.34, 0,0,0, 0,0,0, -.22,1.02,-.1, .85,-.05,.1, .3,.1,-.6, -.22,-.12,.1],
 sm1:[0,-.05,-.16, .5,.32,0, .8,.62,-.1, .14,1.44,-.84, -.14,-.72,-.68, -.2,1.02,-.26, .8,-.45,.1, .18,-.28,-.2, -.18,.1,.4],
 sm2:[0,-.3,-.18, .55,.46,0, .95,.88,.02, -.26,.78,-.56, -.55,-.6,-.35, -.34,.94,-.3, .7,-.6,.25, .2,-.5,-.1, -.24,.42,.5],
 cl1:[0,0,-.12, .42,.16,0, .62,.24,-.12, .16,1.76,-.74, -.1,.1,-.99, -.2,1.06,-.28, .8,-.4,.1, .18,-.22,-.2, -.18,.06,.3],
 cl2:[0,-.22,-.14, .5,.3,0, .8,.52,.02, -.2,.92,-.58, -.6,-.6,-.3, -.38,.98,-.26, .7,-.6,.2, .2,-.44,-.1, -.22,.38,.5],
 dr1:[0,0,-.08, .22,.14,0, .34,.22,-.08, .2,1.78,-.6, -.02,.1,-.98, -.24,1.08,-.3, .8,-.45,.1, .18,-.12,-.3, -.18,.0,.25],
 dr2:[0,-.12,-.1, .28,.24,0, .4,.4,0, .14,1.3,-.62, -.08,.25,-.95, -.38,1.04,-.2, .7,-.5,.1, .22,-.34,-.15, -.22,.28,.4],
 // 低手：弓步
 lprep:[.08,-.34,-.1, -.3,.26,.03, -.42,.46,.05, .5,1.05,-.42, .5,.62,.5, -.66,1.16,.5, .7,-.5,.45, .2,-.66,-.12, -.18,.56,.85],
 lload:[.08,-.38,-.12, -.22,.28,.03, -.32,.52,.06, .46,.86,-.46, .5,-.72,.3, -.7,1.16,.54, .7,-.45,.4, .2,-.7,-.12, -.18,.56,.85],
 lhit:[.08,-.4,-.14, -.06,.3,.03, -.04,.54,.05, 0,0,0, 0,0,0, -.7,1.2,.56, .6,-.6,.4, .2,-.7,-.1, -.18,.56,.85],
 lf1:[.05,-.34,-.2, .1,.24,0, .28,.36,-.03, .14,1.36,-.78, -.1,.85,-.5, -.66,1.14,.46, .75,-.4,-.1, .2,-.68,-.1, -.18,.54,.8],
 lf2:[.02,-.28,-.16, .18,.18,0, .46,.2,-.05, -.1,1.6,-.54, -.62,.7,.33, -.58,1.08,.34, .7,-.3,-.3, .2,-.62,-.1, -.18,.5,.7],
 // 双打等球：dd 等对方下压（脚开 1.1 米、蹲低、手放到大腿高度、拍头在身前），dn 网前等着封（拍子举在胸前），df 平抽中场
 dd:[0,-.38,.07, .03,.38,0, .06,.74,0, .37,.78,-.4, -.42,.12,-.9, -.34,.85,-.34, .88,-.3,.12, .57,-.1,-.5, -.55,.1,.5],
 dn:[0,-.23,-.03, -.04,.27,0, -.06,.54,0, .3,1.17,-.52, -.3,.8,-.52, -.4,1.06,-.36, .85,-.5,.15, .42,-.24,-.3, -.38,.16,.3],
 df:[.01,-.29,-.02, -.03,.32,0, -.05,.64,0, .32,.97,-.5, -.4,.5,-.76, -.42,.95,-.3, .85,-.45,.15, .4,-.36,-.3, -.4,.28,.4],
 // 正手平抽：手肘在身前，只往后引一点，前臂弹出去马上停住
 fprep:[.04,-.27,.0, -.2,.27,.02, -.4,.5,.03, .5,1.14,-.16, .52,.78,.2, -.46,1.02,-.3, .8,-.42,.25, .4,-.42,-.35, -.4,.28,.4],
 fhit:[.04,-.26,-.1, .02,.28,0, .08,.5,0, 0,0,0, 0,0,0, -.5,1.0,-.08, .8,-.42,.2, .4,-.42,-.35, -.4,.28,.4],
 ff1:[.02,-.26,-.12, .1,.28,0, .22,.48,0, .12,1.2,-.78, -.6,.25,-.76, -.5,1.0,-.04, .78,-.4,.0, .4,-.42,-.35, -.4,.28,.4],
 // 反手平抽：手肘抬在身前，拇指顶，前臂往外弹
 gprep:[-.02,-.27,-.02, .24,.28,0, .46,.5,0, -.02,1.14,-.42, -.82,.5,.1, -.44,.96,.1, .82,-.1,-.5, .4,-.4,-.2, -.4,.26,.45],
 ghit:[-.02,-.26,-.1, .14,.28,0, .26,.48,0, 0,0,0, 0,0,0, -.48,.96,.2, .82,-.15,-.45, .4,-.4,-.2, -.4,.26,.45],
 gf1:[0,-.26,-.12, .04,.27,0, .06,.46,0, .22,1.24,-.74, .3,.5,-.8, -.5,.98,.16, .85,-.25,-.1, .4,-.4,-.2, -.4,.26,.45],
 // 接杀：脚不动，从蹲着的姿势用手腕把球挡回去或挑起来
 uprep:[.03,-.38,.04, -.1,.37,.02, -.16,.7,.04, .48,.8,-.24, .5,-.25,-.55, -.4,.88,-.2, .9,-.25,.3, .57,-.1,-.5, -.55,.1,.5],
 uhit:[.04,-.38,-.03, -.02,.36,.02, .02,.66,.04, 0,0,0, 0,0,0, -.46,.92,-.06, .85,-.35,.3, .57,-.1,-.5, -.55,.1,.5],
 uf1:[.02,-.34,-.06, .05,.32,0, .14,.54,0, .22,1.2,-.66, -.2,.75,-.62, -.48,.96,-.02, .8,-.35,.05, .57,-.1,-.5, -.55,.1,.5],
 vprep:[-.04,-.38,.02, .2,.37,-.02, .4,.68,-.03, -.04,.82,-.42, -.72,-.2,-.35, -.46,.88,.06, .85,0,-.5, .57,-.04,-.4, -.55,.12,.6],
 vhit:[-.05,-.38,-.04, .14,.36,-.02, .28,.64,-.03, 0,0,0, 0,0,0, -.5,.9,.16, .85,-.1,-.45, .57,-.04,-.4, -.55,.12,.6],
 vf1:[-.02,-.33,-.06, .04,.31,0, .08,.52,0, .1,1.2,-.68, .15,.78,-.6, -.5,.96,.12, .85,-.2,-.2, .57,-.04,-.4, -.55,.12,.6],
 // 封网：拍子本来就举着，往前下方短短一点，不收到身后
 nprep:[.04,-.12,-.04, -.12,.14,0, -.2,.22,.01, .34,1.54,-.4, .12,.9,-.05, -.46,1.2,-.26, .8,-.45,.25, .3,-.42,-.15, -.3,.26,.5],
 nf1:[.04,-.13,-.15, .04,.18,0, .08,.3,-.02, .24,1.48,-.78, -.05,-.1,-.95, -.48,1.1,.04, .78,-.5,.15, .3,-.42,-.15, -.3,.26,.5],
 // 平抽
 mprep:[.06,-.24,0, -.5,.18,.02, -.92,.34,.04, .54,1.24,.12, .35,.62,.7, -.46,1.12,-.36, .7,-.35,.6, .42,-.06,-.6, -.36,.1,.3],
 mhit:[.04,-.24,-.08, .08,.2,0, .2,.36,0, 0,0,0, 0,0,0, -.5,1.04,-.08, .75,-.4,.2, .42,-.12,-.5, -.36,.1,.3],
 mf1:[.0,-.23,-.1, .28,.2,0, .56,.36,0, -.06,1.26,-.7, -.78,.15,-.6, -.52,1.04,.06, .7,-.35,-.4, .4,-.12,-.4, -.36,.1,.3],
 // 反手
 bprep:[-.06,-.26,-.06, .62,.2,-.02, 1.18,.36,-.04, -.34,1.14,-.16, -.45,.6,.66, -.56,.92,.24, .8,.05,-.6, .1,-.56,.6, -.22,.34,1.0],
 bhit:[-.06,-.26,-.12, .42,.22,0, .68,.36,-.02, 0,0,0, 0,0,0, -.6,1.0,.32, .75,-.15,-.5, .1,-.58,.5, -.22,.36,.95],
 bf1:[-.03,-.22,-.12, .16,.18,0, .2,.26,0, .36,1.34,-.66, .72,.5,-.48, -.64,1.06,.36, .75,-.45,0, .1,-.56,.45, -.22,.34,.85],
 // 双脚起跳杀球（参考真人视频）：深蹲→展臂起跳→挺胸反弓→鞭打→收腹→左脚先落地
 j0:[.02,-.34,.1, -.45,.4,0, -.55,.66,.05, .44,.8,-.12, .5,-.62,-.3, -.27,1.2,-.42, .6,-.2,.7, .17,.1,-.7, -.13,-.12,-.35],
 j1:[.0,.0,.04, -.55,.02,0, -.75,-.02,.02, .6,1.26,.04, .95,.06,.12, -.24,1.96,-.34, .3,-.6,.7, .12,.1,-.6, -.1,.02,-.3],
 j2:[.0,.02,.0, -.6,-.05,.02, -.92,-.17,.08, .64,1.44,.12, .9,.4,.16, -.2,2.08,-.24, .45,-.6,.6, .12,.1,-.6, -.1,.02,-.3],
 j3:[.0,.02,-.04, -.4,-.12,-.03, -.6,-.32,-.06, .48,1.66,.17, .42,.88,.12, -.74,1.42,-.04, .8,-.1,.35, .12,.1,-.5, -.1,.02,-.2],
 j4:[-.02,.02,-.04, -.12,-.06,-.08, -.2,-.17,-.24, .33,1.84,.1, .28,-.4,.88, -.56,1.08,.02, .85,.4,-.3, .12,.1,-.4, -.1,.02,-.1],
 jhit:[-.05,.02,-.02, .12,.12,-.12, .24,.14,-.4, 0,0,0, 0,0,0, -.13,1.1,-.22, .9,.05,-.05, .12,0,-.3, -.1,-.04,0],
 jf1:[-.04,.0,.02,.2,.2,-.1,.4,.42,-.32,0.31,1.58,-0.78,.05,-.5,-.86,-.14,1.08,-.24,0.8,-0.4,0.1,.14,0,-.3,-.1,-.04,0],
 jf2:[-.02,-.03,.04,.25,.26,-.04,.5,.64,-.16,0.04,1.0,-0.7,-.78,-.45,-.25,-.24,1.1,-.36,0.7,-0.6,0.2,.3,.1,-.35,-.1,-.05,0],
 jf3:[-.02,-.1,.04, .1,.26,.02, .12,.56,.02, .44,.86,-.3, .5,-.74,-.25, -.6,1.16,-.38, .6,-.2,.6, .4,.22,-.5, -.1,-.04,.05],
 jf4:[.04,-.24,.06, 0,.3,.03, -.02,.58,.05, .43,.84,-.28, .42,-.62,-.5, -.4,.86,-.26, .6,-.3,.6, .36,.2,-.45, -.14,-.06,.1],
 // 鱼跃：蹬地→腾空伸展→腹部滑行→撑起→跪起
 d0:[0,-.3,-.04, 0,.7,0, 0,.85,0, .34,.86,-.55, .1,.05,-.99, -.32,.75,-.3, .6,-.4,.3, .13,.1,0, -.12,.42,0],
 d1:[0,-.52,-.06, 0,1.16,0, 0,1.28,0, .2,.5,-.92, .02,0,-1, -.3,.34,-.6, .7,.1,.2, .13,.82,0, -.13,.9,0],
 d2:[0,-.8,0, 0,1.46,0, 0,1.36,0, .24,.12,-.86, .12,.04,-.99, -.34,.08,-.52, .8,-.1,.3, .12,.84,0, -.14,.86,0],
 d3:[0,-.6,.06, 0,1.1,0, 0,1.02,0, .3,.09,-.46, .5,.02,-.86, -.3,.07,-.4, .8,.2,.3, .12,.62,0, -.14,.5,0],
 d4:[0,-.42,.08, 0,.55,0, 0,.72,0, .34,.5,-.34, .3,.1,-.95, -.28,.46,-.28, .6,-.4,.5, .14,-.22,0, -.14,.36,0],
 // 头顶后场：髋和上体向右后方转得更多
 hprep:[.0,-.16,.16, -1.5,.0,-.04, -1.9,-.12,.04, .28,1.64,.36, -.12,.95,-.28, -.32,1.94,-.36, .7,-.2,.7, .26,.5,-1.8, -.22,-.36,-1.0],
 hload:[-.06,-.06,.08, -.9,.02,-.08, -1.35,-.3,-.16, .3,1.74,.28, .2,-.8,.55, -.6,1.6,-.2, .9,.4,0, .28,.46,-1.5, -.26,-.34,-.7],
 // 反手后场：上体左转，右肩对网，肘先抬起
 Bprep:[-.08,-.22,.1, 1.6,.12,0, 2.2,.2,0, -.34,1.18,.16, -.35,.88,.3, -.36,.96,.42, .1,-.55,-.85, -.44,.5,2.1, .14,-.2,1.35],
 Bload:[-.09,-.18,.1, 1.62,.08,0, 2.15,.08,0, -.3,1.46,.1, -.5,-.72,.48, -.36,.94,.44, .05,.55,-.85, -.46,.52,2.1, .14,-.2,1.35],
 Bhit:[-.1,-.04,.06, 1.4,.04,0, 1.75,-.06,-.08, 0,0,0, 0,0,0, -.4,.94,.46, .25,.2,-.95, -.46,.52,2.0, .14,-.2,1.3],
 Bf1:[-.08,-.08,.04, 1.25,.06,0, 1.5,.02,-.05, -.12,1.74,-.36, .1,.62,-.78, -.42,.96,.42, .4,.1,-.9, -.44,.48,1.8, .14,-.18,1.1],
 Bf2:[-.04,-.16,0, .7,.14,0, .85,.26,0, .1,1.4,-.5, -.05,.75,-.65, -.34,1.02,.1, .7,-.4,-.4, -.1,.24,.8, -.14,-.12,.7],
 // 发球
 serve:[.03,-.05,.06, -.6,.05,.02, -.85,.12,.03, .43,1.06,.2, .5,-.4,.77, -.04,1.1,-.5, .6,-.1,.8, .17,.26,-1.0, -.08,-.28,-.2],
 sload:[.03,-.07,.02, -.35,.08,.02, -.6,.2,.05, .4,.9,.08, .35,-.9,.25, -.06,1.1,-.5, .6,-.1,.8, .17,.26,-.9, -.08,-.28,-.2],
 shit:[.14,-.4,-.02, -.35,.22,-.12, -.5,.42,-.18, 0,0,0, 0,0,0, -.76,1.14,.2, .55,-.75,.4, .88,-.14,-1.25, -.64,.14,-.1],
 win:[0,-.07,0, .15,-.02,0, .2,.0,0, .42,1.04,-.2, .36,-.3,-.88, -.26,1.46,-.42, .5,-.2,.8, .22,.05,-.3, -.22,-.06,.3],
 lose:[0,-.05,0, 0,.1,0, 0,.34,0, .37,.9,-.2, .36,-.5,-.78, -.29,.86,-.18, .5,-.2,.8, .15,.03,-.2, -.15,-.03,.2]};
const JL=[[-.27,[.12,.1,0,.2,-.11,.02,0,.2]],[-.2,[.11,.2,.02,1.15,-.11,.14,0,1.15]],[-.1,[.17,.46,.36,1.4,-.17,.46,.1,1.2]],[-.015,[.17,.48,.42,1.45,-.2,.5,.13,1.2]],[.055,[.13,.02,.02,.5,-.11,-.04,0,.45]],[.16,[.2,.06,.05,.45,-.09,-.04,0,.4]],[.3,[.44,.28,.16,.5,-.1,-.04,0,.25]]];
const mixK=(ks,t)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){let u=(t-ks[i-1][0])/(ks[i][0]-ks[i-1][0]);u=u*u*(3-2*u);return ks[i-1][1].map((v,k)=>mix(v,ks[i][1][k],u))}return ks[ks.length-1][1]};
const HB=PZ.back.slice();HB[3]=-1.3;HB[6]=-1.5;HB[23]=-1.7;HB[26]=-1.1;const EL=1.08,WR=2.05,KN=1.05,N=27,HX=9,RX=12;
function keys(ks,t){const n=ks.length;if(t<=ks[0][0])return ks[0][1];if(t>=ks[n-1][0])return ks[n-1][1];let i=1;while(t>ks[i][0])i++;const a=ks[i-1],b=ks[i],p=ks[i-2],q=ks[i+1],H_=b[0]-a[0],u=(t-a[0])/H_,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=-2*u3+3*u2,h3=u3-u2,o=new Array(N);
 for(let k=0;k<N;k++){const A_=a[1][k],B_=b[1][k],s=(B_-A_)/H_;let m0=0,m1=0;if(p){const s0=(A_-p[1][k])/(a[0]-p[0]);m0=s0*s>0?2*s0*s/(s0+s)*1.15:0}if(q){const s1=(q[1][k]-B_)/(q[0]-b[0]);m1=s1*s>0?2*s1*s/(s1+s)*1.15:0}o[k]=A_*h0+m0*H_*h1+B_*h2+m1*H_*h3}return o}

/* 皮肤：眉毛、嘴唇、毛孔、胡茬直接在着色器里画，近看也清楚 */
function skinMat(j,idx){const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.56,sheen:.12,sheenRoughness:.5,sheenColor:new T.Color('#ff8a66'),side:2});m.userData.sw={value:.12};
 m.onBeforeCompile=s=>{s.uniforms.uSwt=m.userData.sw;s.uniforms.uE={value:j.eyeR};s.uniforms.uM={value:j.mouth};s.uniforms.uB={value:[.2,.5,.22][idx]||.1};s.uniforms.uFp=m.userData.fp={value:m.userData.fp0||0};s.uniforms.uSh={value:new T.Vector2(Math.abs(j.ua1R.x),j.ua1R.y)};
  s.vertexShader='varying vec3 vP;attribute float tk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;transformed-=objectNormal*tk*.017;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q_=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.055*tk,1.);gl_Position.z=q_.z/q_.w*gl_Position.w;}');
  s.fragmentShader=`varying vec3 vP;uniform vec3 uE,uM;uniform float uB,uFp,uSwt;uniform vec2 uSh;float kLip=0.,kPor=0.,kH=0.,kOil=0.,kDt=0.;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(uFp>.5){float nr_=smoothstep(.06,.1,length(vViewPosition)),ds_=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(vP.y>uSh.y+.01&&abs(vP.x)<uSh.x*.75||ds_>=nr_)discard;}
{vec3 c=diffuseColor.rgb;float fw=fwidth(vP.y)*1.2,det=clamp(1.-fw/.0016,0.,1.);
 if(vP.y>uM.y-.07&&vP.y<uE.y+.12&&abs(vP.x)<.1){float ax=abs(vP.x),front=smoothstep(uE.z+.045,uE.z+.015,vP.z);
  kPor=(n3(vP*1500.)-.5)*det;c*=1.+.10*kPor+.10*(n3(vP*260.)-.5)+.06*(n3(vP*90.)-.5);
  c=mix(c,c*vec3(1.06,.86,.84),.5*front*smoothstep(.5,.75,n3(vP*70.+7.)));
  // 眉毛
  float t=(ax-.0125)/.041,ye=uE.y+.0178+.0055*sin(clamp(t,0.,1.)*2.4)-.0045*t,hh=.0052*(1.-.62*t*t)*smoothstep(-.02,.22,t),d=abs(vP.y-ye-.0004*(n3(vP*700.)-.5)*4.);
  float e=smoothstep(hh+.0011+fw,hh-.0016,d)*smoothstep(-.03,.06,t)*smoothstep(1.12,.95,t),hs=n3(vec3((vP.x>0.?1.:-1.)*vP.x*650.+(vP.y-ye)*-520.,(vP.y-ye)*170.,3.));
  c=mix(c,vec3(.022,.016,.013),front*e*mix(.78,smoothstep(.12,.62,hs)*.4+.58,det));
  // 双眼皮与下眼睑
  float ex=(ax-uE.x)/.017,lid=uE.y+.0098-.0048*ex*ex;c*=1.-.42*front*smoothstep(.0011+fw,.0,abs(vP.y-lid))*smoothstep(1.15,.7,abs(ex));
  // 嘴唇
  float x=ax/.0245,bow=.0016*exp(-ax*ax/.00001),up=.0078*(1.-pow(x,1.7))-bow,lo=-.0098*(1.-pow(x,2.2)),y=vP.y-uM.y-.0012*x*x;
  float l=front*step(x,1.)*smoothstep(-.0011-fw,.0009,up-y)*smoothstep(-.0016-fw,.0012,y-lo);float g=.9+.16*n3(vec3(vP.x*1700.,vP.y*200.,1.));
  vec3 lc=c*(y>0.?vec3(.80,.56,.55):vec3(.94,.66,.64))*g;c=mix(c,lc,l*.85);kLip=l;
  c*=1.-.62*front*smoothstep(.0011+fw,.0,abs(y+.0002))*smoothstep(1.08,.85,x);
  c*=1.-.16*front*exp(-pow((vP.y-uM.y+.0135)/.0032,2.)-pow(vP.x/.013,2.));
  // 胡茬
  float bd=smoothstep(uM.y+.018,uM.y+.006,vP.y)*(1.-l)*(1.-.75*smoothstep(uM.y-.004,uM.y+.012,vP.y)*smoothstep(.024,.034,ax))*smoothstep(uE.z+.075,uE.z+.03,vP.z);c=mix(c,c*vec3(.5,.52,.56),uB*bd*mix(.55,smoothstep(.45,.75,n3(vP*1300.+3.)),det));
 }else{ // 身体：血色深浅、晒痕、细纹
  float a=n3(vP*38.),b=n3(vP*95.+4.);c*=1.+.07*(n3(vP*240.)-.5)+.08*(b-.5);c=mix(c,c*vec3(1.05,.84,.80),.34*smoothstep(.46,.82,a));c=mix(c,c*vec3(.93,1.0,.97),.22*smoothstep(.55,.9,n3(vP*vec3(26.,60.,26.)+9.)));
 }
 kDt=det;kH=(n3(vP*900.)*.55+n3(vP*1900.)*.3)*.00010*det+n3(vP*330.)*.00012*clamp(1.-fw/.004,0.,1.);
 kOil=smoothstep(.45,.75,n3(vP*55.+2.))*.5+.5;if(vP.y>uM.y-.05&&abs(vP.x)<.07)kOil=max(kOil,.9*smoothstep(.045,.0,abs(vP.x))*step(uE.z-.02,-vP.z+.02+uE.z));
 diffuseColor.rgb=c*vec3(1.13,.985,.87);${idx===2?'if(vP.y<'+(j.sh1R.y-.12).toFixed(3)+')diffuseColor.rgb=vec3(.013,.013,.015);':''}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.16*kLip+.25*kPor-kOil*(.07+.26*uSwt)-uSwt*.1*smoothstep(.62,.8,n3(vP*420.))*kDt,.2,.9);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sp=-vViewPosition,sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection,hh=kH+uSwt*.00035*smoothstep(.66,.78,n3(vP*300.+5.))*kDt;vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}`).replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;','vec3 w_=vec3(.34,.13,.07),sn_=clamp((vec3(dot(geometryNormal,directLight.direction))+w_)/(1.+w_),0.,1.);vec3 irradiance=mix(sn_*sn_*(3.-2.*sn_),sn_,.6)*directLight.color;'))};return m}

/* ---------- 真人动作库 ---------- */
const MO=AV&&AV.mo?(()=>{const b=AV.mo,n0=new DataView(b).getUint32(0,true),m=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n0))),n=m.n,C=m.c,I=new Int16Array(b,4+n0,n*C),A=new Float32Array(n*C);for(let c=0;c<C;c++){let v=0;for(let i=0;i<n;i++){v+=I[c*n+i];A[i*C+c]=v/4000}}
 const ck=new Uint8Array(n),nh=new Int32Array(n).fill(-1),ph=new Int32Array(n).fill(-1),ht=new Uint8Array(n),V2=new Float32Array(n*2),on=[new Int32Array(n).fill(-1),new Int32Array(n).fill(-1)],sp=[];
 m.k.forEach((k,q)=>{let l=-1;for(let i=k.a;i<k.b;i++){ck[i]=q;const a=Math.max(k.a,i-2),z=Math.min(k.b-1,i+2);V2[i*2]=(A[z*C]-A[a*C])/(z-a)*30;V2[i*2+1]=(A[z*C+1]-A[a*C+1])/(z-a)*30}for(const[f,t]of k.h)ht[f]=t;for(let i=k.a;i<k.b;i++){if(ht[i])l=i;ph[i]=l}l=-1;for(let i=k.b-1;i>=k.a;i--){if(ht[i])l=i;nh[i]=l}for(const s of k.s)sp.push(Math.max(k.a,s-7));for(const s of[0,1]){let x=-1;for(let i=k.b-1;i>=k.a;i--){const c=A[i*C+25]>>s&1;if(c&&(i===k.a||!(A[(i-1)*C+25]>>s&1)))x=i;on[s][i]=x}}});
 const RT=[.95,1.25,1.6],RW=[.9,1.08,1.28],TT=[4.5,10.5,18];
 /* q: P 未来 0.15/0.35/0.6 秒要到的位置，v 速度，f 两脚现在的位置，c 是否踩着，y 骨盆朝向，ttc 几秒后击球，ty 可用的击球类型，ts 刚打完多久 */
 const cost=(j,R,q,lim)=>{const k=m.k[ck[j]],o=j*C;let c=0;for(let t=0;t<3;t++){const e0=j+TT[t]*R,e=Math.min(k.b-1,Math.round(e0)),dx=A[e*C]-A[o]-q.P[t][0],dz=A[e*C+1]-A[o+1]-q.P[t][1];c+=(dx*dx+dz*dz)*[7,5,3.2][t];if(e0>k.b)c+=.5}if(c>lim)return c;
  {const x=V2[j*2]*R-q.v[0],z=V2[j*2+1]*R-q.v[1];c+=(x*x+z*z)*.10}
  for(let s=0;s<2;s++){const x=A[o+9+s*5]-q.f[s][0],z=A[o+10+s*5]-q.f[s][1];c+=(x*x+z*z)*4.2;if((A[o+25]>>s&1)!==q.c[s])c+=.10}
  {let y=A[o+3]-q.y;y=Math.atan2(Math.sin(y),Math.cos(y));c+=y*y*.22}
  if(q.ttc!=null){const h_=nh[j];if(h_<0)c+=3;else{const d=(h_-j)/(30*R)-q.ttc;c+=Math.min(d*d,.3)*(q.ttc<.7?16:7);if(!(q.ty>>ht[h_]&1))c+=1.6}}
  else if(q.ts!=null){const p=ph[j];if(p<0)c+=1.2;else{const d=(j-p)/(30*R)-q.ts;c+=Math.min(d*d,.3)*8;if(!(q.ty>>ht[p]&1))c+=.8}}
  else{const h_=nh[j];if(h_>=0&&h_-j<12)c+=.7}
  return c+(R-(q.w?1.05:1.2))**2*.25};
 const find=(q,best=1e9)=>{let bj=-1,br=1.2;for(const k of m.k)if((k.w|0)===(q.w|0))for(let j=k.n==='S'?k.a+42:k.a;j<k.b-6;j+=2)for(const R of q.w?RW:RT){const c=cost(j,R,q,best);if(c<best){best=c;bj=j;br=R}}return[bj,br,best]};
 const jk=m.k.find(k=>k.n==='S');return{js:jk?jk.a:null,A,C,n,k:m.k,ck,nh,ph,ht,V2,on,sp,cost,find}})():null;
/* ---------- 真人模型 ---------- */
const AT={},AW=[],atex=(n,o={})=>{if(AT[n])return AT[n];let ok,no;const w=new Promise((a,b)=>{ok=a;no=b}),t=new T.TextureLoader().load(AV.u(n),x=>{const i=x.image;if(!hq&&i.width>=1536){const c=document.createElement('canvas');c.width=i.width>>1;c.height=i.height>>1;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);x.image=c;x.needsUpdate=true}ok()},undefined,no);w.catch(()=>{});AW.push(w);t.anisotropy=8;t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;return AT[n]=t},AG={},AS={};
if(AV)for(const a of[AV,...(AV.ex||[])])for(const k in a.meta.parts)AS[k]=a;
const htex=tg=>{const k='av_'+tg;return[atex(k+'.webp'),atex(k+'n.webp',{data:1}),AS[tg+'h']?atex(k+'h.webp'):null]},HL={};
/* 需要时才下载一张脸 */
const need=tg=>HL[tg]||(HL[tg]=(async()=>{if(!AS[tg]){const s=await AV.get('av_'+tg+'.bin');for(const k in s.meta.parts)AS[k]=s;AV.meta['g_'+tg]=s.meta['g_'+tg]}const a=AW.length;htex(tg);await Promise.all(AW.slice(a))})().catch(e=>{HL[tg]=null;throw e}));
function ageo(n,slots){if(AG[n])return AG[n];const S_=AS[n],d=S_.meta.parts[n],b=S_.buf,o=S_.off,g=new T.BufferGeometry(),k=d.n,P=new Int16Array(b,o+d.pos,k*3),p=new Float32Array(k*3);for(let i=0;i<k*3;i++)p[i]=P[i]/16000;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o+d.nor,k*3),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,o+d.uv,k*2),2,true));if(d.uf!=null)g.setAttribute('uf',new T.BufferAttribute(new Uint16Array(b,o+d.uf,k*2),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,o+d.si,k*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,o+d.sw,k*4),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b,o+d.idx,d.f*3),1));
 if(d.m){g.morphAttributes.position=d.m.map(([c,i0,v0])=>{const f=new Float32Array(k*3);if(c){const ix=new Uint16Array(b,o+i0,c),v=new Int16Array(b,o+v0,c*3);for(let i=0;i<c;i++)for(let a=0;a<3;a++)f[ix[i]*3+a]=v[i*3+a]/64000}return new T.BufferAttribute(f,3)});g.morphTargetsRelative=true}
 if(n==='body'){const w=new Float32Array(k);for(let i=0;i<k;i++){const x=Math.abs(p[i*3]),y=p[i*3+1],u=clamp((1.27-y)/.30,0,1)*clamp((y-.90)/.04,0,1);w[i]=x<.235?u*u:0}g.setAttribute('cw',new T.BufferAttribute(w,1))}
 return AG[n]=g}
const WRAP=T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;','vec3 w_=vec3(.24,.085,.045)*gSk*smoothstep(.08,.6,dot(geometryNormal,geometryViewDir)),sn_=clamp((vec3(dot(geometryNormal,directLight.direction))+w_)/(1.+w_),0.,1.);vec3 irradiance=mix(sn_,sn_*sn_*(3.-2.*sn_),.35*gSk)*directLight.color;');
/* 场边人员：西装身体 + 头 */
function ofParts(j,put,opt){const hd=opt.hd,fp={value:0},sm=new T.MeshStandardMaterial({map:atex('av_suit.webp'),normalMap:atex('av_suitn.webp',{data:1}),roughness:.82,side:2,envMapIntensity:.4});sm.userData={sw:{value:0},fp,fp0:0};
 sm.onBeforeCompile=q=>{Object.assign(q.uniforms,{uPt:{value:new T.Color(opt.pt||'#a8977c')},uJk:{value:new T.Color(opt.jk||'#1d2430')},uTn:sm.userData.tn});q.vertexShader='varying vec3 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader='varying vec3 vP;uniform vec3 uPt,uJk,uTn;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 b0=diffuseColor.rgb;float l_=dot(b0,vec3(.3,.59,.11)),sk=smoothstep(1.35,1.7,b0.r/max(b0.b,.001))*smoothstep(.10,.2,l_),dk=(1.-sk)*(1.-smoothstep(.05,.12,l_));float d_=clamp(l_/.0125,.15,1.9);
 vec3 t_=mix(uPt*clamp(mix(1.,d_,.55),.3,1.35),uJk*mix(1.,d_,.7),smoothstep(.93,.95,vP.y));if(vP.y<.095)t_=vec3(.02)*d_;diffuseColor.rgb=mix(b0,t_,dk);diffuseColor.rgb*=mix(vec3(1.),uTn,sk);if(!gl_FrontFacing)diffuseColor.rgb*=.4;}`)};sm.userData.tn={value:new T.Color(...(opt.tn||[1,1,1]))};
 const fm=put(ageo('suit'),sm),hm=new T.MeshStandardMaterial({map:atex('av_'+hd+'.webp'),normalMap:atex('av_'+hd+'n.webp',{data:1}),roughness:.6,side:2,envMapIntensity:.5}),hM=put(ageo(hd),hm);if(opt.tn)hm.color.setRGB(...opt.tn);fm.morphTargetInfluences=hM.morphTargetInfluences;
 let haM={material:{}};if(AS[hd+'h']){const ht=atex('av_'+hd+'h.webp');haM=put(ageo(hd+'h'),new T.MeshStandardMaterial({map:ht,alphaTest:.3,side:2,roughness:.8,envMapIntensity:.15}))}
 return{set:null,fo:null,fm,eyM:{visible:true},CL:{uFq:{value:0},uSw:{value:V()},uCt:{value:0}},shM:{material:{map:null}},gs:null,srM:{material:{color:new T.Color()}},haM,haS:null}}
function avParts(idx,j,put,rcol,print,opt){const hd='h'+idx,fpU={value:0},swU={value:.12},CL={uFq:fpU,uSw:{value:V()},uCt:{value:0}},jt=cloth(print,1024,1024),sc=new T.Color(opt.sh),tone=new T.Color(...AV.meta['g_'+hd]);
 const bm=new T.MeshStandardMaterial({map:atex('av_body.webp'),normalMap:atex('av_bnor.webp',{data:1}),normalScale:new T.Vector2(1,1),roughness:.6,side:2,envMapIntensity:.55}),U={uFq:fpU,uSwt:swU,uSw:CL.uSw,uCt:CL.uCt,uMk:{value:atex('av_mask.webp',{data:1})},uJ:{value:jt},uTn:{value:tone},uSc:{value:sc},uWp:{value:j.handR.clone()},uWd:{value:V().subVectors(j.fa2R,j.handR).normalize()},uWc:{value:new T.Color(rcol)}};bm.userData={sw:swU,fp:fpU,fp0:0};
 bm.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader='attribute vec2 uf;attribute float cw;varying vec2 vF;varying vec3 vP;uniform vec3 uSw,uWp,uWd;uniform float uCt;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vF=uf;{float wt=dot(position-uWp,uWd);transformed+=objectNormal*step(.3,position.x)*.0032*smoothstep(.022,.034,wt)*(1.-smoothstep(.078,.090,wt));}').replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed+=uSw*cw+objectNormal*cw*length(uSw)*(.10*sin(position.x*38.+uCt*17.)+.08*sin(position.y*31.-uCt*13.+position.z*27.));');
  q.fragmentShader='varying vec2 vF;varying vec3 vP;uniform sampler2D uMk,uJ;uniform vec3 uTn,uSc,uWp,uWd,uWc;uniform float uFq,uSwt;float gSk=0.,gCl=0.;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
if(uFq>.5){float vd_=length(vViewPosition),nr_=smoothstep(.06,.1,vd_),ds_=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(ds_>=nr_)discard;}
{vec3 mk=texture2D(uMk,vMapUv).rgb,b0=diffuseColor.rgb;float cs=clamp(mk.r+mk.g+mk.b,0.,1.);gSk=1.-cs;gCl=clamp(mk.r+mk.g,0.,1.);float d_=pow(clamp(b0.g,0.,1.),.4545)*2.,rt=pow(d_,1.75);vec3 jc=texture2D(uJ,vF).rgb;
 diffuseColor.rgb=gSk*b0*uTn+(mk.r*jc*rt+mk.g*min(uSc,vec3(.80))*rt+mk.b*b0)/max(cs,1.)*step(.001,cs);if(vP.x>.3){float wt=dot(vP-uWp,uWd),wa=smoothstep(.0275,.0285,wt)*(1.-smoothstep(.0835,.0845,wt));vec3 bc=mix(vec3(.016,.018,.021),uWc,smoothstep(.049,.050,wt)*(1.-smoothstep(.061,.062,wt)))*(.82+.3*sin(wt*2600.)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,bc,wa);gSk*=1.-wa;gCl=max(gCl,wa);}if(!gl_FrontFacing)diffuseColor.rgb*=.4;}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.62,.52-.20*uSwt,gSk),.86,gCl);').replace('#include <lights_physical_pars_fragment>',WRAP)};
 const fm=put(ageo('body'),bm);
 const hm=new T.MeshStandardMaterial({map:atex('av_'+hd+'.webp'),normalMap:atex('av_'+hd+'n.webp',{data:1}),roughness:.55,side:2,envMapIntensity:.6});hm.onBeforeCompile=q=>{Object.assign(q.uniforms,{uFq:fpU,uSwt:swU});q.fragmentShader='uniform float uFq,uSwt;float gSk=1.,gE=0.;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
if(uFq>.5)discard;gE=step(.19,vMapUv.x)*step(vMapUv.x,.36)*step(vMapUv.y,.17);{float lm=dot(diffuseColor.rgb,vec3(.3,.59,.11));gSk=(1.-gE)*smoothstep(.02,.10,lm);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.72,.50-.18*uSwt,gSk),.10,gE);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n{float hF_=1.-max(gSk,gE);material.specularF90=1.-.85*hF_;material.specularColor*=1.-.45*hF_;}').replace('#include <lights_physical_pars_fragment>',WRAP)};
 const hM=put(ageo(hd),hm);hM.morphTargetInfluences=fm.morphTargetInfluences;
 const ht=atex('av_'+hd+'h.webp'),hh=new T.MeshStandardMaterial({map:ht,alphaTest:.3,alphaToCoverage:true,side:2,roughness:.75,envMapIntensity:.15}),haM=put(ageo(hd+'h'),hh);haM.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:ht,alphaTest:.42});
 hh.onBeforeCompile=q=>{q.uniforms.uFq=fpU;q.fragmentShader='uniform float uFq;\n'+q.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.15;material.specularColor*=.55;').replace('#include <map_fragment>','#include <map_fragment>\nif(uFq>.5)discard;')};
 const set=tg=>{const x=htex(tg);hM.geometry=ageo(tg);hm.map=x[0];hm.normalMap=x[1];haM.visible=!!x[2];if(x[2]){haM.geometry=ageo(tg+'h');hh.map=haM.customDepthMaterial.map=x[2]}tone.setRGB(...AV.meta['g_'+tg])};
 return{set,fo:null,fm,eyM:{visible:true},CL,shM:{material:{map:jt}},gs:null,srM:{material:{color:sc}},haM:{material:{}},haS:null}}
function make(idx,par,rcol,print,sty){const sty0=H.sty;if(sty&&idx!==2){H.sty=(H.sty||STY).slice();H.sty[idx]=sty}
 const D=H.c[idx],avt=!!AV,j={},j0=avt?AV.meta.j:D.j;for(const k in j0)j[k]=V(...j0[k]);const hs=j.pelvis.y/.972,g=new T.Group();par.add(g);
 const bones=H.b.map(n=>{const b=new T.Bone();b.name=n;b.position.copy(j[n]);g.add(b);return b}),B={};H.b.forEach((n,i)=>B[n]=bones[i]);
 const sk=new T.Skeleton(bones,H.b.map(n=>new T.Matrix4().makeTranslation(-j[n].x,-j[n].y,-j[n].z)));
 const put=(ge,m,sh=true)=>{const o=new T.SkinnedMesh(ge,m);o.bind(sk,new T.Matrix4());o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=true;g.add(o);return o},S=(o)=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,...o});
 const old_=()=>{
 const fo=FO&&FO.c[idx],gk=geo(D.p.skin);if(D.p.skin.m){gk.morphAttributes.position=D.p.skin.m.map(o2=>{const q=new Int8Array(raw,o2,D.p.skin.n*3),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/127*.04;return new T.BufferAttribute(f,3)});
  const h_=D.p.skin.h;if(h_){const ix=new Uint16Array(raw,h_[1],h_[0]);for(const o2 of h_.slice(2)){const q=new Int16Array(raw,o2,h_[0]*3),f=new Float32Array(D.p.skin.n*3);for(let i=0;i<h_[0];i++)for(let a=0;a<3;a++)f[ix[i]*3+a]=q[i*3+a]/16000;gk.morphAttributes.position.push(new T.BufferAttribute(f,3))}}
  gk.morphTargetsRelative=true}
 {const p=gk.attributes.position.array,n=p.length/3,b=new Float32Array(n),sm=(a,c,x)=>{const t=clamp((x-a)/(c-a),0,1);return t*t*(3-2*t)},A_={};for(const s of'RL')A_[s]=[j['ua1'+s],V().subVectors(j['fa1'+s],j['ua1'+s])];if(fo)for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(y<j.pelvis.y+.02&&Math.abs(x)<.3){b[i]=sm(j.sh1R.y+.07,j.sh1R.y+.15,y);continue}if(y>j.neck.y-.02)continue;const[o_,d_]=A_[x>0?'R':'L'],t=((x-o_.x)*d_.x+(y-o_.y)*d_.y+(z-o_.z)*d_.z)/d_.lengthSq();b[i]=Math.abs(x)<.16?sm(j.neck.y-.04,j.neck.y-.08,y):sm(.6,.42,t)*.8}gk.setAttribute('tk',new T.BufferAttribute(b,1))}
 const fm=put(gk,skinMat(j,idx));
 const eyM=put(geo(D.p.eyes),S({roughness:.12}),false);
 const CL={uFq:{value:0},uSw:{value:V()},uCt:{value:0}},clo=(ge,m2,lo,hi,hem)=>{if(hem!=null){const p=ge.attributes.position.array,b=new Float32Array(p.length/3);for(let i=0;i<b.length;i++)b[i]=clamp((p[i*3+1]-hem+.05)/.06,0,1);ge.setAttribute('tk',new T.BufferAttribute(b,1))}const p=ge.attributes.position.array,w=new Float32Array(p.length/3);for(let i=0;i<w.length;i++){const u=clamp((hi-p[i*3+1])/(hi-lo),0,1);w[i]=u*u}ge.setAttribute('cw',new T.BufferAttribute(w,1));m2.onBeforeCompile=q=>{Object.assign(q.uniforms,CL);q.vertexShader='varying vec3 vPs;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPs=position;');q.fragmentShader='varying vec3 vPs;uniform float uFq;\n'+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(uFq>.5){float nr_=smoothstep(.06,.1,length(vViewPosition)),ds_=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(ds_>=nr_)discard;if(!gl_FrontFacing)diffuseColor.rgb*=.3;}');q.vertexShader='attribute float cw;uniform vec3 uSw;uniform float uCt;\n'+q.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
transformed+=uSw*cw+objectNormal*cw*length(uSw)*(${FO?'.07':'.22'}*sin(position.x*38.+uCt*17.)+${FO?'.06':'.18'}*sin(position.y*31.-uCt*13.+position.z*27.));`);if(hem!=null)q.vertexShader='attribute float tk;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q_=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.075*tk,1.);gl_Position.z=q_.z/q_.w*gl_Position.w;}')};return m2},gsh=shirtGeo(D.p.shirt,D.j,fo&&fo.shirt);
 const shM=put(gsh,clo(gsh,S({map:cloth(print,1024,512),roughness:.8,side:2,normalMap:knit(),normalScale:new T.Vector2(.35,.35)}),j.pelvis.y-.1,j.pelvis.y+.3));const gs=dense(D.p.shorts,fo&&fo.shorts);if(idx===2&&gs.morphAttributes.position){const p=gs.attributes.position,nn=gs.attributes.normal,ky=j.sh1R.y,m=gs.morphAttributes,dv=[new T.Vector3(),new T.Vector3()];for(let i=0;i<p.count;i++){const y=p.getY(i),t=clamp((y-ky-.01)/.13,0,1),w=t*t*(3-2*t);for(const k in m){const A=m[k][0];for(let c=0;c<A.itemSize;c++)A.setComponent(i,c,A.getComponent(i,c)*w)}if(w<1){const x=p.getX(i),sx=x>0?1:-1,an=Math.atan2(p.getZ(i)-j['sh1'+(sx>0?'R':'L')].z,x-j['sh1'+(sx>0?'R':'L')].x),lo=clamp((ky-.2-y)/.18,0,1),f=(1-w)*(.0013+.0052*lo),q=Math.sin(y*(78+lo*26)+Math.sin(an*1.7+sx)*1.9+sx)*f+Math.sin(y*31+an*2.+sx*2)*f*.8;dv[0].fromBufferAttribute(nn,i);m.position[0].setXYZ(i,m.position[0].getX(i)+dv[0].x*q,m.position[0].getY(i)+dv[0].y*q,m.position[0].getZ(i)+dv[0].z*q);if(m.normal){const d=-Math.cos(y*(78+lo*26)+Math.sin(an*1.7+sx)*1.9+sx)*f*48;m.normal[0].setY(i,m.normal[0].getY(i)+d)}}}for(const k in m)m[k][0].needsUpdate=true}const srM=put(gs,clo(gs,S({roughness:.78,side:2}),j.sh1R.y+.05,j.pelvis.y-.04,j.pelvis.y-.087));const soM=put(geo(D.p.shoes),S({roughness:idx===2?.4:.55}));if(idx===2)soM.material.color.set('#26272b');
 const hm=S({roughness:.86,alphaMap:fuzz(),side:2});hm.onBeforeCompile=s=>{s.vertexShader='attribute float lay;varying float vLay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLay=lay;');s.fragmentShader='varying float vLay;\n'+s.fragmentShader.replace('#include <alphamap_fragment>','if(texture2D(alphaMap,vAlphaMapUv).g<vLay*.82-.02)discard;')};const haM=put(hairGeo(D.p.hair),hm,false),haS=FO?strands(D.p.hair,j,idx):null;if(haS)B.head.add(haS);
 return{fo,fm,eyM,CL,shM,gs,srM,haM,haS}},{fo,fm,eyM,CL,shM,gs,srM,haM,haS,set:setF}=avt?idx===2?ofParts(j,put,sty||{hd:'u0'}):avParts(idx,j,put,rcol,print,{sh:idx?'#e9ecef':'#23272f'}):old_();
 const rk=racket(rcol);g.add(rk);
 let bandG=null;if(!avt&&D.p.skin.h){const bm=new T.MeshStandardMaterial({color:'#14171a',roughness:.95}),b=B.fa2R,d=V().subVectors(j.handR,j.fa2R),o2=new T.Group();o2.position.copy(d).multiplyScalar(.66);const sd=j.gripAR.clone(),dn=d.clone().normalize();sd.addScaledVector(dn,-sd.dot(dn)).normalize();const tk=V().crossVectors(sd,dn);o2.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(sd,dn,tk));o2.position.addScaledVector(sd,.0009).addScaledVector(tk,-.0013);b.add(o2);bandG=o2;
  const ring=(pr,m)=>{const w=new T.Mesh(new T.LatheGeometry(pr.map(([x,y])=>new T.Vector2(x,y)),36),m);w.scale.set(1,1,.83);w.castShadow=true;o2.add(w)},K=hs;ring([[.0262,-.0335],[.0281,-.0325],[.0292,-.029],[.0295,-.012],[.0295,.012],[.0292,.029],[.0281,.0325],[.0262,.0335]].map(([x,y])=>[x*K,y]),bm);ring([[.0296,.0035],[.02995,.0045],[.02995,.0105],[.0296,.0115]].map(([x,y])=>[x*K,y]),new T.MeshStandardMaterial({color:rcol,roughness:.9}))}
 const SN=9,sg=new T.BufferGeometry(),sp_=new Float32Array(SN*6),sc_=new Float32Array(SN*8),sx=[];for(let i=0;i<SN-1;i++)sx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);sg.setAttribute('position',new T.BufferAttribute(sp_,3));sg.setAttribute('color',new T.BufferAttribute(sc_,4));sg.setIndex(sx);const sm=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:2,depthWrite:false}));sm.frustumCulled=false;g.add(sm);const trl=[];
 const vl=new Float32Array(N),spring=(dt,tg,wB,wH,wE)=>{for(let i=0;i<N;i++){const w=i<6?wB*1.12:i<9?wB*.86:i<15?wH:i<21?wE:20,n=Math.max(1,Math.ceil(dt*w/.4)),d=dt/n;for(let k=0;k<n;k++){vl[i]+=((tg[i]-cur[i])*w*w-2*w*vl[i])*d;cur[i]+=vl[i]*d}}};
 let gT=0;const swoosh=(dt)=>{const q=rk.quaternion,a=V(0,.36,0).applyQuaternion(q).add(rk.position),b=V(0,.585,0).applyQuaternion(q).add(rk.position),v=trl.length?b.distanceTo(trl[0].b)/Math.max(dt,.001):0;trl.unshift({a,b,v});if(trl.length>5)trl.pop();rk.userData.str.opacity+=(.8*(1-clamp((v-6)/14,0,.75))-rk.userData.str.opacity)*.6;sm.visible=!CL.uFq.value&&trl.length>4&&trl.some(t=>t.v>9);if(gT>0&&(gT-=dt)<=0){sm.material.color.set('#fff');sm.material.blending=1}if(!sm.visible)return;for(let i=0;i<SN;i++){const u=i/(SN-1)*3.99,k=u|0,f=u-k,p=trl[k],n=trl[k+1],al=(gT>0?.75:.2)*(1-i/(SN-1))*clamp((p.v-7)/16,0,1);for(const[o2,w]of[[0,'a'],[1,'b']]){const e=p[w].clone().lerp(n[w],f);sp_.set([e.x,e.y,e.z],(i*2+o2)*3);sc_.set([1,1,1,al*(o2?1:.35)],(i*2+o2)*4)}}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true};
 const R=n=>j[n],sub=(a,b)=>V().subVectors(a,b),len=(a,b)=>a.distanceTo(b);
 const A={};for(const s of'RL'){const a=R('ua1'+s),e=R('fa1'+s),w=R('hand'+s),d=sub(w,a).normalize(),p=sub(e,a);p.addScaledVector(d,-p.dot(d)).normalize();
  const m=R('palm'+s).clone().normalize(),ga=R('gripA'+s).clone(),gp=ga.clone().addScaledVector(m,-ga.dot(m)).normalize();
  A[s]={l1:len(a,e),l2:len(e,w),u0:sub(e,a),f0:sub(w,e),p0:p,m0:m,g0:gp,gc:sub(R('gripC'+s),w),fa:sub(w,e).normalize(),tw:0,rp:V(0,0,-1),qh:Q(),
   t1:len(R('th1'+s),R('sh1'+s)),t2:len(R('sh1'+s),R('foot'+s)),th0:sub(R('sh1'+s),R('th1'+s)),sh0:sub(R('foot'+s),R('sh1'+s)),gs:s==='R'&&j.gcaR?[sub(j.gcaR,w),sub(j.gripCR,w),sub(j.gccR,w)]:null,ball:sub(R('toe'+s),R('foot'+s))}}
 const set=(n,p,q)=>{B[n].position.copy(p);B[n].quaternion.copy(q)},via=(p,q,a,b)=>sub(R(b),R(a)).applyQuaternion(q).add(p);
 const cur=PZ.relax.slice(),foot={R:{x:.13,z:0,y:0,yaw:0,u:1},L:{x:-.13,z:0,y:0,yaw:0,u:1}};
 const o={g,rk,A,j,hs,shorts:gs,bones,sm,face:[0,0,0,0],cur,foot,init:false,hop:0,fol:-1,snap:null,shot:null,head:V(),L:.46,t:Math.random()*9,step:null,hop:0,look:V(0,1.5,-5)};
 o.lod=k=>{if(haS)haS.geometry.setDrawRange(0,k>=1?Infinity:Math.floor(haS.geometry.index.count/24*k)*24)};o.shM=shM;o.srM=srM;o.sweat=v=>{fm.material.userData.sw.value=v};
 o.glow=c=>{gT=.4;sm.material.color.set(c);sm.material.blending=1};
 /* 第一人称时不画自己的头（影子还在） */
 o.mien=tg=>{if(!setF||o.fc===tg)return;o.fc=tg;need(tg).then(()=>{if(o.fc===tg)setF(tg)},()=>{if(o.fc===tg)o.fc=null})};
 o.band=bandG;o.fp=on=>{o.fpv=on;CL.uFq.value=on?1:0;const m=fm.material;m.userData.fp0=on?1:0;if(m.userData.fp)m.userData.fp.value=on?1:0;eyM.visible=!on;if(haS)haS.visible=!on;haM.material.colorWrite=haM.material.depthWrite=!on};
 /* 左手手形。k：0 自然，1 张开，2 拿住球 */
 H.sty=sty0;const GT=[.7,1,1.5],gcAt=(a,th)=>{if(!a.gs)return;const u=clamp((GT[1]-th)/(GT[1]-GT[0]),0,1),v=clamp((th-GT[1])/(GT[2]-GT[1]),0,1);a.gc.copy(a.gs[1]).lerp(a.gs[u>0?0:2],u||v);const m=fm.morphTargetInfluences;if(m&&m.length>7){m[6]=u;m[7]=v}};
 const hw=[0,0];o.hand=(k,dt,v=20)=>{const a=1-Math.exp(-dt*v);hw[0]+=((k===1?1:0)-hw[0])*a;hw[1]+=((k===2?1:0)-hw[1])*a;const m=fm.morphTargetInfluences;if(m&&m.length>5){m[4]=hw[0];m[5]=hw[1]}};
 /* 衣服惯性和表情。v: 局部速度 */
 const fw=new Float32Array(FO?FO.key.length:0),ff=new Float32Array(17),fq=Q(),fr=Q(),fv=V(),fR=[['R',1],['L',-1]];
 const folds=dt=>{if(!fo)return;if(idx===2){const I=shM.morphTargetInfluences,a=dt>=1?1:1-Math.exp(-dt*9);for(let k=0;k<I.length;k++)I[k]+=((k===(o.fx||0)?1:0)-I[k])*a;srM.morphTargetInfluences[0]=1;return}fq.copy(B.chest.quaternion).invert();let i=0;for(const[s,x]of fR){fr.copy(fq).multiply(B['ua1'+s].quaternion);fv.set(.65*x,-.76,0).applyQuaternion(fr);ff[i++]=fv.x;ff[i++]=fv.y;ff[i++]=fv.z}
  fr.copy(B.pelvis.quaternion).invert();const pq=fr.clone();fr.multiply(B.chest.quaternion);const{x,y,z,w}=fr;ff[6]=2*(x*z+y*w)*1.3;ff[7]=2*(y*z-x*w)*1.2;ff[8]=2*(x*y+z*w);fv.set(0,1,0).applyQuaternion(fq);ff[9]=fv.x*.5;ff[10]=fv.z*.5;i=11;for(const[s]of fR){fv.set(0,-1,0).applyQuaternion(B['th1'+s].quaternion).applyQuaternion(pq);ff[i++]=fv.x;ff[i++]=fv.y;ff[i++]=fv.z}
  const go=(m,ks,ds,sg,rt)=>{const I=m.morphTargetInfluences;if(!I)return;let mn=1e9,t=0;const d=ks.map(k=>{const v=ds(FO.key[k]);mn=Math.min(mn,v);return v}),W=d.map(v=>{const q=Math.exp(-(v-mn)/(2*sg*sg)),u=q<.04?0:q;t+=u;return u}),a=dt>=1?1:1-Math.exp(-dt*rt);let S=0;for(let k=0;k<W.length;k++){I[k]+=(W[k]/t-I[k])*a;if(I[k]<.004)I[k]=0;S+=I[k]}for(let k=0;k<W.length;k++)I[k]/=S||1};
  go(shM,fo.shirt.k,k=>{let s=0;for(let q=0;q<11;q++)s+=(ff[q]-k.f[q])**2;for(let q=0;q<6;q++)s+=((ff[11+q]-k.t[q])*.4)**2;return s},.24,13);go(srM,fo.shorts.k,k=>{let s=0;for(let q=0;q<6;q++)s+=(ff[11+q]-k.t[q])**2;return s},.2,16)};
 const swv=V(),sws=V();let blink=2,mouth=0;o.soft=(dt,vx,vy,vz,mood,k=0)=>{folds(o.fi?dt:1);o.fi=1;const t=CL.uSw.value,tx=clamp(-vx*.02,-.07,.07),ty=clamp(-vy*.018,-.03,.06),tz=clamp(-vz*.02,-.07,.07);for(let n=0;n<2;n++){const d2=dt/2;swv.x+=((tx-t.x)*260-swv.x*15)*d2;swv.y+=((ty-t.y)*260-swv.y*15)*d2;swv.z+=((tz-t.z)*260-swv.z*15)*d2;t.addScaledVector(swv,d2)}if(t.length()>.1)t.setLength(.1);CL.uCt.value+=dt;
  blink-=dt;if(blink<-.14)blink=1.6+Math.random()*3.2;const b=blink<0?1-Math.abs(blink+.07)/.07:0,w={win:[.75,.16,0,0],lose:[0,.02,.1,.42],effort:[0,.07,.12,.5],talk:[.1,.06+.3*Math.abs(Math.sin(o.t*9+Math.sin(o.t*5)*2)),0,0],tired:[0,.1,0,.08],calm:[.06,0,0,.04]}[mood]||[0,0,0,0];o.t+=k;for(let i=0;i<4;i++){const g2=i===2?Math.max(b,w[2]):w[i];o.face[i]+=(g2-o.face[i])*(i===2?.7:1-Math.exp(-dt*14))}if(fm.morphTargetInfluences)for(let i=0;i<4;i++)fm.morphTargetInfluences[i]=o.face[i]};
 /* 根据姿势参数算出每根骨头 */
 const p0_=(y,q)=>R('pelvis').y+q*hs-y;
 let turn=1;const M_on=()=>o.mm&&o.mm.on;o.solve=(c,tr=1)=>{turn=tr;c[6]=c[3]+clamp(c[6]-c[3],-.72,.72);c[7]=c[4]+clamp(c[7]-c[4],-.36,.75);c[8]=c[5]+clamp(c[8]-c[5],-.42,.42);
  const pel=V(c[0],R('pelvis').y+c[1]*hs,c[2]),qP=ypr(c[3],c[4],c[5]),qC=ypr(c[6],c[7],c[8]),hip={},ft={};
  for(const s of'RL'){const f=foot[s];hip[s]=sub(R('th1'+s),R('pelvis')).applyQuaternion(qP);ft[s]=V(f.lx,R('foot'+s).y+f.y,f.lz)}
  const wkA=s=>{const f=foot[s],he=f.pit||0,qy=ypr(f.yaw,0,0),b=A[s].ball;if(he<=0)return ft[s];return b.clone().applyQuaternion(qy).add(ft[s]).sub(b.clone().applyQuaternion(qy.clone().multiply(Q().setFromAxisAngle(V(1,0,0),-he))))};
  if(o.wg||M_on()){for(const s of'RL'){if(foot[s].air||foot[s].fr)continue;const a=A[s],h=hip[s],q=wkA(s),d=Math.hypot(pel.x+h.x-q.x,pel.z+h.z-q.z),l=(a.t1+a.t2)*.982,mx=Math.sqrt(Math.max(.2,l*l-d*d))+q.y-h.y+(foot[s].pit>.05?.03:0);if(pel.y>mx)pel.y=mx}}else for(const s of'RL'){if(foot[s].air)continue;const a=A[s],h=hip[s],d=Math.hypot(pel.x+h.x-ft[s].x,pel.z+h.z-ft[s].z),l=(a.t1+a.t2)*.985,mx=Math.sqrt(Math.max(.2,l*l-d*d))+ft[s].y-h.y+(ft[s].z-pel.z>.12||foot[s].u<1?.085:0);if(!o.dv&&pel.y>mx)pel.y=Math.max(mx,R('pelvis').y*.7)}
  if(!o.dv)for(const s of'RL'){if(foot[s].air||foot[s].u<1&&foot[s].y>.02)continue;const a=A[s],h=hip[s],k=Math.sqrt(a.t1*a.t1+a.t2*a.t2-2*a.t1*a.t2*Math.cos(KN)),dx=pel.x+h.x-ft[s].x,dz=pel.z+h.z-ft[s].z,d2=dx*dx+dz*dz;if(d2<k*k){const my=Math.sqrt(k*k-d2)+ft[s].y-h.y;if(pel.y<my)pel.y=my}}if(!o.dv&&o.wgt>0){const p0=R('pelvis').y+c[1]*hs,d=p0-pel.y;o.pd=(o.pd==null?d:o.pd)+(d-(o.pd==null?d:o.pd))*(1-Math.exp(-tr*.3));pel.y=p0-o.pd}else if(!o.dv&&M_on()){const p0=R('pelvis').y+c[1]*hs,d=p0-pel.y,p=o.pd==null?d:o.pd;o.pd=p+(d-p)*(1-Math.exp(-tr*(Math.abs(d)>=Math.abs(p)&&d*p>=0?.45:.17)));pel.y=p0-o.pd}else o.pd=p0_(pel.y,c[1]);
  set('pelvis',pel,qP);const qw=slerp(qP,qC,.3),qm=slerp(qP,qC,.65);let p=via(pel,qP,'pelvis','waist');set('waist',p,qw);p=via(p,qw,'waist','mid');set('mid',p,qm);p=via(p,qm,'mid','chest');set('chest',p,qC);const ch=p;
  // 头看球
  const nk=via(ch,qC,'chest','neck'),lk=sub(o.look,nk),yw=Math.atan2(-lk.x,-lk.z),cy=c[6],dy=clamp(Math.atan2(Math.sin(yw-cy),Math.cos(yw-cy)),-1.25,1.25),pt=clamp(Math.atan2(lk.y-.1,Math.hypot(lk.x,lk.z)),-.55,.48);
  const qH=ypr(cy+dy,-pt,c[8]*.3);o.qH=o.qH?slerp(o.qH,qH,tr>5?.35:1-Math.exp(-tr*.2)):qH;const qn=slerp(qC,o.qH,.45);set('neck',nk,qn);set('head',via(nk,qn,'neck','head'),o.qH);
  // 手臂
  for(const s of'RL'){const a=A[s],sg=s==='R'?1:-1,cp=via(ch,qC,'chest','clav'+s),ci=qC.clone().invert();let w;const G=s==='R'?V(c[HX],c[HX+1]*hs,c[HX+2]):V(c[15],c[16]*hs,c[17]);const pre=s==='R'?a.qh.clone():null,rp0=a.rp.clone(),n0=a.n&&a.n.clone();
   const r=s==='R'?V(c[RX],c[RX+1],c[RX+2]).normalize():null,pole=s==='R'?V(c[18],c[19],c[20]):o.poleL||V(-.6,-.75,.35);
   const s0=via(cp,qC,'clav'+s,'ua1'+s),td=sub(G,s0).normalize().applyQuaternion(ci),el=Math.asin(clamp(td.y,-1,1)),up=clamp((el+.3)*.34,0,.46),fwd=clamp(-td.z*.3-td.x*sg*.0,-.25,.35);
   const qc=qC.clone().multiply(Q().setFromEuler(new T.Euler(0,sg*fwd,sg*up,'ZYX')));set('clav'+s,cp,qc);const sh=via(cp,qc,'clav'+s,'ua1'+s);if(s==='R'){o.shr=sub(sh,pel);o.ppy=R('pelvis').y;o.arl=(a.l1+a.l2)*.985+.07}
   let e,n,qf,m;
   // 肘部朝向连续变化，避免手臂接近伸直时突然翻面
   const ax=sub(G,sh).normalize();let pn=pole.clone().addScaledVector(ax,-pole.dot(ax));const pw=clamp(pn.length()*1.6,0,1);pn.normalize();
   if(n0){const q0=n0.clone().addScaledVector(ax,-n0.dot(ax)).normalize(),an=Math.acos(clamp(q0.dot(pn),-1,1)),mx=turn*.32*pw;if(an>mx&&an>1e-3){const sg2=Math.sign(V().crossVectors(q0,pn).dot(ax))||1;pn=q0.applyAxisAngle(ax,sg2*mx)}}a.n=pn.clone();
   const tA=pel.clone(),tB=nk,tl=sub(tB,tA),arm=(W)=>{let q=ik(sh,W,a.l1,a.l2,pn,EL);for(let i=0;i<1;i++){const u=clamp(sub(q[0],tA).dot(tl)/tl.lengthSq(),0,1),x=sub(q[0],tl.clone().multiplyScalar(u).add(tA)),l=x.length(),nd=.185-l;if(nd<=0)break;const p2=q[2].clone().addScaledVector(x.normalize(),Math.min(nd,.12)*6);q=ik(sh,W,a.l1,a.l2,p2,EL)}return q};
   // 手腕：拍杆和前臂的夹角有上限，超过就由前臂带着走
   if(s==='L'||o.free){w=G.clone();[e,w,n]=arm(w);qf=aim(a.f0,a.p0,sub(w,e).normalize(),n);a.qh=qf.clone()}
   else{let qh=pre.clone();const r0=r.clone();
    for(let it=0;it<7;it++){w=V().copy(G).sub(V().copy(a.gc).applyQuaternion(qh));[e,w,n]=arm(w);const f=sub(w,e).normalize();{const ph=Math.acos(clamp(r0.dot(f),-1,1));if(ph>WR){const x=V().crossVectors(r0,f);if(x.lengthSq()>1e-4)r.lerp(r0.clone().applyAxisAngle(x.normalize(),ph-WR),.5).normalize()}else r.lerp(r0,.5).normalize()}qf=aim(a.f0,a.p0,f,n);
     // 握拍手绕前臂的朝向：跟着拍杆转，但每帧只转有限角度
     const b0=rp0.clone().addScaledVector(f,-rp0.dot(f)).normalize(),rp=r.clone().addScaledVector(f,-r.dot(f)),k=clamp(rp.length()*2.5-.25,0,1);rp.normalize();let an=Math.acos(clamp(b0.dot(rp),-1,1));const mx=turn*.55*k;if(an>mx){const sg2=Math.sign(V().crossVectors(b0,rp).dot(f))||1;rp.copy(b0).applyAxisAngle(f,sg2*mx)}a.rp=rp;
     const ph=Math.acos(clamp(r.dot(f),-1,1)),dl=a.gs?clamp(ph-1,-.65,.5):clamp(ph-1.15,-.6,.45);if(a.gs)gcAt(a,clamp(ph-dl,.6,1.6));m=f.clone().multiplyScalar(Math.cos(dl)).addScaledVector(rp,Math.sin(dl)).normalize();const gp=rp.clone().addScaledVector(m,-rp.dot(m)).normalize();qh=slerp(qh,aim(a.m0,a.g0,m,gp),it<6?.6:.5)}
    const an=pre.angleTo(qh),mx=turn*.6;if(an>mx)qh=slerp(pre,qh,mx/an);if(a.gs){const ri=r.clone().applyQuaternion(qh.clone().invert()),th=clamp(Math.atan2(ri.dot(a.g0),ri.dot(a.m0)),.6,1.6),fx=Q().setFromUnitVectors(a.m0.clone().multiplyScalar(Math.cos(th)).addScaledVector(a.g0,Math.sin(th)).normalize().applyQuaternion(qh),r),k=2*Math.acos(clamp(Math.abs(fx.w),0,1));qh=(k>.9?slerp(Q(),fx,.9/k):fx).multiply(qh);gcAt(a,th)}a.qh=qh;
    w=V().copy(G).sub(V().copy(a.gc).applyQuaternion(qh));[e,w,n]=arm(w);qf=aim(a.f0,a.p0,sub(w,e).normalize(),n)}
   const u=sub(e,sh).normalize(),qu=aim(a.u0,a.p0,u,n),sw=Q().setFromUnitVectors(a.u0.clone().normalize().applyQuaternion(qc),u).multiply(qc);set('ua1'+s,sh,slerp(sw,qu,.4));set('ua2'+s,via(sh,qu,'ua1'+s,'ua2'+s),qu);
   const rel=qf.clone().invert().multiply(a.qh);let tw=2*Math.atan2(V(rel.x,rel.y,rel.z).dot(a.fa),rel.w);while(tw-a.tw>Math.PI)tw-=6.28319;while(tw-a.tw<-Math.PI)tw+=6.28319;if(Math.abs(tw)>3.6)tw-=Math.sign(tw)*6.28319;a.tw=tw;
   set('fa1'+s,e,qf.clone().multiply(Q().setFromAxisAngle(a.fa,tw*.2)));set('fa2'+s,via(e,qf,'fa1'+s,'fa2'+s),qf.clone().multiply(Q().setFromAxisAngle(a.fa,tw*.65)));set('hand'+s,w,a.qh);
   if(s==='R'){const gr=V().copy(a.gc).applyQuaternion(a.qh).add(w);rk.position.copy(gr);const ez=V(0,0,1).applyQuaternion(qC);if(!a.rz)a.rz=ez;const z=a.rz.clone().addScaledVector(r,-a.rz.dot(r)).normalize();const ezp=ez.addScaledVector(r,-ez.dot(r));if(ezp.length()>.35){ezp.normalize();if(ezp.dot(z)<0)ezp.negate();z.lerp(ezp,.25).normalize()}a.rz=z.clone();if(o.nw>.001){const n=V(0,Math.cos(o.na),-Math.sin(o.na));n.addScaledVector(r,-n.dot(r)).normalize();if(o.nw<.06||!o.ns)o.ns=n.dot(z)<0?-1:1;n.multiplyScalar(o.ns);let an=Math.acos(clamp(z.dot(n),-1,1));const x=V().crossVectors(z,n);const sg2=Math.sign(x.dot(r))||1;z.applyAxisAngle(r,sg2*an*o.nw)}rk.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(r,z),r,z));rk.rotateY(Math.PI/2*o.flat);o.head.copy(r).multiplyScalar(o.L).add(gr)}}
  // 腿和脚
  for(const s of'RL'){const a=A[s],f=foot[s],h=pel.clone().add(hip[s]),qy=ypr(f.yaw,0,0);let he=f.pit||0,an;const at=()=>{const qf=qy.clone().multiply(Q().setFromAxisAngle(V(1,0,0),-he));if(he<=0)return[ft[s].clone().add(V(0,Math.max(0,.065*Math.sin(-he)-.07*(1-Math.cos(he))),0)),qf];const bp=a.ball.clone().applyQuaternion(qy).add(ft[s]);return[bp.sub(a.ball.clone().applyQuaternion(qf)),qf]};
   let[q,qf]=at();for(let i=0;i<(o.wg&&he<=0?0:11)&&he<.88&&q.distanceTo(h)>(a.t1+a.t2)*.985;i++){he=Math.min(.88,Math.max(0,he)+.13);[q,qf]=at();if(q.distanceTo(h)<=(a.t1+a.t2)*.985){let lo=he-.13,hi=he;for(let b=0;b<4;b++){he=(lo+hi)/2;q=at()[0];if(q.distanceTo(h)>(a.t1+a.t2)*.985)lo=he;else hi=he}he=hi;[q,qf]=at()}}{const rc=(a.t1+a.t2)*.985,dq=q.distanceTo(h);if(dq>rc&&!f.air){q.sub(h).multiplyScalar(rc/dq).add(h);if(dq>rc+.015)f.rf=1}}
   const pole=V(0,.12,-1).applyQuaternion(slerp(qP,qy,.6)).add(V(s==='R'?.14:-.14,0,0));const[k,q2,n]=ik(h,q,a.t1,a.t2,pole,KN),u=sub(k,h).normalize(),qt=aim(a.th0,FW,u,n),sw=Q().setFromUnitVectors(a.th0.clone().normalize().applyQuaternion(qP),u).multiply(qP);
   set('th1'+s,h,slerp(sw,qt,.5));set('th2'+s,via(h,qt,'th1'+s,'th2'+s),qt);set('sh1'+s,k,aim(a.sh0,FW,sub(q2,k),n));set('foot'+s,q2,qf);set('toe'+s,via(q2,qf,'foot'+s,'toe'+s),he>0?slerp(qf,qy,Math.min(.85,.52/he)):qf)}
 };
 o.flat=0;
 const av={h:V(),r:V(),l:V()},P_=n=>B[n].position,capD=(p1,q1,p2,q2)=>{const d1=sub(q1,p1),d2=sub(q2,p2),r_=sub(p1,p2),a=d1.dot(d1)||1e-6,e=d2.dot(d2)||1e-6,f=d2.dot(r_),c=d1.dot(r_),b=d1.dot(d2),dn=a*e-b*b;let s=dn>1e-7?clamp((b*f-c*e)/dn,0,1):0,t=clamp((b*s+f)/e,0,1);s=clamp((b*t-c)/a,0,1);const x=d1.multiplyScalar(s).add(p1),y=d2.multiplyScalar(t).add(p2);return{s,n:x.sub(y)}};
 const solids=()=>{const hd=P_('head').clone().add(V(0,.085,0).applyQuaternion(B.head.quaternion)),L=[[P_('pelvis'),P_('neck'),.155,1],[hd,hd.clone().add(V(0,.03,0)),.125,1]];for(const s of'RL')L.push([P_('th1'+s),P_('sh1'+s),.105,0],[P_('sh1'+s),P_('foot'+s),.065,0]);L.push([P_('fa1L'),P_('handL'),.05,2]);return L};
 o.solids=solids;
 const avoid=(c,dt,st)=>{if(!o.qH||o.dv){return}const SL=solids(),tc=o.fol>=0?o.fol:st.commit&&st.ttc!=null?st.ttc:1,w=clamp((tc-.02)/.07,0,1),H_=V(c[9],c[10]*hs,c[11]),D=V(c[12],c[13],c[14]).normalize(),L_=V(c[15],c[16]*hs,c[17]),h0=H_.clone(),d0=D.clone(),l0=L_.clone();
  for(let it=0;it<3;it++){
   for(const[a,b,rr,k]of SL){const q=capD(H_,H_.clone().addScaledVector(D,.6),a,b),l=q.n.length()||1e-4,need=rr+(q.s>.55?.075:q.s<.1?.05:.018)-l;if(need>0){const n=q.n.multiplyScalar(1/l);if(l<.02)n.set(c[9]>=c[0]?1:-1,0,0);H_.addScaledVector(n,need*(1-q.s)*.8);D.addScaledVector(n,need*Math.max(.35,q.s)/.6*1.15).normalize()}}
   for(const[a,b,rr,k]of SL.slice(0,2)){ // 右前臂、左前臂
    let q=capD(P_('fa1R').clone().lerp(H_,.35),H_,a,b),l=q.n.length()||1e-4,need=rr+.035-l;if(need>0)H_.addScaledVector(q.n,need/l*(.5+q.s*.5));
    q=capD(P_('fa1L').clone().lerp(L_,.35),L_,a,b);l=q.n.length()||1e-4;need=rr+.03-l;if(need>0)L_.addScaledVector(q.n,need/l*(.5+q.s*.5))}
   if(!o.free&&st.z<2.2){const pm=st.mode==='pick'||st.mode==='carry'||st.mode==='relax'||st.wk,m_=pm?.19:.06,ty=H_.y+D.y*.6,tz=st.z+H_.z+D.z*.6;if(pm&&ty>.6&&st.z+H_.z<.16)H_.z+=.16-st.z-H_.z;if(pm?tz<m_&&ty>.6&&ty<1.7:tz<.06&&ty<1.62){if(pm)D.z+=(m_-tz)/.6;else D.z+=(.06-tz)/.6;D.normalize()}}}
  {const tip=H_.y+st.y+D.y*.603;if(tip<.004){D.y+=(.004-tip)/.603;D.normalize()}}
  const ease=(v,a,b)=>{const t=sub(a,b);if(t.length()>.45)t.setLength(.45);v.lerp(t,1-Math.exp(-dt*(t.length()>v.length()?42:11)))};ease(av.h,H_,h0);ease(av.r,D,d0);ease(av.l,L_,l0);
  c[9]+=av.h.x*w;c[10]+=av.h.y*w/hs;c[11]+=av.h.z*w;c[12]=d0.x+av.r.x*w;c[13]=d0.y+av.r.y*w;c[14]=d0.z+av.r.z*w;c[15]+=av.l.x;c[16]+=av.l.y/hs;c[17]+=av.l.z};
 /* 触球姿势：让拍面中心正好到球的位置 */
 const contact=(base,C,r)=>{const c=base.slice();r.normalize();const hand=C.clone().addScaledVector(r,-o.L),low=C.y<1.5*hs,S=V(.2+c[0],(1.4+c[1]-(low?.1:0))*hs+(low?0:.1),-.1+c[2]-(low?.14:0)),d=sub(hand,S),l=d.length(),mx=.6*hs;
  if(l>mx){d.multiplyScalar((l-mx)/l);c[0]+=clamp(d.x,-.42,.42);c[2]+=clamp(d.z,-.42,.42);c[1]+=clamp(d.y/hs,-.3,.06);c[21]+=clamp(d.x,-.3,.5);c[22]+=clamp(d.z,-.4,.3);c[8]+=clamp(d.x*.5,-.3,.3)}
  c[HX]=hand.x;c[HX+1]=hand.y/hs;c[HX+2]=hand.z;c[RX]=r.x;c[RX+1]=r.y;c[RX+2]=r.z;return c};
 /* 迭代修正：先动手臂，够不着再移动重心 */
 const refine=(c,C)=>{if(foot.R.lx==null)return c;const wy=o.wy||0;if(Math.abs(wy)<.02)return refine_(c,C);const K={},a=Math.cos(wy),b=Math.sin(wy);for(const s of'RL'){const f=foot[s];K[s]=[f.lx,f.lz,f.yaw];f.lx=K[s][0]*a-K[s][1]*b;f.lz=K[s][0]*b+K[s][1]*a;f.yaw-=wy}const q=refine_(c,C);for(const s of'RL')[foot[s].lx,foot[s].lz,foot[s].yaw]=K[s];return q};
 const refine_=(c,C)=>{const pd_=o.pd,sv={qH:o.qH&&o.qH.clone()};for(const s of'RL')sv[s]={qh:A[s].qh.clone(),rp:A[s].rp.clone(),n:A[s].n&&A[s].n.clone(),tw:A[s].tw,rz:A[s].rz&&A[s].rz.clone()};const c0=c[0],c1=c[1],c2=c[2];let bl=9,bc=null;for(let i=0;i<13;i++){o.solve(c,9);const e=sub(C,o.head),l=e.length();if(l<bl){bl=l;bc=c.slice()}if(l<.015)break;if(i===12)break;if(i>5)e.multiplyScalar(.6);c[HX]+=e.x;c[HX+1]+=e.y/hs;c[HX+2]+=e.z;const q=l>.05?.75:0;const rr=C.y<1.7*hs?.5:.28;c[0]=clamp(c[0]+e.x*q,c0-rr,c0+rr);c[2]=clamp(c[2]+e.z*q,c2-rr,c2+rr);c[1]=clamp(c[1]+e.y*q/hs,-.42,.1)}o.pd=pd_;o.qH=sv.qH;for(const s of'RL')Object.assign(A[s],sv[s]);if(bc)for(let i=0;i<N;i++)c[i]=bc[i];return c};
 const typD=(C,kind)=>{const ty=type(C,kind);if(!o.db)return ty;if(ty==='m')return'f';if(ty==='k')return'n';if(ty==='b'&&C.y>1.0*hs)return'g';if(o.zone!=='front'&&o.zone!=='side'&&(ty==='l'||ty==='bl'||ty==='b'))return C.x<-.12?'v':C.y>1.1*hs&&kind!=='drop'?'f':'u';return ty};
 const type=(C,kind)=>o.zone==='rR'?'R':o.zone==='rL'?'Q':o.tb&&kind==='drop'&&C.y<1.9?(C.x<-.12?'bl':'l'):o.bh&&C.y>1.5*hs?'B':C.y>1.88*hs?'o':o.zone==='front'&&C.y>1.5*hs&&C.x>-.25?'k':o.zone==='side'&&C.y<1.5*hs?(C.x<0?'sb':'s'):C.x<-.12?(C.y<1.12*hs?'bl':'b'):C.y<1.22*hs||kind==='drop'?'l':'m';
 /* 时间都是真实秒。先定住蓄力，最后 0.05 秒才爆发；触球后急停 */
 /* 搓球：拍子放平伸到球底，拍头从外往里横切过去，同时转手腕把拍面从朝网转到朝上。反手方向相反 */
 const TB=(C,bh)=>{const g=bh?-1:1,u=clamp((.7-(C.z+(o.pz||2)))/.45,0,1),d=V(C.x-(bh?-.1:.12),0,C.z+.05).normalize(),r0=V(d.x*(1-.5*u)-g*.62*u,.07,d.z*(1-.55*u)).normalize(),c=contact(bh?PZ.blhit:PZ.lhit,C,r0.clone()),
   yw=(a,x,y,z)=>{const q=c.slice(),v=V(c[RX],c[RX+1],c[RX+2]).applyAxisAngle(UP,a);q[RX]=v.x;q[RX+1]=v.y+y*.8;q[RX+2]=v.z;q[HX]+=x;q[HX+1]+=y;q[HX+2]+=z;return q},k=1-.7*u;
   return{c,a:yw(-g*.5*k,g*.09,-.035,.07),b:yw(g*.5*k,-g*.07,.035,-.015*(1-u)),e:yw(g*.62*k,-g*.09,.07,.04)}};
 /* 拍面法线：t 为离触球的秒数。返回 [角度, 权重] */
 const tbA=t=>{const L=[[-.14,1.15],[-.05,.75],[0,.3],[.07,-.12],[.16,-.22]];let a=L[0][1];for(let i=1;i<L.length;i++)if(t>L[i-1][0]){const u=clamp((t-L[i-1][0])/(L[i][0]-L[i-1][0]),0,1);a=mix(L[i-1][1],L[i][1],u)}return[a,t<0?clamp((t+.3)/.16,0,1):clamp((.36-t)/.18,0,1)]};
 function swing(C,kind,ty){
  if(o.tb&&kind==='drop'&&(ty==='l'||ty==='bl')){const k=TB(C,ty==='bl'),p=ty==='bl'?PZ.blprep:PZ.lprep;return[[-.3,p],[-.14,k.a],[0,k.c]]}
  if(ty==='J')return[[-.4,PZ.j0],[-.27,PZ.j0],[-.2,PZ.j1],[-.13,PZ.j2],[-.062,PZ.j3],[-.028,PZ.j4],[0,contact(PZ.jhit,C,V((C.x-.2)*.6+.06,1,-.4))]];
  if(ty==='B')return[[-.24,PZ.Bprep],[-.15,PZ.Bprep],[-.055,PZ.Bload],[0,contact(PZ.Bhit,C,V(C.x*.4,1,(C.z+.1)*.4-.1))]];
  const hd=o.zone==='head';if(ty==='o'){const p=hd?PZ.hprep:PZ.prep;return[[-.26,p],[-.16,p],[-.08,hd?PZ.hload:PZ.load],[-.032,PZ.lag],[0,contact(PZ.hit,C,V((C.x-.18)*.6,1,kind==='smash'?-.42:kind==='drop'?-.3:-.1))]]}
  const r=V(C.x-.12,C.y-1.3*hs,C.z+.05).normalize();
  if(ty==='R')return[[-.26,PZ.Rprep],[-.1,PZ.Rload],[0,contact(PZ.Rhit,C,r.add(V(.25,-.1,.12)))]];if(ty==='Q')return[[-.26,PZ.Qprep],[-.1,PZ.Qload],[0,contact(PZ.Qhit,C,r.add(V(.1,-.15,-.1)))]];
  if(ty==='n')return[[-.15,PZ.nprep],[-.045,PZ.nprep],[0,contact(PZ.khit,C,V((C.x-.2)*.5,1,-.5))]];
  // 拍子先摆到来球的高度和方向，再弹出去；脚没站开之前不蹲太低
  const low=p=>{const q=p.slice(),w=Math.hypot(foot.R.x-foot.L.x,foot.R.z-foot.L.z)||0;q[1]=Math.max(q[1],-(.15+.24*Math.min(1,w)));return q};
  if(ty==='f'||ty==='g'){const g=ty==='g',p=low(g?PZ.gprep:PZ.fprep);p[HX]+=clamp((C.x-(g?-.35:.5))*.5,-.2,.25);p[HX+1]+=clamp(C.y/hs-1.3,-.3,.4)*.6;if(g&&C.x>-.1)p[RX]*=.7;return[[-.15,p],[-.05,p],[0,contact(low(g?PZ.ghit:PZ.fhit),C,r.add(g?V(-.3,.2,-.15):V(.25,.15,-.15)))]]}
  if(ty==='u'||ty==='v'){const v=ty==='v',p=low(v?PZ.vprep:PZ.uprep),c=contact(low(v?PZ.vhit:PZ.uhit),C,r.add(V(v?-.35:.35,-.15,-.25)));p[HX]+=clamp((C.x-(v?-.45:.5))*.35,-.18,.18);return[[-.16,p],[-.055,p],[0,c]]}
  if(ty==='k')return[[-.2,PZ.kprep],[-.06,PZ.kprep],[0,contact(PZ.khit,C,V((C.x-.2)*.5,1,-.55))]];
  if(ty==='b')return[[-.2,PZ.bprep],[-.065,PZ.bprep],[0,contact(PZ.bhit,C,r.add(V(-.35,kind==='clear'?-.2:.25,0)))]];
  if(ty==='bl'){const c=contact(PZ.blhit,C,r.add(V(-.3,kind==='drop'?.35:-.15,-.1)));if(kind==='drop'){const p=c.slice();p[HX+2]+=.12;p[HX+1]-=.03;return[[-.26,PZ.blprep],[-.1,p],[0,c]]}return[[-.26,PZ.blprep],[-.075,PZ.blload],[0,c]]}
  if(ty==='s'||ty==='sb'){const b=ty==='sb',p=b?PZ.sbprep:PZ.sprep,c=contact(b?PZ.sbhit:PZ.shit,C,r.add(V(b?-.5:.5,kind==='drop'?.2:-.1,-.1)));return[[-.22,p],[-.07,p],[0,c]]}
  if(ty==='m')return[[-.2,PZ.mprep],[-.065,PZ.mprep],[0,contact(PZ.mhit,C,r.add(V(.3,.15,0)))]];
  const c=contact(PZ.lhit,C,r.add(V(.1,kind==='drop'?.35:-.1,-.1)));if(kind==='drop'){const p=c.slice();p[HX+2]+=.1;p[HX+1]-=.03;return[[-.26,PZ.lprep],[-.1,p],[0,c]]}
  return[[-.26,PZ.lprep],[-.075,PZ.lload],[0,c]]}
 function follow(sn,s){const k=s.kind,t=s.ty;if(s.tb){const q=TB(s.C,t==='bl');for(const z of[q.b,q.e])for(let i=0;i<9;i++)z[i]=sn[i];return[[0,sn],[.075,q.b],[.18,q.e],[.34,q.e]]}
  if(t==='R'||t==='Q'){const a=PZ[t+'f1'],b=PZ[t+'f2'];return[[0,sn],[.075,a],[.22,b],[.4,b]]}
  if(t==='J')return[[0,sn],[.04,PZ.jf1],[.11,PZ.jf2],[.28,PZ.jf3],[.4,PZ.jf4],[.54,PZ.jf4]];
  if(t==='o')return k==='smash'?[[0,sn],[.04,PZ.sm1],[.115,PZ.sm2],[.3,PZ.sm2]]:k==='drop'?[[0,sn],[.1,PZ.dr1],[.22,PZ.dr2],[.34,PZ.dr2]]:[[0,sn],[.048,PZ.cl1],[.14,PZ.cl2],[.3,PZ.cl2]];
  if(t==='B')return[[0,sn],[.06,PZ.Bf1],[.15,PZ.Bf1],[.32,PZ.Bf2]];if(t==='b')return[[0,sn],[.06,PZ.bf1],[.24,PZ.bf1]];if(t==='m')return[[0,sn],[.055,PZ.mf1],[.24,PZ.mf1]];if(t==='k')return[[0,sn],[.045,PZ.kf1],[.2,PZ.kf1]];if(t==='n')return[[0,sn],[.04,PZ.nf1],[.13,PZ.nf1]];if(t==='f'||t==='g')return[[0,sn],[.045,t==='f'?PZ.ff1:PZ.gf1],[.13,t==='f'?PZ.ff1:PZ.gf1]];if((t==='u'||t==='v')&&k!=='drop')return[[0,sn],[.06,t==='u'?PZ.uf1:PZ.vf1],[.18,t==='u'?PZ.uf1:PZ.vf1]];
  if(k==='drop'&&t!=='s'&&t!=='sb'){const a=sn.slice();a[HX+1]+=.05;a[HX+2]-=.05;a[RX+1]+=.2;return[[0,sn],[.1,a],[.3,a]]}
  if(t==='s'||t==='sb'){const f=t==='s'?PZ.sf:PZ.sbf;return[[0,sn],[.07,f],[.26,f]]}if(t==='bl')return[[0,sn],[.07,PZ.blf],[.28,PZ.blf]];return[[0,sn],[.06,PZ.lf1],[.16,PZ.lf2],[.3,PZ.lf2]]}
 const back=(K,s)=>{if(s.tb||s.ty==='J'||s.ty==='sv')return K;const e=K[K.length-1],w=s.kind==='drop'&&s.ty!=='o'?.12:.34;return[...K.slice(0,-1),[e[0],e[1].map((v,i)=>i<21?mix(v,(o.rd||PZ.ready)[i],i<9?w*.6:w):v)]]};
 const SR=V(.1,-.5,-.86),serveK=(C,kind)=>{const c=contact(PZ.sv3,C,SR.clone());return[[-.66,PZ.sv0],[-.4,PZ.sv1],[-.15,PZ.sv2],[0,c],...(kind==='drop'?[[.12,PZ.svl],[.4,PZ.svl]]:[[.08,PZ.sv4],[.22,PZ.sv5],[.5,PZ.sv5]])]};
 let lnK=null,lnT=0,keys0=null;const off=new Float32Array(N),vof=new Float32Array(N),line=(K,t)=>{lnK=K;lnT=t;return keys0=keys(K,t)};
 /* 用球拍铲球。C：球在面向坐标里的位置。拍头先贴地滑到球下，再放平托起，往上一挑给左手 */
 const PK={touch:.74,under:.94,lift:1.22,dip:1.36,toss:1.48,grab:1.9,end:2.1};o.PK=PK;
 const pickK=C=>{const at=(b,x,y,z,r)=>{const c=PZ[b].slice(),d=V(...r).normalize();c[HX]=x-d.x*o.L;c[HX+1]=(y-d.y*o.L)/hs;c[HX+2]=z-d.z*o.L;c[RX]=d.x;c[RX+1]=d.y;c[RX+2]=d.z;return c},S=[.16,-.6,-.78],lv2=[-.1,.04,-1],u=V(...S).normalize(),b=Math.hypot(u.x,u.z),fx=u.x/b,fz=u.z/b,lo=-u.y*.141+.006,bx=C.x,bz=C.z,cx=clamp(bx*.5,.14,.24);
  return[[0,at('pk0',bx-fx*.42+.07,.24,bz-fz*.42,S)],[.46,at('pk0',bx-fx*.36,.15,bz-fz*.36,S)],[PK.touch,at('pk0',bx-fx*.16,lo,bz-fz*.16,S)],[PK.under,at('pk0',bx+fx*.0,lo+.008,bz+fz*.0,S)],[PK.lift,at('pk1',cx,.84,-.7,lv2)],[PK.dip,at('pk2',cx,.84,-.72,lv2)],[PK.toss,at('pk2',cx,1.02,-.72,lv2)],[PK.toss+.1,at('pk2',cx+.04,1.02,-.7,[0,-.1,-1])],[PK.grab,PZ.carry],[PK.end,PZ.carry]]};
 const HOP=.3;o.split=()=>{if(o.since>.45||o.since==null){o.hop=HOP;o.since=0;M.ev=2}};
 /* ---------- 动作匹配：每隔一小段时间，从真人动作里找最合适的一帧接下去播 ---------- */
 const M=o.mm={on:0,f:-1,r:1.2,cd:0,ev:0,ts:9,w:0,id:0,y:new Float64Array(16),d:new Float64Array(16),dv:new Float64Array(16),pv:new Float64Array(16),sx:0,sz:0,ft:{R:{},L:{}}},CH=[2,3,4,5,6,7,8,19,20,21,22,23,24,26,27,28];
 const mmRun=(dt,st,cw,sw_,ts)=>{const vm=Math.hypot(st.vx,st.vz),W_=st.wk||(st.mode==='relax'||st.mode==='carry')&&M.on&&M.set===1?1:0,act=MO&&!o.free&&!o.dv&&(st.mode==='play'||W_&&st.mode!=='pick'||(st.mode==='relax'||st.mode==='win'||st.mode==='lose')&&vm>(M.on?.2:.4));const J_=act&&!W_&&MO.js!=null&&(st.jp!=null||o.fol<0&&o.ty==='J'&&(st.commit||st.y>.015)||o.fol>=0&&o.shot.ty==='J'&&st.y>.015||M.jf!=null&&(st.y>.015||M.ja&&M.jf<MO.js+41&&M.jt<1.6));
  if(!act){if(M.on){M.on=0;M.f=-1;M.pc=null;M.rc=M.dp=M.dw=null;M.jf=null;for(const s of'RL'){const f=foot[s];f.u=1;f.k=null;f.sx=f.x;f.sz=f.z;f.y=0;f.fall=0;f.hopd=0;f.lunge=0;f.fr=0}for(let i=0;i<7;i++){cur[i?i+2:1]=M.y[i];vl[i?i+2:1]=0}}M.ts=9;M.ev=0;return 0}
  const A_=o.A,irot=(x,z)=>[x*cw-z*sw_,x*sw_+z*cw],rot=(x,z)=>[x*cw+z*sw_,-x*sw_+z*cw],A=MO.A,C=MO.C;
  if(!M.on){M.on=1;M.f=-1;M.ev=1;for(let i=0;i<7;i++)M.y[i]=cur[i?i+2:1];for(let i=0;i<3;i++){M.y[7+i]=cur[15+i];M.y[10+i]=0;M.y[13+i]=cur[HX+i]}M.pv.fill(0);M.d.fill(0);M.dv.fill(0);M.sx=M.sz=0;for(const s of'RL'){const f=foot[s],g=M.ft[s];g.lk=1;g.x=f.x;g.z=f.z;g.y=0;g.u=1;g.ow=0;g.op=0;f.lunge=0;f.fall=0;f.hopd=0}}
  M.ts+=dt;if(M.set!==W_){M.set=W_;M.f=-1;M.ev=1}
  if(J_)return mmJump(dt,st,cw,sw_);if(M.jf!=null){ // 落地：接着真人落地后的脚步
   M.f=Math.max(MO.js+41,M.jf);M.r=M.rr=1.25;M.jf=null;M.ev=0;M.cd=.24;M.ln=1;for(const s of'RL')M.ft[s].nw=1;M.w1=M.w4=0;o.step&&o.step(1)}
  // 接下来 0.6 秒会到哪里
  const q=M.q||(M.q={P:[[0,0],[0,0],[0,0]],v:[0,0],f:[[0,0],[0,0]],c:[1,1]});{let X=0,Z=0,vx=st.vx,vz=st.vz,k=0;const g=st.gx!=null,h_=.05;for(let t=h_;t<.61;t+=h_){if(g){const dx=st.gx-X,dz=st.gz-Z,d=Math.hypot(dx,dz),v=Math.min(st.gs,d*6)*ts,a=1-Math.exp(-h_*9*ts);vx+=((d>.02?dx/d*v:0)-vx)*a;vz+=((d>.02?dz/d*v:0)-vz)*a}else if(t>.3){vx*=.8;vz*=.8}X+=vx*h_;Z+=vz*h_;if(k===0&&t>.149||k===1&&t>.349||k===2&&t>.599){q.P[k]=irot(X,Z);k++}}for(;k<3;k++)q.P[k]=irot(X,Z)}
  q.w=W_;q.v=irot(st.vx,st.vz);'RL'.split('').forEach((s,i)=>{q.f[i]=irot(foot[s].x-st.x,foot[s].z-st.z);q.c[i]=M.ft[s].lk?1:0});q.y=M.y[1];
  {const z=st.zone,x=st.C?st.C.x:o.shot&&o.shot.C?o.shot.C.x:0,k=o.rs?6:z==='fore'?8:z==='head'||z==='bhr'?16:z==='front'?(x>-.1?2:4):z==='side'?(x>0?32:64):126;
   if(W_){q.ttc=q.ts=null;q.ty=126}else if(o.fol<0&&st.C&&st.ttc!=null){q.ttc=st.ttc;q.ts=null;q.ty=k;M.ty=k}else{q.ttc=null;q.ts=M.ts<.75?M.ts:null;q.ty=M.ty||126}}
  const go=(j,R)=>{for(let i=0;i<16;i++){const v=M.y[i];let n=A[j*C+CH[i]];if(i===1||i===4){n+=Math.round((v-n)/6.28319)*6.28319;M[i===1?'w1':'w4']=n-A[j*C+CH[i]]}M.d[i]=v-n;const a=(A[Math.min(j+1,MO.n-1)*C+CH[i]]-A[j*C+CH[i]])*30*R;M.dv[i]=clamp(M.pv[i]-a,-9,9)}M.f=j;M.r=R;M.nj=(M.nj||0)+1;for(const s of'RL')M.ft[s].nw=1};
  M.cd-=dt;const ev=M.ev,gj=st.gx!=null&&Math.hypot(st.gx+st.x-(M.gx||0),st.gz+st.z-(M.gz||0))>.35;if(st.gx!=null){M.gx=st.gx+st.x;M.gz=st.gz+st.z}M.ev=0;if(M.cd<=0)M.ln=0;const sp=Math.hypot(st.vx,st.vz),hot=o.fol>=0&&o.fol<.12||st.commit&&st.ttc<.16;
  if(M.ln&&M.f>=0);else if(ev===2&&!W_&&st.mode==='play'&&M.f>=0&&sp<1.3&&!(st.ttc!=null&&st.ttc<.45)&&MO.sp.length){let b=1e9,bj=-1;for(const j of MO.sp){let c=0;for(let s=0;s<2;s++){const x=A[j*C+9+s*5]-q.f[s][0],z=A[j*C+10+s*5]-q.f[s][1];c+=x*x+z*z}c+=(A[j*C+3]-q.y)**2*.2;if(c<b){b=c;bj=j}}if(bj>=0&&b<.5){go(bj,1.3);M.cd=.17}}
  else if(M.f<0||M.cd<=0||gj||ev||M.f>MO.k[MO.ck[M.f|0]].b-5){M.cd=.1;const j0=M.f<0?-1:Math.round(M.f),c0=j0<0||j0>MO.k[MO.ck[j0]].b-5?1e9:MO.cost(j0,M.r,q,1e9),mg=j0<0?0:hot?1.6:gj||ev?.12:.3,[j,R,c]=MO.find(q,c0-mg);M.c0=c0;M.cb=c;if(j>=0&&(j0<0||Math.abs(j-j0)>4))go(j,R)}
  if(!(M.f>=0&&M.f<MO.n)){const k=MO.k.find(k=>(k.w|0)===W_);M.f=k.a+2;M.r=1.1;M.rr=1.1;for(let i=0;i<16;i++)if(!isFinite(M.y[i]+M.d[i]+M.dv[i])){M.y[i]=A[(M.f|0)*C+CH[i]];M.d[i]=M.dv[i]=M.pv[i]=0}for(const s of'RL'){const g=M.ft[s];if(!isFinite(g.x+g.z+g.y+(g.ox||0)+(g.oz||0)+(g.oy||0))){g.x=st.x+(s==='R'?.12:-.12);g.z=st.z;g.y=0;g.lk=1;g.u=1;g.ox=g.oz=g.oy=0}}}
  // 播放速度跟着实际移动速度和击球时间走
  {const j=Math.min(MO.n-1,Math.round(M.f)),h_=MO.nh[j];let R=M.r;if(q.ttc!=null&&h_>=0&&MO.ck[h_]===MO.ck[j]){const w=clamp((h_-M.f)/(30*Math.max(q.ttc,.03)),.65,2.1);R=mix(R,w,q.ttc<.55?1:.5)}else if(sp>.8){const x=MO.V2[j*2],z=MO.V2[j*2+1],l=Math.hypot(x,z);if(l>.7){const d=(x*q.v[0]+z*q.v[1])/(l*sp);if(d>.6)R=W_?clamp(sp/l,.8,1.35):clamp(sp/l,.8,1.9)}}M.rr=(M.rr||R)+(R-(M.rr||R))*(1-Math.exp(-dt*12));M.f=Math.min(MO.k[MO.ck[j]].b-1.01,M.f+dt*30*M.rr)}
  const i0=M.f|0,u=M.f-i0,a0=i0*C,a1=(i0+1)*C,S=c=>A[a0+c]+(A[a1+c]-A[a0+c])*u,w=11;
  for(let i=0;i<16;i++){const e=Math.exp(-w*dt),k=(M.dv[i]+w*M.d[i])*dt;M.d[i]=(M.d[i]+k)*e;M.dv[i]=(M.dv[i]-w*k)*e;const n=S(CH[i])+(i===1?M.w1||0:i===4?M.w4||0:0)+M.d[i];M.pv[i]=clamp((n-M.y[i])/Math.max(dt,.004),-12,12);M.y[i]=n}
  // 脚：真人踩住时就钉在地上，离地后落到真人下一步的位置
  let ax=0,az=0,nl=0;'RL'.split('').forEach((s,k)=>{const f=foot[s],g=M.ft[s],b=9+k*5,con=A[i0*C+25]>>k&1,[rx,rz]=rot(S(b),S(b+1)),X=st.x+rx,Z=st.z+rz;let cy=Math.max(0,S(b+2)-(st.y||0));
   const lift=(d,h_)=>{g.lk=0;g.u=0;g.d=d;g.h=h_;g.ox=g.x-X;g.oz=g.z-Z;g.oy=g.y-cy};
   if(g.lk){const dr=Math.hypot(X-g.x,Z-g.z);if(!con&&(cy>.004||dr>.03)){const n=MO.on[k][i0];lift(clamp(n>=0?(n-M.f)/(30*M.rr):.2,.1,.4),0)}else if(con&&(dr>(M.ft[s==='R'?'L':'R'].lk?W_?.17:.27:W_?.3:.42)||W_&&dr>.06&&Math.hypot(g.x-st.x,g.z-st.z)>.46))lift(W_?.2:.15,.045)}
   else if(g.nw){g.ox=g.x-X;g.oz=g.z-Z;const n=MO.on[k][i0],rem=con?clamp(Math.hypot(g.ox,g.oz)/4.2,.09,.2):clamp(n>=0?(n-M.f)/(30*M.rr):.2,.09,.4);g.d=rem;g.u=0;g.oy=g.y-cy;g.h=con&&g.y<.02?Math.min(.03,Math.hypot(g.ox,g.oz)*.3):0}g.nw=0;
   if(!g.lk){g.u=Math.min(1,g.u+dt/g.d);const e=1-g.u*g.u*(3-2*g.u);g.x=X+g.ox*e;g.z=Z+g.oz*e;g.y=Math.max(0,cy+(g.oy||0)*e,Math.sin(g.u*Math.PI)*g.h);if(con&&g.u>=1){g.lk=1;g.y=0;o.step&&o.step(clamp(sp/4,.25,1))}}
   if(g.lk){g.y=0;ax+=g.x-X;az+=g.z-Z;nl++}
   f.x=g.x;f.z=g.z;f.y=g.y;f.u=1;f.air=false;f.fr=!g.lk;f.k=null;let yw=S(b+3)+cwY(cw,sw_);yw+=Math.round((f.yaw-yw)/6.28319)*6.28319;{const y0=f.yaw;if(g.lk){const d=yw-y0;yw=Math.abs(d)<.34?y0:yw-Math.sign(d)*.34;f.yaw+=(yw-y0)*(1-Math.exp(-dt*14));const B=A_[s].ball,r2=y=>[B.x*Math.cos(y)+B.z*Math.sin(y),-B.x*Math.sin(y)+B.z*Math.cos(y)],p=r2(y0),n=r2(f.yaw);g.x+=p[0]-n[0];g.z+=p[1]-n[1];f.x=g.x;f.z=g.z}else f.yaw+=(yw-y0)*(1-Math.exp(-dt*24))}f.pit=(f.pit||0)+(S(b+4)*(g.lk||cy>.01?1:.6)-(f.pit||0))*(1-Math.exp(-dt*24))});
  {const k=1-Math.exp(-dt*10),tx=nl?clamp(ax/nl*.4,-.11,.11):0,tz=nl?clamp(az/nl*.4,-.11,.11):0;M.sx+=(tx-M.sx)*k;M.sz+=(tz-M.sz)*k}
  // 等球时：站低一点的准备姿势
  const far=Math.hypot(q.P[2][0],q.P[2][1]),id=sp<.7&&far<.3&&(q.ttc==null||q.ttc>.45)&&M.ts>.45?1:0;M.id+=(id-M.id)*(1-Math.exp(-dt*7));
  const sw=st.commit||o.fol>=0&&o.fol<.24||st.hd&&st.ttc!=null&&st.ttc<.3?1:0;M.w+=(sw-M.w)*(1-Math.exp(-dt*(sw?13:9)));return 1};
 /* 跳杀：蓄力 → 起跳 → 背弓 → 挥拍 → 落地，按真人影片逐帧 */
 const mmJump=(dt,st,cw,sw_)=>{const A=MO.A,C=MO.C,b=MO.js,air=st.y>.015,irot=(x,z)=>[x*cw-z*sw_,x*sw_+z*cw],rot=(x,z)=>[x*cw+z*sw_,-x*sw_+z*cw];
  if(M.jf==null){M.jf=b;M.jt=0;M.jh=0;M.jy=0;M.ja=0;for(const s of'RL'){const g=M.ft[s],k=s==='R'?9:14,[x,z]=rot(A[b*C+k],A[b*C+k+1]);g.ox=g.x-st.x-x;g.oz=g.z-st.z-z;g.oy=g.y;g.jt=0}for(let i=0;i<16;i++){M.d[i]=M.y[i]-A[b*C+CH[i]];if(i===1||i===4)M.d[i]=Math.atan2(Math.sin(M.d[i]),Math.cos(M.d[i]));M.dv[i]=0}M.w1=M.w4=0}
  M.jt+=dt;let f;if(o.fol>=0&&o.shot.ty==='J'&&!M.jh){M.jh=1;M.jy=Math.max(.05,st.y)}if(M.jh)f=b+34+8*clamp(1-st.y/M.jy,0,1);else if(!air&&M.ja)f=b+42;else if(!air)f=b+Math.min(6.4,M.jt*50);else{M.ja=(M.ja||0)+dt;f=b+6.4+Math.min(1,M.ja/.26)*15;if(st.commit&&st.ttc!=null)f=Math.max(f,b+34-Math.max(0,st.ttc)*55)}
  M.jf+=clamp(f-M.jf,-dt*30,dt*(M.jh||st.commit&&st.ttc<.12?130:75));const i0=Math.min(MO.n-2,M.jf|0),u=M.jf-i0,S=c=>A[i0*C+c]+(A[(i0+1)*C+c]-A[i0*C+c])*u,w=16;
  for(let i=0;i<16;i++){const e=Math.exp(-w*dt),k=(M.dv[i]+w*M.d[i])*dt;M.d[i]=(M.d[i]+k)*e;M.dv[i]=(M.dv[i]-w*k)*e;const n=S(CH[i])+M.d[i];M.pv[i]=clamp((n-M.y[i])/Math.max(dt,.004),-12,12);M.y[i]=n}
  'RL'.split('').forEach((s,k)=>{const g=M.ft[s],F=foot[s],q=9+k*5,[rx,rz]=rot(S(q),S(q+1)),X=st.x+rx,Z=st.z+rz,on=!air&&M.jf<b+7;
   if(on&&g.lk&&Math.hypot(X-g.x,Z-g.z)<.3)g.y=0;else{if(g.lk){g.lk=0;g.ox=g.x-X;g.oz=g.z-Z;g.oy=0;g.jt=0}g.jt=(g.jt||0)+dt;const e=Math.exp(-g.jt*14);g.x=X+g.ox*e;g.z=Z+g.oz*e;g.y=S(q+2)+(g.oy||0)*e+(on?Math.sin(Math.min(1,g.jt/.12)*Math.PI)*.04:0);g.u=1;g.d=.12;g.h=0;if(on&&g.jt>.12){g.lk=1;g.y=0}}
   F.x=g.x;F.z=g.z;F.y=g.y;F.u=1;F.air=air;F.fr=!g.lk;F.k=null;let yw=S(q+3)+cwY(cw,sw_);yw+=Math.round((F.yaw-yw)/6.28319)*6.28319;F.yaw+=(yw-F.yaw)*(1-Math.exp(-dt*18));F.pit=(F.pit||0)+(S(q+4)-(F.pit||0))*(1-Math.exp(-dt*24))});
  M.f=M.jf;M.sx*=.9;M.sz*=.9;M.id*=.8;M.w+=(.55-M.w)*(1-Math.exp(-dt*12));return 2};
 const cwY=(c,s)=>Math.atan2(s,c);
 /* 骨盆和躯干用真人的；手和球拍要打到球，所以挥拍那一下以击球动作为主 */
 const wkBody=(ci,dt,st)=>{const o1_=ci[1],T0=ci.slice(0,9),y=M.y,w=M.w,k=1-w,nm=v=>v-Math.round(v/6.28319)*6.28319,cr=st.mode==='carry'?1:0;
  ci[0]=ci[0]*w+M.sx;ci[2]=ci[2]*w+M.sz;ci[1]=mix(y[0],ci[1],.3*w);ci[3]=mix(nm(y[1]),ci[3],.4*w);ci[4]=mix(y[2],ci[4],.4*w);ci[5]=mix(y[3],ci[5],.4*w);ci[6]=mix(nm(y[4]),ci[6],.6*w);ci[7]=mix(y[5]+(st.tired||0)*.05,ci[7],.6*w);ci[8]=mix(y[6],ci[8],.6*w);
  const v_=Math.hypot(st.vx,st.vz);M.gm=(M.gm==null?1:M.gm)+((v_>.35?1:0)-(M.gm==null?1:M.gm))*(1-Math.exp(-dt*(v_>.35?9:4)));const ws=(st.mode==='win'||st.mode==='lose'?0:1)*M.gm,g_=(1-M.gm)*.75;for(let i=1;i<9;i++)if(i!==2)ci[i]=mix(ci[i],i===1?Math.max(o1_,-.035):T0[i],g_);for(let i=0;i<3;i++){ci[HX+i]=mix(ci[HX+i],y[13+i]+(i===0?.05:0),.8*k*ws);ci[15+i]=mix(ci[15+i],y[7+i],.9*k*ws*(1-cr))}ci[RX+2]-=clamp((y[15]-y[7+2])*.5,-.25,.25)*k*ws;M.pw=k*ws*(1-cr)};
 const mmBody=(ci,dt,st)=>{if(M.set===1){wkBody(ci,dt,st);dePop(ci,dt);return}const y=M.y,w=M.w,id=M.id,o1=ci[1],o3=ci[3],o6=ci[6],RD=o.rd||PZ.ready;const nm=(v,r0)=>v+Math.round((r0-v)/6.28319)*6.28319,py=nm(y[1],0),cy=nm(y[4],0);
  ci[1]=mix(y[0],o1,.3*w);if(id>.01)ci[1]=mix(ci[1],Math.min(ci[1],RD[1]),id);if(M.jf==null)ci[1]-=(st.y||0)/hs;ci[3]=mix(py,o3,.3*w);ci[4]=mix(mix(y[2],Math.max(y[2],RD[4]),id),ci[4],.3*w);ci[5]=mix(y[3],ci[5],.3*w);ci[6]=mix(cy,o6,.55*w);ci[7]=mix(mix(y[5],Math.max(y[5],RD[7]),id),ci[7],.55*w);ci[8]=mix(y[6],ci[8],.55*w);
  {const g=st.commit||o.fol>=0&&o.fol<.22||st.ttc!=null&&st.C&&st.ttc<.07;M.wh=o.fol>=0&&o.fol<.02?1:(M.wh||0)+((g?1:w)-(M.wh||0))*(1-Math.exp(-dt*(g?32:9)))}const wh=Math.max(w,M.wh),a=(ci[6]-o6)*(1-wh),c=Math.cos(a),n=Math.sin(a),dy=(ci[1]-o1)*(1-wh);for(const i of[HX,RX,18,15]){const x=ci[i],z=ci[i+2];ci[i]=x*c+z*n;ci[i+2]=-x*n+z*c}ci[HX+1]+=dy;ci[16]+=dy;
  const l=.8*(1-w)*(1-id)*(st.mode==='play'?1:.4);M.pw=l;ci[15]=mix(ci[15],y[7],l);ci[16]=mix(ci[16],y[8],l);ci[17]=mix(ci[17],y[9],l);
  const[sx,sz]=[M.sx,M.sz];ci[0]=ci[0]*w*.4+sx;ci[2]=ci[2]*w*.4+sz;
  {const tc=o.fol>=0?o.fol:st.commit&&st.ttc!=null?st.ttc:1,k=o.fol>=0?clamp(1-(tc-.03)/.17,0,1):clamp(1-(tc-.01)/.13,0,1),R_=M.rc||(M.rc=[0,0,0]);let n=[0,0,0];if(k>0&&o.shr){const d=V(ci[HX]-ci[0]-o.shr.x,(ci[HX+1]-ci[1])*hs-o.shr.y-o.ppy,ci[HX+2]-ci[2]-o.shr.z),l=d.length(),e=l-o.arl;if(e>0){const q=Math.min(e,.42)*k*k*(3-2*k)/l;n=[d.x*q,d.y*q,d.z*q]}}
   const a_=1-Math.exp(-dt*(o.fol>=0||tc<.03?60:34));for(let i=0;i<3;i++){R_[i]+=(n[i]-R_[i])*a_;ci[i]+=i===1?clamp(R_[1],-.25,.05)/hs:R_[i]}}
  dePop(ci,dt)};
 const dePop=(ci,dt)=>{{const p=M.pc,D=M.dp||(M.dp=new Float64Array(9)),W=M.dw||(M.dw=new Float64Array(9)),r=ci.slice(0,9);if(p)for(let i=0;i<9;i++){let j=r[i]-p[i];if(i===3||i===6)j-=Math.round(j/6.28319)*6.28319;const lm=(i<3?3.2:13)*Math.max(dt,.002);if(Math.abs(j)>lm)D[i]-=j-Math.sign(j)*lm}
   for(let i=0;i<9;i++){const w_=17,e=Math.exp(-w_*dt),q=(W[i]+w_*D[i])*dt;D[i]=(D[i]+q)*e;W[i]=(W[i]-w_*q)*e;ci[i]+=D[i]}M.pc=r}};
 /* 鱼跃：tc 秒后触球；C 为局部触球点（可为空=扑空） */
 const rotY=(c,w)=>{const a=c.slice(),cs=Math.cos(w),sn=Math.sin(w),q=(i,j)=>{const x=c[i],z=c[j];a[i]=x*cs+z*sn;a[j]=-x*sn+z*cs};q(0,2);q(HX,HX+2);q(RX,RX+2);q(15,17);q(18,20);q(21,22);q(24,25);a[3]+=w;a[6]+=w;return a};
 o.diveStart=(yaw,tc)=>{o.dv={t:0,yaw,tc,hit:0};o.fol=-1;o.ty=null;o.hop=0};
 const dive=(dt,st)=>{const D=o.dv;D.t+=dt;const u=D.t-D.tc,L=V(st.C?st.C.x:0,st.C?st.C.y:0,st.C?st.C.z:0);let c=keys([[-D.tc,PZ.d0],[-D.tc+.1,PZ.d0],[-.04,PZ.d1],[.05,PZ.d1],[.2,PZ.d2],[.5,PZ.d2],[.7,PZ.d3],[.92,PZ.d4],[1.1,PZ.ready]],u);c=rotY(c,D.yaw*clamp((1.15-u)/.3,0,1));
  if(D.C&&u<.07){const k=clamp(1-Math.abs(u)/.14,0,1),sh=V(c[0],(R('pelvis').y+c[1]*hs)+.12,c[2]).add(V(0,0,-.42).applyAxisAngle(UP,D.yaw)),d=sub(D.C,sh).normalize();const g=D.C.clone().addScaledVector(d,-o.L);c[HX]=mix(c[HX],g.x,k);c[HX+1]=mix(c[HX+1],g.y/hs,k);c[HX+2]=mix(c[HX+2],g.z,k);c[RX]=mix(c[RX],d.x,k);c[RX+1]=mix(c[RX+1],d.y,k);c[RX+2]=mix(c[RX+2],d.z,k)}
  const fs=dt*60;spring(dt,c,u<.1?34:17,u<.1?50:20,u<.1?34:17);
  const fly=u>-D.tc+.09&&u<.62;for(const[s,i]of[['R',21],['L',24]]){const f=foot[s],kk=1-Math.exp(-dt*(fly?16:12)),w=u<.1?.26:.07;f.x+=(st.x+cur[i]-f.x)*kk;f.z+=(st.z+cur[i+1]-f.z)*kk;f.y+=((fly?(s==='L'&&u<.1?w+.1:w):0)-f.y)*kk;f.pit=(f.pit||0)+((fly?1.25:u<.95&&s==='L'?1:0)-(f.pit||0))*kk;f.yaw+=(D.yaw*(u<.8?1:0)-f.yaw)*kk;f.u=1;f.air=fly;f.fall=0;f.lx=f.x-st.x;f.lz=f.z-st.z}
  if(u>1.08){o.dv=null;o.since=9;for(const s of'RL'){foot[s].y=0;foot[s].pit=0}}o.solve(cur.slice(),fs);swoosh(dt)};
 /* 每帧更新。st: {x,z,y,vx,vz（都已换到面向坐标）, mode, C(局部触球点), ttc, commit, kind} */
 /* 万一算出坏数值，立刻重置成站立姿势，角色不会整个消失 */
 const heal=()=>{let bad=!isFinite(o.wy||0)||!isFinite(o.wv||0)||!isFinite(o.gq||0);for(let i=0;i<N;i++)if(!isFinite(cur[i]+vl[i]+off[i]+vof[i]))bad=1;for(const s of'RL')if(!isFinite(foot[s].x+foot[s].z+foot[s].y+(foot[s].pit||0)+foot[s].yaw))bad=1;for(const b of bones)if(!isFinite(b.quaternion.x+b.position.x+b.position.y))bad=1;if(!isFinite(rk.quaternion.x+rk.position.x))bad=1;if(!bad)return;for(let i=0;i<N;i++){cur[i]=PZ.ready[i];vl[i]=off[i]=vof[i]=0}o.init=false;o.fol=-1;o.sid=0;o.dv=null;o.qH=null;o.wy=o.wv=o.gq=0;o.hop=o.cush=0;o.snapNow=null;o.hz=null;o.na=o.nw=0;trl.length=0;av.h.set(0,0,0);av.r.set(0,0,0);av.l.set(0,0,0);swv.set(0,0,0);CL.uSw.value.set(0,0,0);for(const s of'RL'){Object.assign(foot[s],{x:0,y:0,z:0,yaw:0,pit:0,u:1});const a=A[s];a.n=null;a.rz=null;a.tw=0;a.rp.set(0,0,-1);a.qh.set(0,0,0,1)}o.healed=(o.healed||0)+1};
 const coil=(g,tc,k=1)=>{const u=clamp(1-tc/.62,0,1),q=(u<.62?Math.sin(u/.62*Math.PI/2):Math.cos((u-.62)/.38*Math.PI/2*.8))*k,w=u*u*(3-2*u)*k;g[1]-=.15*q;g[2]+=.07*q;g[3]-=.12*w;g[6]-=.2*w;g[4]+=.07*q;g[7]-=.06*w;g[HX+1]+=.06*w-.09*q;g[HX+2]+=.08*w;g[16]-=.06*q};
 const stD=st=>{const a=st.db==='n'?PZ.dn:PZ.df,k=clamp(st.dk||0,0,1);return st.db==='d'?k>=1?PZ.dd:a.map((v,i)=>mix(v,PZ.dd[i],k*k*(3-2*k))):a};
 const SW=.61,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},ph1=x=>x-Math.floor(x);
 /* 支撑期：脚跟着地→放平→提踵；摆动期：蹬离→收腿→勾脚 */
 const wpit=q=>{if(q<SW){const u=q/SW;return u<.16?-.36*(1-ss(0,.16,u)):.34*ss(.52,.8,u)+.7*ss(.78,1,u)}const u=(q-SW)/(1-SW);return 1.04*(1-ss(0,.5,u))-.36*ss(.45,.92,u)};
 const walkStart=(st,dir)=>{const al=s=>(foot[s].x-st.x)*dir[0]+(foot[s].z-st.z)*dir[1],s=foot.R.u<1?'R':foot.L.u<1?'L':al('R')<=al('L')?'R':'L';o.wp=ph1(SW-.02+(s==='R'?0:.5));for(const q of'RL')foot[q].ws=0};
 const walkFeet=(dt,st,sp,dir)=>{const sl=o.sl=clamp(Math.sqrt(.34*Math.max(sp,.2))*o.gs*hs,.28,.88);o.wp=ph1((o.wp||0)+sp*dt/(2*sl));
  for(const s of'RL'){const f=foot[s],q=ph1(o.wp+(s==='R'?0:.5)),sg=s==='R'?1:-1;f.air=false;f.k='walk';f.lunge=0;f.fall=0;f.turn=0;const pt=wpit(q)*clamp(sp/1.3,.35,1.08);
   if(q<SW){if(f.ws){f.ws=0;o.step&&o.step(.25)}f.u=1;f.y+=(0-f.y)*(1-Math.exp(-dt*30));f.pit=(f.pit||0)+(pt-(f.pit||0))*(1-Math.exp(-dt*40))}
   else{if(!f.ws){f.ws=1;f.sx=f.x;f.sz=f.z;f.sy=f.yaw}const u=f.u=Math.min(.999,(q-SW)/(1-SW)),rem=(1-u)*(1-SW)*2*sl/Math.max(sp,.2),k=sl*.57,w=o.gw*sg,tx=st.x+st.vx*rem+dir[0]*k-dir[1]*w,tz=st.z+st.vz*rem+dir[1]*k+dir[0]*w,e=u<.5?.5*Math.pow(2*u,1.75):1-.5*Math.pow(2-2*u,1.75);
    let nx=mix(f.sx,tx,e),nz=mix(f.sz,tz,e);const dx=nx-f.x,dz=nz-f.z,m=Math.hypot(dx,dz),cp=8*dt;if(m>cp){nx=f.x+dx/m*cp;nz=f.z+dz/m*cp}f.x=nx;f.z=nz;f.y=(.026*Math.sin(Math.PI*u)+.075*ss(0,.3,u)*(1-ss(.3,.72,u)))*clamp(sp,.5,1.1)+.018*ss(.5,1,u);f.pit=(f.pit||0)+(pt-(f.pit||0))*(1-Math.exp(-dt*45));
    let d=o.wy-sg*.1-f.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));f.yaw+=d*(1-Math.exp(-dt*12))}}};
 /* 上身：骨盆每步起伏一次、朝支撑脚移动一点；骨盆与肩膀反向转；手臂和对侧脚一起摆 */
 const walkBody=(ci,sp,st)=>{const w=o.ww,a=clamp(sp/1.4,.35,1.3)*w,p=o.wp*2*Math.PI,c=Math.cos(p-.12),n=Math.sin(p),c2=Math.cos(2*p-.25),A=o.ga*a;
  ci[1]+=(-.03-.021*c2)*a;ci[0]+=.02*Math.sin(p+.25)*a;ci[3]+=.085*c*a;ci[5]+=-.05*Math.sin(p+.2)*a;ci[6]-=.1*c*a;ci[8]+=.012*n*a;ci[7]+=(.012*Math.cos(2*p))*a;
  const sw=(i,g,y0)=>{const f=g>0?g*.2:g*.16;ci[i+2]-=f*A;ci[i+1]+=(g>0?.075*g*g:.028*g*g)*A;ci[i]-=(i===HX?1:-1)*(g>0?.05*g:0)*A};
  sw(HX,-c*.72,0);ci[RX+1]+=-c*.1*A;if(st.mode!=='carry')sw(15,c,0)};
 o.gs=1+(idx%3-1)*.02;o.gw=.055+(idx%2)*.012;o.ga=.95+(idx%3)*.1;
 o.update=(dt,st)=>{dt=Math.max(dt,1e-5);heal();o.db=st.db||null;const RD=st.db?stD(st):PZ.ready,DF=st.db?st.db==='n'?PZ.dn:PZ.dd:PZ.def;o.rd=st.db?RD:null;o.pz=st.z;if(o.fol<0)o.tb=!!st.tb;{const on=o.tb&&(o.fol>=0?o.shot&&o.shot.tb:st.ttc!=null&&st.kind==='drop'),q=on?tbA(o.fol>=0?o.fol:-st.ttc):[o.na||0,0];o.na=q[0];o.nw=(o.nw||0)+clamp(q[1]-(o.nw||0),-dt*9,dt*12)}
  const ts=st.ts||1;if(o.dv){o.t+=dt;dive(dt*ts,st);return}o.t+=dt;if(o.fol<0&&!(o.ty&&st.commit)){o.zone=st.zone;o.bh=st.zone==='bhr'}const sp=Math.hypot(st.vx,st.vz),m=clamp(sp/4,0,1);let tg,rate=15;
  {const ka=1-Math.exp(-dt*13),cx=clamp((st.vx-(o.pvx==null?st.vx:o.pvx))/Math.max(dt,.004),-22,22),cz=clamp((st.vz-(o.pvz==null?st.vz:o.pvz))/Math.max(dt,.004),-22,22);o.pvx=st.vx;o.pvz=st.vz;o.lx=(o.lx||0)+(cx*.02+st.vx*.038-(o.lx||0))*ka;o.lz=(o.lz||0)+(cz*.02+st.vz*.038-(o.lz||0))*ka;const l=Math.hypot(o.lx,o.lz);if(l>.34){o.lx*=.34/l;o.lz*=.34/l}}
  const wk=!!st.wk&&sp>.3;{o.wy=o.wy||0;let d=(st.wk?(sp>.3?Math.atan2(-st.vx,-st.vz):o.wy):st.face||0)-o.wy;d=Math.atan2(Math.sin(d),Math.cos(d));let rT=null;if(st.mode==='play'&&!st.wk){if(o.fol<0&&st.ttc!=null&&(st.zone==='rR'||st.zone==='rL')){o.rs=st.zone;rT=1}else if(o.rs){rT=o.fol>=0&&o.fol<.05?1:0;if(!rT&&Math.abs(o.wy)<.05)o.rs=rT=null}}else o.rs=null;
   if(rT!=null){const g=rT?(o.rs==='rR'?-2.18:2.62):0,w=rT?12:8.2,n=Math.max(1,Math.ceil(dt/.01)),h_=dt/n;for(let i=0;i<n;i++){o.wv=clamp((o.wv||0)+((g-o.wy)*w*w-2*w*(o.wv||0))*h_,-14,14);o.wy+=o.wv*h_}}else if(st.mode==='play'&&!st.wk&&st.ttc!=null)o.wy*=Math.exp(-dt*16);else{o.wv=(o.wv||0)+(clamp(d*9,-6.5,6.5)-(o.wv||0))*(1-Math.exp(-dt*14));o.wy+=o.wv*dt}if(o.wy>Math.PI)o.wy-=2*Math.PI;if(o.wy<-Math.PI)o.wy+=2*Math.PI}
  const cw=Math.cos(o.wy),sw_=Math.sin(o.wy),rot=(x,z)=>[x*cw+z*sw_,-x*sw_+z*cw],RS=o.rs;if(RS&&st.C)st={...st,C:V(st.C.x*cw-st.C.z*sw_,st.C.y,st.C.x*sw_+st.C.z*cw)};if(wk){const[a,b]=rot(0,-6);o.look.set(a,1.45,b)}
  if(o.fol>=0){o.fol+=o.shot.ty==='J'?dt*ts:dt;tg=line(o.K,o.fol);if(o.fol>o.K[o.K.length-1][0])o.fol=-1}
  else if(st.mode==='pick'){if(!o.pkK||o.pkC!==st.pkC){o.pkC=st.pkC;o.pkK=pickK(st.pkC)}tg=line(o.pkK,st.pkt)}
  else if(st.mode==='carry'||st.mode==='catch'){tg=PZ[st.mode];rate=11}
  else if(st.mode==='serve'){tg=PZ.sv0;if(st.ttc!=null){const K=serveK(st.C,st.kind);refine(K[3][1],st.C);tg=line(K,-st.ttc)}}
  else if(st.jp!=null){const u=st.jp;tg=u<.09?PZ.j0:keys([[.09,PZ.j0],[.17,PZ.j1],[.27,PZ.j2],[.6,PZ.j2]],u);rate=30;o.ty='J'}
  else if(st.C&&st.ttc!=null){if(!st.commit)o.ty=null;const ty=o.ty||(st.jump&&(st.commit||st.jp!=null)?'J':typD(st.C,st.kind));if(st.commit)o.ty=ty;const ks=swing(st.C,st.kind,ty),lead=ks[0][0];
   if(st.commit){const c=ks[ks.length-1][1];refine(c,st.C);tg=line([...ks,...back(follow(c,{kind:st.kind,ty,tb:o.tb&&(ty==='l'||ty==='bl')&&st.kind==='drop',C:st.C}),{kind:st.kind,ty,tb:o.tb&&(ty==='l'||ty==='bl')&&st.kind==='drop'}).slice(1)],ty==='J'?Math.max(-st.ttc*ts,st.y>.05?-.19:-9):-st.ttc)}
   else if(st.hd&&st.ttc<1.3){tg=line(ks,-Math.max(st.ttc,.12));rate=19;if(ty==='o'||ty==='B')coil(tg=tg.slice(),st.ttc,ty==='B'?.5:1)}
   else if(st.ttc<(ty==='B'?.62:ty==='o'?.6:.45)){let lowr=0;const u=clamp(1-st.ttc/(ty==='o'?.6:ty==='B'?.62:.45),0,1),A_=ks[0][1],B_=ks[1][1],w=u*u*(ty==='o'?.34:.2);tg=A_.map((v,i)=>mix(v,B_[i],w));if((ty==='l'||ty==='b'||ty==='bl')&&st.C.y<1.1){const k=clamp((.2-st.ttc)/.14,0,1)*.9;if(k>0){const c=ks[ks.length-1][1];tg=tg.map((v,i)=>mix(v,c[i],k));lowr=1}}if(ty==='o'){const s=V(-.16,1.46,-.18),d=sub(V(o.look.x,o.look.y/hs,o.look.z),s).normalize().multiplyScalar(.54);tg[15]=mix(tg[15],s.x+d.x,.75);tg[16]=mix(tg[16],s.y+d.y,.75);tg[17]=mix(tg[17],s.z+d.z,.75);coil(tg,st.ttc)}if(st.ttc<.07&&o.hz)tg=o.hz.slice();else o.hz=tg.slice();rate=lowr?24:17}
   else tg=RS?PZ.rrun:st.zone==='bhr'?PZ.bback:st.zone==='fore'?PZ.back:st.zone==='head'?HB:st.zone==='front'?(ty==='b'||ty==='bl'?PZ.bfwd:PZ.fwd):st.zone==='side'?(st.C.x<0?PZ.bfwd:DF):st.def?DF:RD}
  else tg=st.mode==='win'?(o.rnd>.5||CL.uFq.value?PZ.win:PZ.win2):st.mode==='lose'?PZ.lose:st.mode==='relax'?(sp>.5?PZ.relax:st.tired>.3?PZ.gasp:o.rnd>.66?PZ.str:o.rnd>.36?PZ.wipe:PZ.relax):st.chg&&st.vz<-.8?PZ.chg:(st.dist||0)>1.9&&sp>1.2&&!st.db?PZ.jog:RD;if(st.mode!==o.lm){o.lm=st.mode;o.rnd=Math.random()}if(st.mode==='win'||st.mode==='lose'||st.mode==='relax')rate=8;
  if(st.mode==='win'||st.mode==='lose'){o.mt=(o.mt||0)+dt;const u=o.mt,q=Math.max(0,1-u/1.25);tg=tg.slice();if(st.mode==='win'){const s=Math.sin(u*12.5)*q;tg[16]+=.085*s;tg[17]-=.05*s;tg[7]+=.07*s;tg[1]-=.03*Math.abs(s);tg[HX+1]+=.03*s}else{const s=Math.sin(Math.min(1,u/.9)*Math.PI);tg[7]+=.16*s;tg[1]-=.03*s;tg[4]+=.04*s}}else o.mt=0;{const I=fm.morphTargetInfluences;if(I&&I.length>8)I[8]+=((st.mode==='win'&&I[5]<.1?1:0)-I[8])*(1-Math.exp(-dt*12))}
  if(st.wk&&o.fol<0&&st.mode!=='win'&&st.mode!=='lose'){tg=PZ.walk;rate=9;if(st.mode==='carry'){tg=tg.slice();tg[15]=-.27;tg[16]=1.04;tg[17]=-.36}}
  if(st.mode==='play'&&!st.wk&&o.fol<0&&!st.commit&&(o.hop>0||o.since<HOP+.07)){const g=tg;tg=PZ.split;if(st.db){tg=tg.slice();for(let i=3;i<21;i++)tg[i]=g[i];if(st.db==='d')tg[1]=-.37;else{for(let i=21;i<27;i++)tg[i]=mix(tg[i],g[i],.45);tg[1]=-.27}}else if(st.hd&&st.ttc!=null&&st.ttc<.45){tg=tg.slice();for(let i=3;i<21;i++)tg[i]=g[i]}}
  tg=tg.slice();if(o.zone==='front'&&o.hop<=0&&(o.fol>=0?o.shot.ty!=='o'&&o.shot.ty!=='J'&&o.shot.ty!=='sv':st.C&&st.ttc<.36&&o.ty!=='o'&&st.C.y<(st.db?1.3:1.85)*hs)&&!(st.db&&o.fol>=0&&o.shot.C&&o.shot.C.y>=1.3*hs)){const bh=o.fol>=0?o.shot.ty==='b'||o.shot.ty==='bl':st.C.x<-.12;tg[21]=bh?-.02:.2;tg[22]=-.7;tg[23]=bh?.3:-.12;tg[24]=bh?-.24:-.16;tg[25]=.52;tg[26]=.85;tg[1]=Math.min(tg[1],-.34);tg[2]=-.1}const idle=!st.wk&&o.fol<0&&!(st.C&&(st.commit||st.ttc<.46))&&st.mode!=='serve'&&st.mode!=='pick',trav=st.zone&&st.zone!=='mid'&&st.C;
  if(idle){ // 跑动时的转身、倾斜和重心起伏
   const ph=Math.atan2(-st.vx,-st.vz),bk=Math.abs(ph)>1.75,rec=o.back>0,yw=trav?0:m*(bk?0:clamp(ph,-1.2,1.2)*.5);tg[3]+=yw;tg[6]+=yw*.75;
   if(st.mode==='play'&&!trav)tg[1]+=.1*clamp(sp/1.3,0,1);
   if(st.mode==='play'){tg[1]+=(Math.abs(Math.sin(o.t*8))-.5)*.035*(1-m);tg[HX+1]+=Math.sin(o.t*5.5)*.008}
   if(st.mode==='win'){const b=Math.sin(o.t*13);tg[16]+=b*.07;tg[1]+=Math.abs(b)*.03}
   if(st.mode==='relax'||st.mode==='lose'){const q=foot.L.lz-foot.R.lz||0;tg[17]+=q*.35*m*1.6;tg[HX+2]-=q*.3*m;tg[1]+=Math.sin(o.t*2)*.004}
   else if(m>.25){const q=clamp(((foot.L.lx-foot.R.lx||0)*st.vx+(foot.L.lz-foot.R.lz||0)*st.vz)/Math.max(sp,.5)*1.5,-1,1)*m;o.gq=mix(o.gq||0,q,1-Math.exp(-dt*16));const g_=o.gq*(trav?.45:1);tg[17]+=g_*.26;tg[16]+=Math.abs(g_)*.05;tg[HX+2]-=Math.max(0,g_)*.14-Math.max(0,-g_)*.05;tg[HX+1]+=Math.abs(g_)*.035;tg[3]-=g_*.16;tg[6]+=g_*.15}}
  if(st.mode==='play'&&!st.wk&&(idle||o.fol>.12)&&!(st.y>.015)){ // 身体跟着加速度倾斜
   const w=o.fol>=0?clamp((o.fol-.12)/.14,0,1):1,X0=o.lx*w*(trav?.6:1),Z0=o.lz*w*(trav?.6:1),X=RS?X0*cw-Z0*sw_:X0,Z=RS?X0*sw_+Z0*cw:Z0,sn=Math.sin(tg[3]),cs=Math.cos(tg[3]),f=-X*sn-Z*cs,q=X*cs-Z*sn;tg[4]+=f*.5;tg[7]+=f*.85;tg[5]+=q*.5;tg[8]+=q*.8;tg[0]+=X*.3;tg[2]+=Z*.3;for(const i of[HX,15]){const k=clamp(.3+(tg[i+1]-.95)*1.05,.3,.95);tg[i]+=X*k;tg[i+2]+=Z*k}}
  if(wk)rate=10;
  // 分腿垫步
  o.since=(o.since||0)+dt;let spl=0;if(o.hop>0){o.hop-=dt;const u=1-o.hop/HOP;spl=u;if(u<.3)tg[1]+=.06;else if(u<.7)tg[1]+=.12}
  if(o.cush>0){o.cush-=dt;const u=1-o.cush/.3;tg[1]-=.2*Math.sin(Math.PI*Math.min(1,u*1.15));tg[7]+=.1}
  const sw=o.fol>=0||st.commit||st.mode==='pick'||st.mode==='serve'&&st.ttc!=null;if(sw){const id=o.fol>=0?2:st.mode==='pick'?3:1;if(o.sid!==id){o.sid=id;const b=lnK?keys(lnK,lnT+dt):tg;for(let i=0;i<N;i++){const p=tg[i]-(b[i]-(lnK?keys0[i]:tg[i]));off[i]=cur[i]-p;vof[i]=clamp(vl[i]-(tg[i]-p)/Math.max(dt,.004),-14,14)}}const w=o.fol>=0?26:st.mode==='pick'?11:Math.max(26,6.5/Math.max(st.ttc==null?.2:st.ttc,.02));o.wd=o.sid===2?26:Math.min(90,w);for(let i=0;i<N;i++){const e=Math.exp(-o.wd*dt),q=(vof[i]+o.wd*off[i])*dt;off[i]=(off[i]+q)*e;vof[i]=(vof[i]-o.wd*q)*e;const c=tg[i]+off[i];vl[i]=clamp((c-cur[i])/Math.max(dt,.004),-60,60);cur[i]=c}}else{o.sid=0;spring(dt,tg,rate*1.35,rate*1.75,rate*1.5)}
  {const l=Math.hypot(cur[12],cur[13],cur[14]);if(l<.35){cur[12]+=.12;cur[13]+=.05}else if(l<.8||l>1.25){cur[12]/=l;cur[13]/=l;cur[14]/=l}}
  if(o.snapNow){refine(o.snapNow,o.snapC);for(let i=0;i<15;i++){const lim=i<3?.06:i<9?.15:i<12?.6:2;cur[i]+=clamp(o.snapNow[i]-cur[i],-lim,lim)}o.snapNow=null}
  // 脚步：脚踩住地面不滑动，重心离开后才迈步
  const mmA=mmRun(dt,st,cw,sw_,ts),hopY=mmA?0:spl>.3&&spl<.75?Math.sin((spl-.3)/.45*Math.PI)*.065:0,air=st.y>.015,F=[['R',21],['L',24]];
  const want=(i)=>{const[a,b]=rot(spl>.3?PZ.split[i]:cur[i],cur[i+1]);return[st.x+a,st.z+b]};
  if(o.init&&!air&&Math.hypot(foot.R.x-st.x,foot.R.z-st.z)>1.6)o.init=false;
  if(!o.init){o.init=true;for(const[s,i]of F){[foot[s].x,foot[s].z]=want(i);foot[s].yaw=cur[i+2]+o.wy}}
  // 两只脚至少隔开 .24（鞋长约 .27）：跨步途中和落地都不能踩到另一只脚，起点不动
  // 右脚要在左脚右边（照骨盆朝向）至少 .12，免得两条小腿交叉成 X 互相穿过
  const lat=(s,x,z,g,w)=>{const c=Math.cos(cur[3]+o.wy),n=-Math.sin(cur[3]+o.wy),sg=s==='R'?1:-1,l=((x-g.x)*c+(z-g.z)*n)*sg;if(l>=.12)return[x,z];const nl=l+(.12-l)*w,t=(z-g.z)*c-(x-g.x)*n,nd=Math.sqrt(Math.max(0,.0812-nl*nl)),t2=Math.abs(t)<nd?t+((t<0?-nd:nd)-t)*w:t;return[g.x+sg*nl*c-t2*n,g.z+sg*nl*n+t2*c]};
  const sep=(s,x,z,f)=>{const g=foot[s==='R'?'L':'R'],w=Math.min(1,f.u*2.5);let dx=x-g.x,dz=z-g.z,dd=Math.hypot(dx,dz);const Rr=.285;if(w<=0)return[x,z];if(dd>=Rr)return lat(s,x,z,g,w);
   if(dd<.03){dx=f.sx-g.x;dz=f.sz-g.z;dd=Math.hypot(dx,dz);if(dd<.03){const c=Math.cos(cur[3]+o.wy),n=-Math.sin(cur[3]+o.wy);dx=s==='R'?c:-c;dz=s==='R'?n:-n;dd=1}}
   const k=(Rr-Math.hypot(x-g.x,z-g.z))*w/dd;x+=dx*k;z+=dz*k;return lat(s,x,z,g,w)};
  // 节拍式步法：并步 = 前脚大步跨出 → 后脚跟上并拢（微腾空）→ 再跨；交叉步/小跑 = 左右脚轮流越过
  const dir=sp>.15?[st.vx/sp,st.vz/sp]:[0,0],ph=Math.atan2(-st.vx,-st.vz),dist=st.dist||0,zone=st.zone,
   front=zone==='front'&&st.ttc!=null,side=zone==='side'&&st.ttc!=null,lunge=(front||side)&&st.C&&st.C.y<(st.db?1.3:side?1.5:1.85)*hs,plant=(zone==='fore'||zone==='head')&&st.ttc!=null&&st.ttc<.3||o.fol>=0&&o.fol<.2,moving=sp>(o.mv?.45:.75)&&!plant;
  const hy=tg[3]+o.wy,rh=Math.cos(hy)*dir[0]-Math.sin(hy)*dir[1],rear=zone==='fore'||zone==='head'||zone==='bhr';
  if(moving&&!o.mv){o.mv=1;o.nx=null}if(!moving)o.mv=0;
  // 每一球按来球位置排好脚步顺序（照教练示范）：L 左脚 R 右脚；lead 跨 close 并 run 交叉
  if(st.bid!==o.bid){o.bid=st.bid;o.sq=null;o.scd=0}
  if(!o.scd&&moving&&st.ttc!=null&&o.fol<0&&zone){o.scd=1;const bh=st.C&&st.C.x<-.1,d=dist;let q=[];
   if(front||side)q=bh?(d<1.5?[]:d<2.4?[['L','lead']]:[['R','run'],['L','run']]):d<1.1?[]:d<2.2?[['L','close']]:[['R','lead'],['L','close']];
   else if(zone==='fore')q=d<.9?[['R','lead']]:d<3.2?[['R','lead'],['L','close'],['R','lead']]:[['R','run'],['L','close'],['R','lead'],['L','close']];
   else if(zone==='head')q=d<.8?[['R','run']]:d<3.2?[['R','run'],['L','run'],['R','run']]:[['R','run'],['L','run'],['R','run'],['L','run']];
   else if(zone==='bhr')q=d<1.4?[['L','lead'],['R','run']]:[['L','lead'],['R','run'],['L','run']];
   o.sq=q;o.sd=q.length?clamp((Math.min(st.ttc,d/Math.max(sp,2.6)+.35)-(lunge?.3:.26))/q.length,.13,rear?.36:.25):0}
  const crossNow=rear?dist>2.3:Math.abs(rh)<.55||(front?dist>1.1:dist>1.9&&sp>2.4);if(!o.swing)o.run=crossNow;
  const run=o.run,ld=rh>=0?'R':'L',tr=ld==='R'?'L':'R';
  if(!lunge||o.fol>=0)o.lg=0;o.gait=o.hop>0?'split':lunge&&o.lg?'lunge':!moving?'stand':run?'cross':'chasse';
  const dur=run?clamp(.66/Math.max(sp,1),.17,.29):clamp(.52/Math.max(sp,1),.14,.25);
  const land=(s,i,rr)=>{const f=foot[s];let[x,z]=want(i);if(f.lunge){if(side||o.sideL){const b=st.C?st.C.x<0:o.sideL<0;return[st.x+st.vx*rr*.6+(b?-.72:.86),st.z+st.vz*rr*.6+(b?-.3:-.14)]}const q=PZ.lhit;const b=clamp(st.C?st.C.x-.3:0,-.5,.4);return[st.x+st.vx*rr*.6+q[21]+b,st.z+st.vz*rr*.6+clamp((st.C?st.C.z:-.7)+.16,-.66,q[22]+.06)]}
   if(!moving||!f.k)return[x+st.vx*rr,z+st.vz*rr];
   const c=Math.cos(cur[3]+o.wy),n=-Math.sin(cur[3]+o.wy),sd=s==='R'?.1:-.1;let px=c*sd,pz=n*sd;const al=px*dir[0]+pz*dir[1];px-=al*dir[0];pz-=al*dir[1];
   const k=f.k==='lead'?clamp(.26+sp*.11,.36,.58):f.k==='close'?.0:clamp(.16+sp*.075,.25,.45);return[st.x+cur[0]*.4+st.vx*rr+dir[0]*k+px,st.z+cur[2]*.4+st.vz*rr+dir[1]*k+pz]};
  const wg=wk&&!mmA&&!air&&hopY<=0&&o.fol<0;if(wg){if(!o.wg)walkStart(st,dir);walkFeet(dt,st,sp,dir)}else if(o.wg)for(const q of'RL'){const f=foot[q];if(f.ws){f.ws=0;f.k=null;f.sx=f.x;f.sz=f.z;f.u=Math.min(f.u,.6);f.d=.3;f.h=.04}}o.wg=wg;o.wgt=wg?.45:Math.max(0,(o.wgt||0)-dt);o.ww=(o.ww||0)+((wg?1:0)-(o.ww||0))*(1-Math.exp(-dt*(wg?7:9)));
  if(!wg&&!mmA)for(const[s,i]of F){const f=foot[s];f.air=air;if(air&&(o.ty==='J'||o.fol>=0&&o.shot.ty==='J')){const q=mixK(JL,o.fol>=0?o.fol:st.jp!=null?Math.min(-.1,st.jp-.36):-(st.ttc==null?.1:st.ttc*ts)),k=s==='R'?0:4,kk=1-Math.exp(-dt*26),yw=o.fol>=0?0:cur[3]*.6,c=Math.cos(yw),n=-Math.sin(yw);f.x+=(st.x+cur[0]+q[k]*c-q[k+1]*n-f.x)*kk;f.z+=(st.z+cur[2]+q[k]*n+q[k+1]*c-f.z)*kk;f.y+=(q[k+2]-f.y)*kk;f.pit=(f.pit||0)+(q[k+3]-(f.pit||0))*kk;f.yaw+=((s==='R'?-.35:-.05)-f.yaw)*kk*.5;f.u=1;f.fall=s==='R'?2:1;continue}
   if(air){const kick=o.fol>=0?clamp(o.fol/.12,0,1):0,bx=st.x+cur[i],bz=st.z+(s==='R'?mix(.5,-.34,kick):mix(.1,.4,kick)),kk=1-Math.exp(-dt*16);f.x+=(bx-f.x)*kk;f.z+=(bz-f.z)*kk;f.y+=(((s==='R'?mix(.12,.2,kick):mix(.1,.03,kick)))-f.y)*kk;f.pit=mix(1.0,.4,kick);f.u=1;f.fall=s==='R'?2:1;continue}
   if(f.fall===2){f.fall=0;f.sx=f.x;f.sz=f.z;f.u=.45;f.d=.2;f.h=.12;f.lunge=0;f.pit=.4}
   else if(f.fall){f.fall=0;f.y=0;f.pit=.35;o.cush=.3;o.step&&o.step(1)}
   if(hopY>0){const[x,z]=want(i),q=1-Math.exp(-dt*22),dr=sp>.2?.2:0;f.x+=(x+dir[0]*dr-f.x)*q;f.z+=(z+dir[1]*dr-f.z)*q;f.y=hopY;f.pit=.35;f.yaw+=(cur[i+2]-f.yaw)*q;f.u=1;f.hopd=1;continue}if(f.hopd){f.hopd=0;f.y=0;o.step&&o.step(.5)}
   if(f.u<1){f.u=Math.min(1,f.u+dt/f.d);const rem=(1-f.u)*f.d,[tx,tz]=land(s,i,rem),e=f.u*f.u*(3-2*f.u),[nx,nz]=sep(s,mix(f.sx,tx,e),mix(f.sz,tz,e),f),mv=Math.hypot(nx-f.x,nz-f.z),cap=.17*dt*60;
     f.x+=(nx-f.x)*Math.min(1,cap/(mv||1));f.z+=(nz-f.z)*Math.min(1,cap/(mv||1));
     f.y=Math.sin(f.u*Math.PI)*f.h;const bend=clamp(sp/3,0,1);f.pit=f.lunge?(f.u<.4?.4*Math.sin(f.u/.4*Math.PI):-.55*Math.sin(Math.min(1,(f.u-.4)/.45)*Math.PI/2)):f.u<.45?.8*bend*Math.sin(f.u/.45*Math.PI):(dir[1]<-.3||RS?-.38:-.08)*bend*Math.sin((f.u-.45)/.55*Math.PI);if(f.u>=1){f.y=0;if(!f.lunge)f.pit=0;else o.cush=.24;o.step&&o.step(f.lunge?1:m);f.lunge=0}}
   else{f.y=0;if(f.pit)f.pit*=Math.exp(-dt*(f.k==='walk'?15:22))}
   let yt=cur[i+2]+o.wy;while(yt-f.yaw>Math.PI)f.yaw+=2*Math.PI;while(f.yaw-yt>Math.PI)f.yaw-=2*Math.PI;if(!wk&&m>.35&&o.fol<0&&!st.commit)yt=rear||RS?yt:mix(yt,Math.abs(ph)>1.75?(s==='R'?-.35:.25):clamp(ph*.8,-1.1,1.1),m*.85);if(f.u<1||hopY>0)f.yaw+=(yt-f.yaw)*(1-Math.exp(-dt*14));else if(Math.abs(yt-f.yaw)>.5&&sp<.6)f.turn=1}
  if(!mmA&&!wg&&!air&&lunge&&!o.lg&&o.fol<0&&st.ttc<.33&&hopY<=0){const f=foot.R;if(f.u>=1||f.u<.6){o.lg=1;o.sideL=side?(st.C.x<0?-1:1):0;f.sx=f.x;f.sz=f.z;f.u=0;f.d=clamp(st.ttc-.04,.13,.28);f.h=.11;f.lunge=1}}
  const go=(s,k,d,ht)=>{const f=foot[s];f.sx=f.x;f.sz=f.z;f.u=0;f.turn=0;f.k=k;f.d=d;f.h=ht};
  for(const s of'RL'){const f=foot[s];if(f.rf){f.rf=0;if(!mmA&&f.u>=1&&!air&&!wg&&hopY<=0&&o.fol<0&&!o.lg&&!f.lunge)go(s,f.k==='run'?'run':null,.15,.07)}}
  o.swing=foot.R.u<1||foot.L.u<1;
  if(!mmA&&!wg&&!air&&hopY<=0&&!(o.lg&&o.fol<0)){
   const along=s=>(foot[s].x-st.x)*dir[0]+(foot[s].z-st.z)*dir[1];
   if(moving){const a1=foot.R.u,b1=foot.L.u,act=a1<1&&(b1>=1||a1<=b1)?'R':b1<1?'L':null,rdy=!act||foot[act].u>(run?.86:foot[act].k==='close'?.8:.94);
    const done=rear&&o.sq&&!o.sq.length&&st.ttc!=null&&o.fol<0;if(rdy&&!done){let s,k,sc=0;if(o.sq&&o.sq.length&&st.ttc!=null&&o.fol<0){[s,k]=o.sq[0];sc=1}else if(run){s=act?(act==='R'?'L':'R'):along('R')<along('L')?'R':'L';k='run'}else{const last=act?foot[act].k:null;if(last==='lead'||!last&&along(ld)-along(tr)>.5){s=tr;k='close'}else{s=ld;k='lead'}}
     if(foot[s].u>=1&&!(lunge&&s==='R'&&o.fol<0&&st.ttc<.42)){if(sc)o.sq.shift();go(s,k,sc?o.sd:dur,k==='run'?.09+.035*sp:k==='lead'?.06+.01*sp:.05+.015*sp)}}
    // 支撑脚拖得太远就立刻跟上
    for(const s of'RL')if(foot[s].u>=1&&along(s)<-.72)go(s,run?'run':s===ld?'lead':'close',.15,.08)}
   else{const er=F.map(([s,i])=>{const f=foot[s];if(f.u<1)return-1;const[wx,wz]=want(i);return Math.hypot(wx-f.x,wz-f.z)+(f.turn?.25:0)}),q=er[0]>er[1]?0:1;if(er[q]>(plant?.09:.13)&&(foot[F[1-q][0]].u>=1||plant&&foot[F[1-q][0]].u>.35))go(F[q][0],null,plant?.13:er[q]>.35?.2:.22,plant?.05:.045)
    // 等球时脚下不停：前脚掌小碎步
    else if(st.C&&!rear&&!st.commit&&st.ttc>.4&&st.mode==='play'&&!o.swing&&o.fol<0){o.pat=(o.pat||0)+dt;if(o.pat>.12){o.pat=0;o.pf=o.pf==='R'?'L':'R';go(o.pf,null,.16,.035)}}}}
  for(const s of'RL'){const f=foot[s];f.lx=f.x-st.x;f.lz=f.z-st.z;if(hopY>0)f.y=Math.max(f.y,hopY)}
  // 迈步时重心随之起伏
  {const a=foot.R.u<1?Math.sin(foot.R.u*Math.PI):0,b=foot.L.u<1?Math.sin(foot.L.u*Math.PI):0;o.bob=mix(o.bob||0,wk||mmA?0:(run?(a+b)*.05-.03:(foot.R.k==='close'&&foot.R.u<1||foot.L.k==='close'&&foot.L.u<1?(a+b)*.085:-(a+b)*.05)-.02)*m,1-Math.exp(-dt*25))}
  if(hopY>0)cur[1]=Math.min(cur[1],.0);
  const ci=cur.slice();if(st.bE>.05){const E=st.bE,b=st.bq,i_=o.fol<0&&!st.commit&&st.mode!=='serve'&&st.mode!=='pick'?1:.25;ci[7]+=(-b*.045+.10*E)*E*i_;ci[4]+=.03*E*i_;ci[1]-=.012*E*i_;ci[10]+=(b*.016-.05*E)*E*i_;ci[16]+=(b*.02-.07*E)*E*i_}ci[1]+=hopY+o.bob;if(o.ww>.01)walkBody(ci,sp,st);if(mmA)mmBody(ci,dt,st);{const ok=o.fpv&&!o.dv&&(st.mode==='play'||(st.mode==='relax'||st.mode==='lose')&&!st.wk),ls=st.mode==='lose'?1:0,near=o.fol<0&&(st.commit||st.C&&st.ttc!=null&&st.ttc<(st.hd?.42:.34)),t=!ok||st.jp!=null?0:o.fol>=0?clamp((o.fol-.1)/.2,0,1):near?0:1;o.fw=(o.fw||0)+(t-(o.fw||0))*(1-Math.exp(-dt*(t>(o.fw||0)?11:15)));if(!o.fpv)o.fw=0;const w=o.fw*o.fw*(3-2*o.fw);if(w>.002){const F=o.fpP||[.33,1.12,-.5,-.1,.5,-.86],mv=Math.min(1,sp/3.5),b=Math.sin(o.t*(mv>.3?9.5:2.6))*(.006+.016*mv),c=Math.cos(o.t*4.7)*.012*mv;for(let i=0;i<3;i++)ci[HX+i]=mix(ci[HX+i],F[i]+(i===1?b-.16*ls:i===0?c:0)+(i===0?ci[0]+clamp(-st.vx*.012,-.05,.05):i===2?ci[2]*.6:0),w);for(let i=0;i<3;i++)ci[RX+i]=mix(ci[RX+i],F[3+i]+(i===1?b*1.6:0),w);{const L=st.mode!=='play'?[-.34,.8,.02]:[-.36,.95,-.2];for(let i=0;i<3;i++)ci[15+i]=mix(ci[15+i],L[i],w)}}}if(air&&o.fol<0&&o.ty!=='J')ci[7]-=.16;
  if(Math.abs(o.wy)>.001){for(const i of[0,9,12,15,18]){const[a,b]=rot(ci[i],ci[i+2]);ci[i]=a;ci[i+2]=b}ci[3]+=o.wy;ci[6]+=o.wy}{const[a,b]=rot(-.6,.35);o.poleL=V(a,-.75,b);if(mmA){const[x,z]=rot(M.y[10],M.y[12]),k=M.pw*1.6;o.poleL.multiplyScalar(1-M.pw*.75).add(V(x*k,M.y[11]*k,z*k))}}
  avoid(ci,dt,st);if(!o.dv){const l=Math.hypot(ci[12],ci[13],ci[14])||1,tp=ci[10]*hs+st.y+ci[13]/l*.603;if(tp<.004)ci[10]+=(.004-tp)/hs}o.solve(ci,dt*60);swoosh(dt)};
 o.strike=(C,kind,serve)=>{M.ts=0;M.ev=1;if(o.rs){const c=Math.cos(o.wy),n=Math.sin(o.wy);C=V(C.x*c-C.z*n,C.y,C.x*n+C.z*c)}if(o.dv){o.dv.C=C.clone();o.snapC=C.clone();o.shot={kind,ty:'D'};return}const ty=serve?'sv':o.ty||typD(C,kind);o.ty=null;const ks=serve?null:swing(C,kind,ty);o.snapNow=serve?contact(PZ.sv3,C,SR.clone()):ks[ks.length-1][1];o.snap=o.snapNow;o.snapC=C.clone();o.shot={kind:serve&&kind==='drop'?'drop':kind,ty,tb:!serve&&o.tb&&kind==='drop'&&(ty==='l'||ty==='bl'),C:C.clone()};o.K=serve?serveK(C,kind).map((k,i)=>i===3?[0,o.snapNow]:k):[...ks.slice(0,-1),...back(follow(o.snapNow,o.shot),o.shot)];o.fol=0;o.sid=1};
 return o}
const pre=on=>{if(!AV)return Promise.resolve();atex('av_body.webp');atex('av_bnor.webp',{data:1});atex('av_mask.webp',{data:1});atex('av_suit.webp');atex('av_suitn.webp',{data:1});need('h0');need('h1');for(const u of['u0','u1'])htex(u);const n=AW.length;let k=0;return Promise.all(AW.map(w=>w.then(()=>on&&on(++k/n))))};
return{make,PZ,pre,need}};

/* 模型无损压缩包的解码（浏览器和打包工具共用）。三角形按相邻顺序走一遍，只记“新点 / 旧点 / 边界”；
   坐标只记和预测位置的差；法线由三角形算出来，不用存 */
(function(root){
/* 沿着边一块接一块地走。next(gate) 给出符号；emit(u,w,v,x,新点?) 收到每个三角形 */
function walk(nF,nV,S,emit){let nv=0,done=0;const P=new Map(),nx=new Int32Array(nV).fill(-1),pv=new Int32Array(nV).fill(-1),st=[],K=(a,b)=>a*65536+b;
 const add=(a,b,c)=>{for(const[p,q,o]of[[a,b,c],[b,c,a],[c,a,b]]){const k=K(p,q);if(P.has(k))P.delete(k);else{const t=K(q,p);P.set(t,o);nx[q]=p;pv[p]=q;st.push(t)}}done++};
 while(done<nF){const t=[0,0,0],f=[0,0,0];for(let i=0;i<3;i++){const q=S.seed(nv,i);if(q<0){t[i]=nv++;f[i]=1}else t[i]=q;}emit(t[0],t[1],t[2],-1,f);add(t[0],t[1],t[2]);
  while(st.length){const k=st.pop();if(!P.has(k))continue;const x=P.get(k),u=Math.floor(k/65536),w=k%65536,n1=nx[w]>=0&&P.has(K(w,nx[w]))?nx[w]:-1,n2=pv[u]>=0&&P.has(K(pv[u],u))?pv[u]:-1,v=S.sym(u,w,n1,n2,nv);if(v===-1){P.delete(k);continue}let fr=0,c=v;if(v===-2){c=nv++;fr=1}emit(u,w,c,x,fr);add(u,w,c)}}
 return nv}
const zz=n=>n>>>1^-(n&1);
/* 法线：和制作模型时同一个算法（按三角形面积加权） */
function normals(P,I,n){const N=new Float64Array(n*3),o=new Int8Array(n*3);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;for(const q of[a,b,c]){N[q]+=x;N[q+1]+=y;N[q+2]+=z}}
 for(let i=0;i<n*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;for(let a=0;a<3;a++)o[i+a]=Math.round(N[i+a]/l*127)}return o}
function unpack(buf){const dv=new DataView(buf),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let at=4+hl;const ST=H.s.map(n=>{const a=new Uint8Array(buf,at,n);at+=n;return a}),pos=new Int32Array(H.s.length),rd=i=>ST[i][pos[i]++],var_=i=>{let r=0,s=0,b;do{b=rd(i);r+=(b&127)*2**s;s+=7}while(b&128);return r};
 let size=0;const al=n=>{size=size+3&~3;const o=size;size+=n;return o};for(const c of H.c)for(const k in c.p){const d=c.p[k],n=d.n;d.pos=al(n*6);d.nor=al(n*3);d.col=al(n*3);d.si=al(n*4);d.sw=al(n*4);d.idx=al(d.f*6);if(d.m)d.m=Array.from({length:d.m},()=>al(n*3));if(d.t)d.t=al(n*2);if(d.d)d.d=al(n*3);if(d.a)d.a=al(n);if(d.h){const q=d.h;d.h=[q,al(q*2)];for(let i=d.hk||2;i--;)d.h.push(al(q*6))}}
 const raw=new ArrayBuffer(size+3&~3);
 for(const c of H.c)for(const k in c.p){const d=c.p[k],n=d.n,P=new Int16Array(raw,d.pos,n*3),I=new Uint16Array(raw,d.idx,d.f*3),B=[[new Uint8Array(raw,d.col,n*3),3,4],[new Uint8Array(raw,d.si,n*4),4,7],[new Uint8Array(raw,d.sw,n*4),4,11]];if(d.m)d.m.forEach(o=>B.push([new Uint8Array(raw,o,n*3),3,15]));if(d.d)B.push([new Uint8Array(raw,d.d,n*3),3,18]);if(d.a)B.push([new Uint8Array(raw,d.a,n),1,21]);if(d.t)B.push([new Uint8Array(raw,d.t,n*2),2,22]);let t=0;
  const vert=(v,u,w,x)=>{for(let a=0;a<3;a++){const r=zz(rd(1)|rd(2)<<8),p=u<0?(v?P[v*3-3+a]:0):x<0?P[u*3+a]:P[u*3+a]+P[w*3+a]-P[x*3+a];P[v*3+a]=p+r}const q=u<0?v-1:u;for(const[A,m,s]of B)for(let a=0;a<m;a++)A[v*m+a]=rd(s+a)+(q<0?0:A[q*m+a])}; 
  walk(d.f,n,{seed:(nv)=>{const q=var_(3);return q?nv-q:-1},sym:(u,w,a,b,nv)=>{const s=rd(0);return s===0?-1:s===1?-2:s===2?a:s===3?b:nv-1-var_(3)}},(a,b,c2,x,f)=>{if(x<0){const T=[a,b,c2];for(let i=0;i<3;i++)if(f[i])vert(T[i],i?T[i-1]:-1,0,-1)}else if(f)vert(c2,a,b,x);I[t++]=a;I[t++]=b;I[t++]=c2});
  new Int8Array(raw,d.nor,n*3).set(normals(P,I,n));
  if(d.h){const ix=new Uint16Array(raw,d.h[1],d.h[0]);let l=0;for(let i=0;i<ix.length;i++)ix[i]=l+=var_(24);for(const o of d.h.slice(2)){const a=new Int16Array(raw,o,ix.length*3);for(let i=0;i<a.length;i++)a[i]=(i>2?a[i-3]:0)+zz(rd(25)|rd(26)<<8)}}}
 H.raw=raw;delete H.s;return H}
/* 网站偶尔会临时出错（503）或断线：自动再试，最多 6 次 */
async function again(f){for(let i=0;;i++)try{return await f(i)}catch(e){if(i>=5)throw e;await new Promise(r=>setTimeout(r,500*2**i))}}
const get=(url,i)=>fetch(url,i?{cache:'reload'}:{}).then(r=>{if(!r.ok)throw Error(url+' '+r.status);return r});
const bytes=url=>again(i=>get(url,i).then(r=>r.arrayBuffer()));
const load=(url,on)=>again(i=>load1(url,on,i));
async function load1(url,on,i){const r=await get(url,i);const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;on&&on(n)}return unpack(await new Response(new Blob(ch).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
/* 布料皱褶：每条边中间加一个点（顺序固定），位移先存原来的点，再存中点和两端平均的差 */
function split(I,n){const m=new Map(),A=[],J=new Uint32Array(I.length*4);let k=0;const e=(a,b)=>{const q=a<b?a*65536+b:b*65536+a;let r=m.get(q);if(r==null){r=n+A.length/2;m.set(q,r);A.push(a<b?a:b,a<b?b:a)}return r};
 for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],x=e(a,b),y=e(b,c),z=e(c,a);J.set([a,x,z,b,y,x,c,z,y,x,y,z],k);k+=12}return{E:Uint32Array.from(A),J}}
const infl=async b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
function folds(buf,H){const dv=new DataView(buf),hl=dv.getUint32(0,true),F=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let at=4+hl;const lo=new Uint8Array(buf,at,F.n),hi=new Uint8Array(buf,at+F.n,F.n);let p=0;
 for(const c in F.c)for(const k in F.c[c]){const d=H.c[c].p[k],n=d.n,s=split(new Uint16Array(H.raw,d.idx,d.f*3),n),N=n+s.E.length/2,o=F.c[c][k];o.D=o.k.map(()=>{const a=new Int16Array(N*3);for(let i=0;i<N*3;i++){const v=zz(lo[p]|hi[p]<<8);p++;if(i<n*3)a[i]=(i>2?a[i-3]:0)+v;else{const e=(i/3|0)-n,q=i%3;a[i]=v+((a[s.E[e*2]*3+q]+a[s.E[e*2+1]*3+q])>>1)}}return a});o.E=s.E;o.J=s.J}return F}

root.MPACK={walk,unpack,load,normals,bytes,split,folds,infl};
})(typeof window!=='undefined'?window:globalThis);

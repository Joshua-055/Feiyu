/* 羽毛球馆音效。击球、鞋底、脚步、挥拍（sounds.flac）和观众（crowd.mp3）都是真实录音；只有球落地和喘气声暂时是合成的。
   挥拍 BigSoundBank 1798；掌声 0019、3521；欢呼 0237；背景人声 3516；惊呼 Freesound 268932、324890；碰网 788265；鞋底和脚步 0938（都是 CC0） */
(function(root){
const R=Math.random,TAU=6.283185307;
const buf=(sr,t)=>new Float32Array(Math.ceil(sr*t));
function mode(o,sr,f,a,tau,at=0,ph=0){const n0=at*sr|0,w=TAU*f/sr,k=Math.exp(-1/(tau*sr));let e=a;for(let i=n0;i<o.length&&e>1e-5;i++){o[i]+=Math.sin((i-n0)*w+ph)*e;e*=k}}
function burst(o,sr,a,tau,hp,lp,at=0,att=.0003){const n0=at*sr|0,k=Math.exp(-1/(tau*sr)),ah=Math.exp(-TAU*hp/sr),al=1-Math.exp(-TAU*lp/sr);let e=a,x1=0,h=0,l=0,h2=0,x2=0;for(let i=n0;i<o.length&&e>1e-5;i++){const x=R()*2-1;h=ah*(h+x-x1);x1=x;h2=ah*(h2+h-x2);x2=h;l+=al*(h2-l);const t=(i-n0)/sr;o[i]+=l*e*Math.min(1,t/att);e*=k}}
const norm=(o,p)=>{let m=0;for(const v of o)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<o.length;i++)o[i]*=p/m;return o};
const S={
 /* 击球：球头撞上拍线。约 1.1–1.3kHz 是 24–26 磅拍线的“嘣”，越用力高频爆裂声越多 */
 hit(sr,pw){const o=buf(sr,.22),j=()=>.97+R()*.06,f=1120+pw*190;
  mode(o,sr,f*j(),.62,.010+.004*(1-pw),0,.4);mode(o,sr,f*1.59*j(),.34,.0065);mode(o,sr,f*2.14*j(),.26+.2*pw,.005);mode(o,sr,f*2.65*j(),.16+.25*pw,.004);mode(o,sr,f*3.5*j(),.08+.26*pw,.003);
  mode(o,sr,(430+pw*60)*j(),.36,.007);mode(o,sr,205*j(),.2-.09*pw,.009);          // 球头闷响、拍框
  burst(o,sr,.5+2.4*pw,.0016+.0024*pw,900+900*pw,4500+3000*pw);if(pw>.45)burst(o,sr,.9*pw,.011*pw,1100,5200,.0012); // 爆裂
  const d=1+3.2*pw;for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*d)/Math.tanh(d);return norm(o,.95)},
 /* 挥拍破空声 */
 swish(sr,pw){const T=.2,o=buf(sr,T);let a=0,b=0;for(let i=0;i<o.length;i++){const u=i/o.length,c=Math.sin(Math.PI*Math.pow(u,1.5)),f=350+(900+1500*pw)*c*c,q=.35,w=2*Math.sin(Math.PI*f/sr);b+=w*a;const h=(R()*2-1)-b-q*a;a+=w*h;o[i]=a*c*c*c}return norm(o,.9)},
 /* 鞋底急停的吱声：橡胶粘滑振动 */
 squeak(sr){const T=.05+R()*.11,o=buf(sr,T+.02),f0=1500+R()*1300,g=(R()-.35)*.35;let p=0,jit=0;for(let i=0;i<o.length;i++){const u=i/(T*sr);if(u>1)break;jit+=(R()-.5)*.02;jit*=.995;p+=TAU*f0*(1+g*u+jit+.02*Math.sin(u*40))/sr;const e=Math.min(1,u*9)*Math.pow(1-u,.7)*(.75+.25*Math.sin(u*70+R()*.4));o[i]=(Math.sin(p)+.55*Math.sin(2*p+.5)+.35*Math.sin(3*p)+.18*Math.sin(4*p)+(R()-.5)*.35)*e}return norm(o,.8)},
 step(sr){const o=buf(sr,.14);mode(o,sr,78+R()*30,.8,.022);mode(o,sr,165+R()*40,.35,.012);burst(o,sr,1.5,.007,220,1800,0,.001);burst(o,sr,.5,.018,600,3200,.012,.004);return norm(o,.85)},
 /* 羽毛球落地：软木轻响加羽毛擦地 */
 floor(sr){const o=buf(sr,.3);for(const[t,a]of[[0,1],[.075+R()*.02,.35],[.125+R()*.02,.15]]){mode(o,sr,880+R()*140,.5*a,.005,t);mode(o,sr,1750+R()*200,.22*a,.003,t);mode(o,sr,240,.4*a,.008,t);burst(o,sr,.4*a,.004,500,5000,t);burst(o,sr,.1*a,.03,2500,9000,t+.004,.004)}return norm(o,.8)},
 /* 蓄满提示：很轻的木质一响 */
 full(sr){const o=buf(sr,.12);mode(o,sr,1320,.6,.016);mode(o,sr,1980,.35,.012,.0,.3);mode(o,sr,2640,.12,.006);for(let i=0;i<60;i++)o[i]*=i/60;return norm(o,.7)},
 net(sr){const o=buf(sr,.4);mode(o,sr,120,.5,.03);burst(o,sr,.9,.03,300,2200,0,.004);burst(o,sr,.5,.09,700,4000,.02,.02);return norm(o,.8)},
 /* 体育馆混响 */
 hall(sr){const T=1.5,n=sr*T|0,c=[new Float32Array(n),new Float32Array(n)];c.forEach((o,k)=>{let l=0;for(let i=0;i<n;i++){const t=i/sr,al=.75*Math.exp(-t*2.6)+.08;l+=al*((R()*2-1)-l);o[i]=l*Math.exp(-t*4.6)*(t<.012?0:1)*.5}for(const[t,a]of[[.013,.6],[.021,.5],[.034,.42],[.047,.3],[.063,.26]])o[(t+k*.0017)*sr|0]+=a});return c}};
/* 喘气：气流噪声过口腔共鸣。in 吸气偏亮偏急，ex 呼气像“哈” */
S.breath=(sr,ex)=>{const T=ex?.62+R()*.14:.42+R()*.1,n=sr*T|0,o=new Float32Array(n),F=ex?[[640,.9,120],[1180,1,190],[2500,.34,380],[3600,.12,600]]:[[980,.45,220],[1750,.8,320],[2900,.75,520],[4600,.4,900]],j=.93+R()*.14,st_=F.map(()=>[0,0]);let tr=0;
 const c=F.map(([f,g,b])=>{const r=Math.exp(-Math.PI*b/sr);return[2*r*Math.cos(TAU*f*j/sr),-r*r,g*(1-r)]});for(let i=0;i<n;i++){const u=i/n,x=R()*2-1;tr+=(R()-.5-tr*.02)*.012;let y=0;for(let q=0;q<4;q++){const s=st_[q],[a1,a2,g]=c[q],v=x*g+a1*s[0]+a2*s[1];s[1]=s[0];s[0]=v;y+=v}const e=ex?Math.min(1,u/.09)*Math.pow(1-u,1.5)*(1+.5*Math.exp(-u*9)):Math.pow(Math.sin(Math.PI*Math.pow(u,.72)),1.25);o[i]=y*e*(1+tr)}let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)o[i]*=.8/m;return o};
root.SND=S;
/* 播放器 */
const REAL={"h0":[[0.0,0.621],[0.651,0.621],[1.302,0.621],[1.953,0.621],[2.604,0.621],[3.255,0.621]],"h1":[[3.906,0.621],[4.557,0.621],[5.208,0.621],[5.859,0.621],[6.51,0.621],[7.161,0.621]],"h2":[[7.812,0.621],[8.463,0.621],[9.114,0.621],[9.765,0.621],[10.416,0.621]],"h3":[[11.067,0.621],[11.718,0.621],[12.369,0.621],[13.02,0.621],[13.671,0.621]],"sq":[[14.322,0.21363],[14.56563,0.16872],[14.76434,0.11384],[14.90819,0.11884],[15.05703,0.14628],[15.23331,0.11134],[15.37466,0.18369],[15.58834,0.12881],[15.74716,0.15875],[15.93591,0.14628],[16.11219,0.16125],[16.30344,0.16872]],"sw": [[18.08316, 0.265]], "sl": [[18.08316, 0.265]], "nt": [[18.39816, 0.152], [18.60016, 0.158], [18.80816, 0.278]],"st":[[16.50216,0.16137],[16.69353,0.16137],[16.88491,0.16137],[17.07628,0.16137],[17.26766,0.16137],[17.45903,0.16137],[17.65041,0.16137],[17.84178,0.16137]]};
const CRW={"cl":[[0.0,3.16],[3.22,3.16],[6.44,3.16]],"ov":[[9.66,8.06]],"cs":[[17.78,2.16],[20.0,2.16],[22.22,2.16]],"ch":[[24.44,2.66]],"oh":[[27.16,3.26],[30.48,3.16]],"oo":[[36.62,3.26]]},MU=[40.09, 17.0];
root.makeAudio=()=>{let real=null,crd=null;const cf=MPACK.bytes('crowd.mp3?v=56').catch(()=>null);const file=MPACK.bytes('sounds.flac?v=56').catch(()=>null);let ac,out,wet,amb,sb,sw_,cb,cw,vo={m:1,c:.6,s:1},B={},on=true,ready=false,ag;const last={};
 const A={get ok(){return ready},get real(){return !!real},peek(){return[ac,out]},
  start(){if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
   try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}ac.resume&&ac.resume().catch(()=>{});
   const sr=ac.sampleRate,cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=3;cp.attack.value=.002;cp.release.value=.12;out=ac.createGain();out.gain.value=on?.9*vo.m:0;out.connect(cp).connect(ac.destination);
   const cv=ac.createConvolver(),h=S.hall(sr),ir=ac.createBuffer(2,h[0].length,sr);ir.copyToChannel(h[0],0);ir.copyToChannel(h[1],1);cv.buffer=ir;wet=ac.createGain();wet.gain.value=.55;wet.connect(cv).connect(out);const bs=(g,d)=>{const n=ac.createGain();n.gain.value=g;n.connect(d);return n};sb=bs(vo.s,out);sw_=bs(vo.s,wet);cb=bs(vo.c,out);cw=bs(vo.c,wet);
   const add=(k,f,s=sr)=>{const b=ac.createBuffer(1,f.length,s);b.copyToChannel(f,0);(B[k]=B[k]||[]).push(b)};
   file.then(d=>d&&new Promise((y,n)=>ac.decodeAudioData(d.slice(0),y,n))).then(b=>{if(b){real=b;ready=true}}).catch(()=>{});
   const jobs=[];for(const[k,p]of[['h0',.06],['h1',.35],['h2',.68],['h3',1]])for(let i=0;i<4;i++)jobs.push(()=>add(k,S.hit(sr,p)));
   for(let i=0;i<3;i++)jobs.push(()=>{add('sw',S.swish(sr,.9));add('sl',S.swish(sr,.25));add('fl',S.floor(sr))});for(let i=0;i<7;i++)jobs.push(()=>{add('sq',S.squeak(sr));add('st',S.step(sr))});
   for(let i=0;i<4;i++)jobs.push(()=>{add('bi',S.breath(sr,0));add('bx',S.breath(sr,1))});jobs.push(()=>add('nt',S.net(sr)),()=>add('cg',S.full(sr)),()=>{ready=true});
   /* 观众：背景人声一直循环，左右两份错开 */
   cf.then(d=>d&&new Promise((y,n)=>ac.decodeAudioData(d.slice(0),y,n))).then(b=>{if(!b)return;crd=b;ag=ac.createGain();ag.gain.value=0;ag.gain.linearRampToValueAtTime(.07,ac.currentTime+2);ag.connect(cb);const w=ac.createGain();w.gain.value=.5;ag.connect(w).connect(cw);for(const[r,pn,o]of[[1,-.55,0],[.96,.55,MU[1]*.47]]){const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=MU[0];s.loopEnd=MU[0]+MU[1];s.playbackRate.value=r;const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=pn;s.connect(p).connect(ag);s.start(0,MU[0]+o)}}).catch(()=>{});
   const run=()=>{const t=performance.now();while(jobs.length&&performance.now()-t<9)jobs.shift()();if(jobs.length)setTimeout(run,8)};run()},
  mute(m){on=!m;if(out)out.gain.setTargetAtTime(on?.9*vo.m:0,ac.currentTime,.03)},
  /* m 总音量，c 观众，s 击球和脚步，都是 0–1 */
  vol(v){Object.assign(vo,v);if(!out)return;const t=ac.currentTime;out.gain.setTargetAtTime(on?.9*vo.m:0,t,.03);for(const[n,g]of[[sb,vo.s],[sw_,vo.s],[cb,vo.c],[cw,vo.c]])n.gain.setTargetAtTime(g,t,.03)},
  hush(h){if(ag)ag.gain.setTargetAtTime(h>1?.011:h?.031:.07,ac.currentTime,.5)},
  pause(p){if(ac)p?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})},
  /* far 0–1：越远越闷、混响越多 */
  play(k,g=1,{x=0,far=0,rate=1,rv=.5,at=0,lp=0}={}){const cr=CRW[k],rl=cr||real&&REAL[k];if(!ready||!on||cr&&!crd||!(rl||B[k]))return;const s=ac.createBufferSource(),v=ac.createGain(),f=ac.createBiquadFilter(),w=ac.createGain(),l=rl||B[k];let n=R()*l.length|0;if(l.length>1&&n===last[k])n=(n+1)%l.length;last[k]=n;s.buffer=cr?crd:rl?real:l[n];s.playbackRate.value=rate*(.97+R()*.06);f.type='lowpass';f.frequency.value=lp?lp*(1-.35*far):18000-12500*far;v.gain.value=g*(1-.5*far);w.gain.value=(rl?rv*.22:rv)*(1+far); // 录音本身已带球馆回音
   let e=v;if(ac.createStereoPanner){e=ac.createStereoPanner();e.pan.value=Math.max(-.8,Math.min(.8,x/4.5));v.connect(e)}s.connect(f).connect(v);e.connect(cr?cb:sb);v.connect(w).connect(cr?cw:sw_);rl?s.start(ac.currentTime+at,l[n][0],l[n][1]):s.start(ac.currentTime+at)}};
 return A}
})(typeof window!=='undefined'?window:globalThis);

/* 羽毛球馆音效。击球、鞋底、脚步用真实录音（sounds.wav），其余为合成；录音载入失败时自动改用合成音 */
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
 /* 掌声：几十个人各自的拍手叠加 */
 clap(sr,T,n,lift){const o=buf(sr,T);const one=[];for(let k=0;k<10;k++){const c=buf(sr,.05);const f=900+R()*1500;mode(c,sr,f,.5,.0035,0,R()*6);mode(c,sr,f*1.7,.25,.0025,0,R()*6);burst(c,sr,1.2,.0045+R()*.003,400,2200+R()*2200,0,.0006);one.push(c)}
  for(let p=0;p<n;p++){const c=one[R()*10|0],per=.17+R()*.1,g=(.25+R()*.75)*(R()<.3?1:.5),end=T*(.45+R()*.5);for(let t=R()*(lift||.25);t<end;t+=per*(.9+R()*.2)){const i0=t*sr|0,fade=Math.min(1,(end-t)/.5);for(let i=0;i<c.length&&i0+i<o.length;i++)o[i0+i]+=c[i]*g*fade}}return norm(o,.9)},
 /* 人声：声带脉冲过共振峰。kind: murmur 交谈 / cheer 喝彩 / ohh 惋惜 */
 voices(sr,T,n,kind){const o=buf(sr,T),VW=[[730,1090,2440],[570,840,2410],[440,1020,2240],[300,870,2240],[530,1840,2480],[270,2290,3010]];
  for(let p=0;p<n;p++){const fem=R()<.45,base=(fem?195:112)*(.85+R()*.35),g=.3+R()*.7,fs=fem?1.15:1;let ph=R(),t=kind==='murmur'?-R()*2:R()*.22;
   const run=(t0,d,v,f0,f1,a)=>{const y=[0,0,0],z=[0,0,0],c=v.map((f,i)=>{const bw=[90,110,170][i]*1.3,r=Math.exp(-Math.PI*bw/sr);return[2*r*Math.cos(TAU*f*fs/sr),-r*r,[1,.8,.5][i]*(1-r)*3*Math.sin(TAU*f*fs/sr)]});let lp=0;const n0=Math.max(0,t0*sr|0),n1=Math.min(o.length,(t0+d)*sr|0);for(let i=n0;i<n1;i++){const u=Math.max(0,(i-t0*sr)/(d*sr)),e=Math.sin(Math.PI*Math.pow(u,kind==='murmur'?.8:.45))*a;ph+=(f0+(f1-f0)*u)*(1+.01*Math.sin(i/sr*34+p))/sr;if(ph>=1)ph-=1;const s=(ph<.4?Math.sin(Math.PI*ph/.4)**2:0)-.2+(R()-.5)*.4;lp+=.8*(s-lp);let w=0;for(let q=0;q<3;q++){const x=lp*c[q][2]*8+c[q][0]*y[q]+c[q][1]*z[q];z[q]=y[q];y[q]=x;w+=x}o[i]+=w*e*g}};
   if(kind==='murmur')while(t<T){let k=3+R()*9|0;while(k--){const d=.09+R()*.17;run(t,d,VW[R()*6|0],base*(.9+R()*.3),base*(.85+R()*.25),.6+R()*.5);t+=d*(.85+R()*.3)}t+=.4+R()*1.8}
   else{const c=kind==='cheer',d=(c?.7:.75)+R()*(c?.8:.5);run(t,d,VW[c?(R()<.7?0:1):(R()<.6?1:2)],base*(c?1.5:1.25),base*(c?1.9:.85),1)}}
  if(kind==='murmur'){const x=sr*.3|0;for(let i=0;i<x;i++){const k=i/x;o[i]=o[i]*k+o[o.length-x+i]*(1-k)}return norm(o.slice(0,o.length-x),.8)}return norm(o,.9)},
 /* 体育馆混响 */
 hall(sr){const T=1.5,n=sr*T|0,c=[new Float32Array(n),new Float32Array(n)];c.forEach((o,k)=>{let l=0;for(let i=0;i<n;i++){const t=i/sr,al=.75*Math.exp(-t*2.6)+.08;l+=al*((R()*2-1)-l);o[i]=l*Math.exp(-t*4.6)*(t<.012?0:1)*.5}for(const[t,a]of[[.013,.6],[.021,.5],[.034,.42],[.047,.3],[.063,.26]])o[(t+k*.0017)*sr|0]+=a});return c}};
root.SND=S;
/* 播放器 */
const REAL={"h0":[[0.0,0.621],[0.651,0.621],[1.302,0.621],[1.953,0.621],[2.604,0.621],[3.255,0.621]],"h1":[[3.906,0.621],[4.557,0.621],[5.208,0.621],[5.859,0.621],[6.51,0.621],[7.161,0.621]],"h2":[[7.812,0.621],[8.463,0.621],[9.114,0.621],[9.765,0.621],[10.416,0.621]],"h3":[[11.067,0.621],[11.718,0.621],[12.369,0.621],[13.02,0.621],[13.671,0.621]],"sq":[[14.322,0.21363],[14.56563,0.16872],[14.76434,0.11384],[14.90819,0.11884],[15.05703,0.14628],[15.23331,0.11134],[15.37466,0.18369],[15.58834,0.12881],[15.74716,0.15875],[15.93591,0.14628],[16.11219,0.16125],[16.30344,0.16872]],"st":[[16.50216,0.16137],[16.69353,0.16137],[16.88491,0.16137],[17.07628,0.16137],[17.26766,0.16137],[17.45903,0.16137],[17.65041,0.16137],[17.84178,0.16137]]};
root.makeAudio=()=>{let real=null;const file=fetch('sounds.wav?v=27').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);let ac,out,wet,amb,B={},on=true,ready=false,ag;const last={};
 const A={get ok(){return ready},get real(){return !!real},peek(){return[ac,out]},
  start(){if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
   try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}ac.resume&&ac.resume().catch(()=>{});
   const sr=ac.sampleRate,cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=3;cp.attack.value=.002;cp.release.value=.12;out=ac.createGain();out.gain.value=on?.9:0;out.connect(cp).connect(ac.destination);
   const cv=ac.createConvolver(),h=S.hall(sr),ir=ac.createBuffer(2,h[0].length,sr);ir.copyToChannel(h[0],0);ir.copyToChannel(h[1],1);cv.buffer=ir;wet=ac.createGain();wet.gain.value=.55;wet.connect(cv).connect(out);
   const add=(k,f,s=sr)=>{const b=ac.createBuffer(1,f.length,s);b.copyToChannel(f,0);(B[k]=B[k]||[]).push(b)};
   file.then(d=>d&&new Promise((y,n)=>ac.decodeAudioData(d.slice(0),y,n))).then(b=>{if(b){real=b;ready=true}}).catch(()=>{});
   const jobs=[];for(const[k,p]of[['h0',.06],['h1',.35],['h2',.68],['h3',1]])for(let i=0;i<4;i++)jobs.push(()=>add(k,S.hit(sr,p)));
   for(let i=0;i<3;i++)jobs.push(()=>{add('sw',S.swish(sr,.9));add('sl',S.swish(sr,.25));add('fl',S.floor(sr))});for(let i=0;i<7;i++)jobs.push(()=>{add('sq',S.squeak(sr));add('st',S.step(sr))});
   const L=22050;jobs.push(()=>add('nt',S.net(sr)),()=>add('cg',S.full(sr)),()=>{ready=true},()=>add('cl',S.clap(L,2.6,34),L),()=>add('cl',S.clap(L,2.6,40),L),()=>add('cs',S.clap(L,1.6,11),L),()=>add('ch',S.voices(L,1.8,13,'cheer'),L),()=>add('ch',S.voices(L,1.8,15,'cheer'),L),()=>add('oh',S.voices(L,1.5,14,'ohh'),L));
   const ms=[];for(let i=0;i<4;i++)jobs.push(()=>ms.push(S.voices(L,6.3,5,'murmur')));jobs.push(()=>{const m=ms[0].slice();for(const x of ms.slice(1))for(let i=0;i<m.length;i++)m[i]+=x[i];norm(m,.8);add('mu',m,L);ag=ac.createGain();ag.gain.value=0;ag.gain.linearRampToValueAtTime(.05,ac.currentTime+2);const lp=ac.createBiquadFilter();lp.frequency.value=1500;ag.connect(lp);lp.connect(out);const w=ac.createGain();w.gain.value=1.6;lp.connect(w).connect(wet);for(const[r,pn]of[[1,-.6],[.87,.6],[1.11,0]]){const s=ac.createBufferSource();s.buffer=B.mu[0];s.loop=true;s.playbackRate.value=r;const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=pn;s.connect(p).connect(ag);s.start(0,R()*4)}});
   const run=()=>{const t=performance.now();while(jobs.length&&performance.now()-t<9)jobs.shift()();if(jobs.length)setTimeout(run,8)};run()},
  mute(m){on=!m;if(out)out.gain.setTargetAtTime(on?.9:0,ac.currentTime,.03)},
  hush(h){if(ag)ag.gain.setTargetAtTime(h>1?.008:h?.022:.05,ac.currentTime,.5)},
  pause(p){if(ac)p?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})},
  /* far 0–1：越远越闷、混响越多 */
  play(k,g=1,{x=0,far=0,rate=1,rv=.5,at=0}={}){const rl=real&&REAL[k];if(!ready||!on||!(rl||B[k]))return;const s=ac.createBufferSource(),v=ac.createGain(),f=ac.createBiquadFilter(),w=ac.createGain(),l=rl||B[k];let n=R()*l.length|0;if(l.length>1&&n===last[k])n=(n+1)%l.length;last[k]=n;s.buffer=rl?real:l[n];s.playbackRate.value=rate*(.97+R()*.06);f.type='lowpass';f.frequency.value=18000-12500*far;v.gain.value=g*(1-.5*far);w.gain.value=(rl?rv*.22:rv)*(1+far); // 录音本身已带球馆回音
   let e=v;if(ac.createStereoPanner){e=ac.createStereoPanner();e.pan.value=Math.max(-.8,Math.min(.8,x/4.5));v.connect(e)}s.connect(f).connect(v);e.connect(out);v.connect(w).connect(wet);rl?s.start(ac.currentTime+at,l[n][0],l[n][1]):s.start(ac.currentTime+at)}};
 return A}
})(typeof window!=='undefined'?window:globalThis);

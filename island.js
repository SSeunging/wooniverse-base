// A small orthographic mesh renderer. World coordinates are (east, up, south).
function createIsland(canvas, fx, pins, openSite) {
const TAU=Math.PI*2, C=Math.cos,S=Math.sin
let seed=1793
const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,n)=>a.map(v=>v*n)
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d], unit=a=>mul(a,1/(Math.hypot(...a)||1))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const Y=[0,1,0], around=(r,a,h=0)=>[r*C(a),h,r*S(a)]
const faces=[],lamps=[]
const white=0xf4f2ed, ice=0xb2c4db, metal=0x667798, ink=0x293654, glass=0x1d4869, aqua=0x6fffff, gold=0xffd56a, orange=0xfc6139
const sun=unit([-.72,1,.44]), fill=unit([.55,.4,-.87])
let id=-1, origin=[0,0,0]
function tri(a,b,c,t,center,lit=false) {
 let n=unit(cross(sub(b,a),sub(c,a)))
 if(dot(n,sub(a,center))<0)n=mul(n,-1)
 let rgb=[t>>16&255,t>>8&255,t&255]
 let color=lit?rgb:rgb.map((v,i)=>Math.min(255,v*([.51,.55,.73][i]+.09*n[1]+[.65,.57,.44][i]*Math.max(0,dot(n,sun))+[.3,.48,.6][i]*Math.max(0,dot(n,fill)))))
 faces.push({v:[a,b,c].map(p=>add(p,origin)),color,id,lit,n})
}
function quad(a,b,c,d,...args){tri(a,b,c,...args);tri(c,d,a,...args)}
function rod(p,q,r,t,k=8,rr=r,em=false) {
 let a=unit(sub(q,p)),u=unit(cross(a,Math.abs(a[1])>.95?[0,0,1]:Y)), v=cross(a,u),m=mul(add(p,q),.5)
 let b=add(p,mul(u,r)),d=add(q,mul(u,rr))
 for(let i=1;i<=k;i++){
  const th=TAU*i/k, z=add(mul(u,C(th)),mul(v,S(th))), e=add(p,mul(z,r)),f=add(q,mul(z,rr))
  if(r){tri(p,e,b,t,m,em);tri(b,e,f,t,m,em)}
  if(rr){tri(q,d,f,t,m,em);tri(f,d,b,t,m,em)}
  b=e;d=f
 }
}
const cy=(h,h2,r,t,rr=r,k=16,x=0,z=0,em=false)=>rod([x,h,z],[x,h2,z],r,t,k,rr,em)
function box(x,y,z,w,h,d,t,ang=0,em=false){
 const m=[x,y,z], vs=[]
 for(let i=0;i<8;i++)vs.push(add(m,add(around(w*((i&1)-.5),ang,h*((i>>1&1)-.5)),around(d*((i>>2)-.5),ang+TAU/4))))
 for(const row of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(...row.map(i=>vs[i]),t,m,em)
}
function ball(p,r,t,em=false){
 const point=(i,j)=>add(p,around(r*S(j*TAU/12),i*TAU/12,r*C(j*TAU/12)))
 for(let j=0;j<6;j++)for(let i=0;i<12;i++)quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),t,p,em)
}
function glow(p,t,r){lamps.push({p:add(p,origin),r,t})}
function lamp(p,t=gold,r=.045){ball(p,r,t,true);glow(p,t,r*5)}
const spots=[[-3.52,-.8,3.32],[0,-3,2.78],[3.48,-.75,2.55],[-2.14,2.32,1.35],[2.12,2.32,1.6]]
const colors=[gold,0xc093ff,aqua,0xff9264,0x81d4ff]
const top=[0x379578,0x419876,0x4c9d70,0x65ac74,0x519d77]
const stone=[0x575080,0x534568,0x384069,0x756287,0x42365b,0x605280]
const pick=arr=>arr[Math.floor(rand()*arr.length)]
const rings=[[0,0,0],[2.8,0,.5],[5.36,0,.34],[5.32,-.21,.35],[5,-.76,.58],[4.34,-1.32,1],[2.61,-2.1,1.1],[1.16,-2.94,.65],[0,-3.83,0]].map(([r,y,j],l)=>Array.from({length:31},(_,i)=>{let p=around(r+j*(rand()-.5),(i+rand()*.62)*TAU/31,y+(l>3?j*(rand()-.5):0));p[2]*=.89;return p}))
for(let l=1;l<rings.length;l++)for(let i=0;i<31;i++){
 let j=(i+1)%31,a=rings[l-1],b=rings[l],pal=l<3?top:l===3?[0x396747,0x3b7456]:stone
 tri(a[i],a[j],b[i],pick(pal),[0,-1,0]);tri(b[i],a[j],b[j],pick(pal),[0,-1,0])
}
function shard(p,r,h,t){
 let mid=add(p,[rand()*.24,h*.72,0]);rod(p,mid,r*.9,t,5,r);rod(mid,add(mid,[.03,h*.28,0]),r,t,5,0)
}
for(let i=0;i<24;i++){
 let p=around(2.3+rand()*1.8,rand()*TAU,-.86);p[2]*=.88
 shard(p,.32+rand()*.55,-1.3-rand()*1.2,pick(stone))
}
for(let i=0;i<13;i++){
 let p=around(4.47,TAU*i/13,-.84);p[2]*=.88
 let t=i%2?0x57e8ff:0xc886ff
 shard(p,.17,-1.29,t);shard(add(p,[.21,0,0]),.12,-.98,t);glow(add(p,[.16,-1,0]),t,.56)
}
for(let i=0;i<17;i++){let p=around(5.86+rand()*.99,rand()*TAU,rand()*1.65-1.88);p[2]*=.62; if(Math.abs(p[0])>5.6) shard(p,.08+rand()*.17,-.37,pick(stone))}

// Buildings
function buildings(i) {
 const pi=TAU/2, lilac=0xa584ef, teal=0x23c7c0, blue=0x437dec, hot=0xff9350
 // Turn a colored profile about a local axis. Shared rings have no interior caps.
 function turn(p,n,profile,k=16){
  const x=unit(cross(n,Math.abs(n[1])>.98?[0,0,1]:Y)),z=cross(n,x)
  const axis=h=>add(p,mul(n,h))
  const ring=(h,r)=>Array.from({length:k},(_,j)=>add(axis(h),add(mul(x,r*C(j*TAU/k)),mul(z,r*S(j*TAU/k)))))
  let prev
  for(let a=0;a<profile.length;a++){
   let [h,r,t,em]=profile[a], cur=ring(h,r)
   if(prev){
    let [oh,or]=profile[a-1], ctr=axis(h===oh?h+(r>or?.1:-.1):(oh+h)*.5)
    for(let j=0;j<k;j++){
     let u=(j+1)%k
     if(or)tri(prev[j],prev[u],cur[u],t,ctr,em)
     if(r)tri(cur[u],cur[j],prev[j],t,ctr,em)
    }
   }
   prev=cur
  }
 }
 const drum=(profile,x=0,z=0,k=20)=>turn([x,0,z],Y,profile,k)
 function windows(r,y,h,w,k,t){
  for(let j=0;j<k;j++){
   const a=TAU*j/k
   box(...around(r,a,y),w,h,.028,j%5===0?gold:t,a+pi/2,true)
  }
 }
 if(i===0){
  // Launch tower and vehicle
  const yellow=0xffb72a
  for(const x of [-.86,-.5])for(const z of [-.43,-.07]){
   box(x,1.31,z,.075,2.62,.075,yellow)
   box(x,.11,z,.15,.22,.15,metal)
  }
  for(let j=0;j<6;j++){
   const y=.12+j*.411
   box(-.68,y,-.25,.40,.044,.40,hot)
   for(const z of [-.43,-.07])rod([-.86,y,z],[-.50,y+.411,z],.026,yellow,4)
   rod([-.86,y,-.07],[-.86,y+.411,-.43],.026,gold,4)
  }
  for(const y of [1.35,2.59]){
   box(-.46,y,-.22,.94,.10,.52,yellow)
   box(-.45,y,.046,.83,.046,.025,ink)
   box(-.44,y,.061,.39,.018,.01,gold,0,true)
  }
  cy(2.64,2.81,.023,ink,.023,6,-.8,-.26)
  lamp([-.8,2.82,-.26],orange)
  const x=.24
  drum([[0,.38],[.14,.38,metal],[.14,.29,ice],[.30,.215,ink],[.38,.33,orange],[.53,.34,orange],
    [1.12,.34,white],[1.22,.35,orange],[1.36,.35,ink],[1.41,.35,gold],[2.28,.35,white],
    [2.35,.34,orange],[2.42,.33,white],[2.71,.27,orange],[3.02,.11,orange],[3.14,0,hot]],x)
  turn([x,1.97,.287],[0,0,1],[[0,.201],[.073,.195,ink],[.097,.156,gold],[.12,.132,glass],[.122,0,0x45dafa,true]])
  box(x-.03,2.024,.414,.089,.023,.014,white,0,true)
  for(const side of [-1,1]){
   drum([[.04,.158],[.19,.12,ink],[.24,.169,metal],[.33,.169,orange],[1.24,.169,white],
    [1.29,.17,ink],[1.42,.15,orange],[1.68,0,hot]],x+side*.464,.06,12)
   const base=[[.58,.28],[.86,.12],[.81,.49],[.59,.83]]
   const fin=z=>base.map(([dx,h])=>[x+side*dx,h,z])
   const u=fin(.005),v=fin(.115),ctr=[x+side*.70,.40,.06]
   quad(...u,orange,ctr);quad(...v,orange,ctr)
   for(let j=0;j<4;j++)quad(u[j],u[(j+1)%4],v[(j+1)%4],v[j],hot,ctr)
  }
 }
 if(i===1){
  drum([[0,.90],[.10,.96,metal],[.18,.94,lilac],[.24,.83,white],[.53,.83,white],
   [.56,.91,ice],[.65,.91,lilac],[.70,.85,white],[.93,.85,glass],
   [1,.98,ice],[1.08,.98,white],[1.14,.96,0x7656c4],[1.14,0,ink]])
  windows(.853,.80,.11,.17,20,0x94e5ff)
  box(0,.26,.836,.39,.50,.20,ice)
  box(0,.21,.94,.29,.36,.04,glass)
  box(0,.43,.941,.25,.034,.03,0xcebdff,0,true)
  // Twin shutter shells expose a slot from the horizon through the zenith.
  const center=[0,1.14,0], fw=unit([1,0,.45]), side=cross(Y,fw)
  for(const sign of [-1,1]){
   const P=(a,b,r=.94)=>add(center,add(mul(side,r*sign*S(a)),mul(add(mul(fw,C(b)),mul(Y,S(b))),r*C(a))))
   const cuts=[.303,.364,.57,.79,1,1.2,1.4,pi*.5]
   for(let j=0;j<16;j++){
    let b=pi*j/16,c=pi*(j+1)/16
    for(let k=1;k<cuts.length;k++){
     let u=cuts[k-1],v=cuts[k]
     quad(P(u,b),P(u,c),P(v,c),P(v,b),k===1?lilac:white,center)
    }
    tri(P(.303,b),P(.303,c),add(center,mul(side,sign*.28)),glass,add(center,mul(side,sign*.55)))
   }
  }
  const tube=unit(add(mul(fw,.592),mul(Y,.806)))
  turn(center,tube,[[0,.21],[.68,.24,ink],[.82,.25,metal],[1.13,.25,0x7544c6],
    [1.23,.275,lilac],[1.33,.28,white],[1.35,.294,ink],[1.52,.294,0x8057d6],
    [1.56,.26,ice],[1.56,.21,ink],[1.57,.16,0x6c8afb,true],[1.58,0,aqua,true]])
  glow(add(center,mul(tube,1.59)),aqua,.38)
 }
 if(i===2){
  drum([[0,.84],[.08,.91,metal],[.16,.91,white],[.21,.80,teal],[.39,.80,glass],
    [.47,.9,ice],[.52,.90,white],[.64,.70,teal],[.64,.50,white],[.76,.50,ink],[.79,.47,ice],[.79,0,metal]])
  windows(.799,.3,.093,.17,20,aqua)
  const base=[0,1.43,-.07],n=unit([-.40,.67,.63]),u=unit(cross(n,Y)),v=cross(u,n)
  const axial=d=>add(base,mul(n,d))
  rod([0,.78,0],axial(-.15),.25,white,10,.20)
  for(const side of [-1,1]){
   const top=add(axial(-.18),mul(u,side*.31))
   rod(add([0,.74,0],mul(u,side*.40)),top,.109,teal,6,.088)
   rod(top,axial(-.18),.104,metal)
  }
  turn(axial(-.3),n,[[0,.16],[.22,.28,ink],[.25,0,ice]],12)
  // Paraboloid with a teal rolled rim and a feed at the focus.
  const N=24, point=(j,r,d=0)=>add(axial(.33*r*r+d),add(mul(u,r*C(TAU*j/N)),mul(v,r*S(TAU*j/N))))
  for(let j=0;j<N;j++){
   for(let k=0;k<4;k++){
    const a=k*.24,b=a+.24
    for(const d of [0,-.074]){
     const t=d?ice:(j%3?white:0xd9ebf6)
     quad(point(j,a,d),point(j+1,a,d),point(j+1,b,d),point(j,b,d),t,axial(d?1:-1))
    }
   }
   quad(point(j,.96),point(j+1,.96),point(j+1,.96,-.074),point(j,.96,-.074),teal,base)
   if(j%8===6)rod(point(j,.87),axial(.78),.022,metal,5)
  }
  turn(base,n,[[.69,0],[.71,.113,glass],[.84,.115,teal],[.9,.095,ink],[.94,0,aqua,true]],10)
  lamp(axial(.96),aqua,.046)
 }
 if(i===3){
  // Open front hangar, impact wall, striped lintel and test buggy.
  box(0,.05,0,1.62,.10,1.32,metal)
  box(0,.48,-.51,1.49,.80,.14,white)
  box(0,.47,-.43,1.31,.76,.08,ink)
  for(const x of [-.72,.72]){
   box(x,.5,-.12,.16,.8,.92,white)
   box(x,.48,-.13,.186,.20,.94,orange)
   box(x,.46,.36,.2,.83,.12,hot)
   box(x,.47,.426,.07,.49,.022,gold,0,true)
  }
  box(0,.90,-.14,1.75,.19,1.10,orange)
  box(0,1.024,-.14,1.69,.08,1.06,white)
  box(.44,1.10,-.19,.40,.10,.52,metal)
  for(let j=0;j<4;j++)box(.44,1.157,-.37+j*.115,.31,.024,.044,ink)
  // Conspicuous crash test symbol on the roof.
  cy(1.062,1.083,.407,ink,.407,20,-.27,-.14)
  const p=[-.27,1.09,-.14]
  for(let j=0;j<20;j++)if(j%10<5)tri(p,add(p,around(.37,TAU*j/20)),add(p,around(.37,TAU*(j+1)/20)),gold,[0,0,0])
  box(0,.893,.42,1.36,.144,.06,ink)
  for(let j=0;j<7;j++){
   const x=-.66+j*.192
   quad([x,.822,.455],[x+.096,.822,.455],[x+.184,.964,.455],[x+.088,.964,.455],gold,[0,0,0],true)
  }
  box(0,.087,.70,1.20,.04,.56,ink)
  box(.44,.31,.73,.14,.4,.45,hot)
  box(.341,.31,.73,.065,.35,.43,ink)
  box(-.18,.255,.71,.64,.15,.31,0xffaf25)
  box(-.22,.36,.71,.31,.12,.27,glass)
  box(-.22,.424,.71,.30,.034,.29,gold)
  box(.147,.256,.71,.019,.046,.28,white,0,true)
  for(const x of [-.38,.02])for(const side of [-1,1])
   turn([x,.202,.71+side*.122],[0,0,side],[[0,.096],[.076,.096,ink],[.079,.051,ink],[.085,0,ice]],10)
 }
 if(i===4){
  drum([[0,.99],[.08,1.04,ice],[.14,1.03,blue],[.2,.96,white],
    [.36,.96,glass],[.40,.99,blue],[.48,.94,white],[.56,.81,white],[.63,.62,ice],
    [.65,.54,blue],[.65,0,ink]])
  windows(.96,.279,.085,.163,20,0x9eeaff)
  box(-.89,.56,0,.18,.51,.29,blue)
  box(-.89,.80,0,.27,.19,.31,ice)
  box(-.742,.82,0,.053,.13,.21,ink)
  rod([-.718,.83,0],[-.216,1.025,0],.036,white,8,.036,true)
  glow([-.66,.85,0],white,.29)
  const a=[[-.469,.654],[-.066,1.418],[.337,.654]]
  const prism=z=>a.map(([x,h])=>[x,h,z])
  const left=prism(-.228),right=prism(.228),m=[-.066,.9,0]
  for(let j=0;j<3;j++){
   const k=(j+1)%3
   quad(left[j],left[k],right[k],right[j],[0x8ae5ff,0x878cff,blue][j],m)
   for(const side of [left,right]){
    tri(side[j],side[k],[-.22,.92,side[j][2]*1.10],[0x70caff,0x458cf6,0x75a8ff][j],m,true)
    rod(side[j],side[k],.013,0xbcfaff,4,.013,true)
   }
   rod(left[j],right[j],.012,white,4,.012,true)
  }
  const hues=[0xff536e,0xff9b48,0xffec65,0x53ff99,0x3fdfff,0x6284ff,0xc375ff]
  hues.forEach((t,j)=>{
   const q=[1.09,1.014-j*.084,.055*j]
   rod([.11,1.04-.014*j,0],q,.012,t,6,.042,true)
   glow(q,t,.16)
  })
  glow([-.06,1.1,0],aqua,.53)
 }
}

spots.forEach(([x,z],i)=>{
 const a=Math.atan2(z,x),r=Math.hypot(x,z)
 box(x/2,.01,z/2,r,.03,.56,0x575c77,a)
 for(let h=.83;h<r-1;h+=.32){
  box(h*C(a),.034,h*S(a),.30,.024,.46,0xa8a395,a)
  cy(.032,.055,.029,colors[i],.029,6,h*C(a)-.26*S(a),h*S(a)+.26*C(a),true)
 }
 origin=[x,0,z];id=i
 cy(.01,.09,1.32,ink);cy(.09,.118,1.30,colors[i],1.30,16,0,0,true)
 cy(.118,.17,1.31,metal,1.26)
 origin[1]=.17;buildings(i);origin=[0,0,0];id=-1
})
// Central instrument and paths
cy(.024,.12,.95,ink);cy(.12,.18,.93,ice,.88);cy(.18,.27,.79,glass)
cy(.27,.3,.71,gold,.71,20,0,0,true)
cy(.3,.44,.66,metal,.41);cy(.44,.5,.32,aqua,.27,16,0,0,true)
lamp([0,1,0],0xffdd86,.145)
for(let a of [-.85,.98,.2]){
 let last
 for(let i=0;i<=40;i++){
  let b=TAU*i/40,p=[.51*C(b)*C(a),1+.51*C(b)*S(a),.48*S(b)]
  if(last)rod(last,p,.012,0xffeeaa,4,.012,true)
  last=p
  if(i===17)lamp(p,white,.043)
 }
}
for(let i=0;i<10;i++){let p=around(.84,i*TAU/10,.19);cy(.17,.26,.045,ink,.03,6,p[0],p[2]);glow(add(p,[0,.07,0]),gold,.16)}
// Pine groves, wild flowers and luminous minerals
const planted=[]
for(let i=0;i<650;i++){
 let p=around(1+4.1*rand(),TAU*rand());p[2]*=.89
 let [x,,z]=p
 if(Math.hypot(x,z)<1.1||spots.some(([u,v])=>Math.hypot(x-u,z-v)<1.4 || (x*u+z*v>0&&Math.abs(x*v-z*u)/Math.hypot(u,v)<.46)))continue
 if(planted.some(a=>Math.hypot(a.x-x,a.z-z)<a.r))continue
 let h=(.48+rand())*(z>1?.58:1)
 let type=rand()
 if(type<.47&&!(Math.abs(x)<.8&&z>0)){
  planted.push({x,z,r:.42})
  cy(0,.48*h,.046,0x723f26,.032,5,x,z)
  let t=pick([0x187058,0x1a7969,0x155255,0x247649,0x43a084])
  for(let j=0;j<3;j++)cy((.2+j*.195)*h,(.65+j*.195)*h,(.24-.047*j)*h,t,0,6,x,z)
 }else if(type>.9){
  planted.push({x,z,r:.35})
  let t=pick([0xc67dfd,0x48edff])
  shard(p,.1,h*.63,t);shard(add(p,[-.14,0,.06]),.088,h*.39,t);glow(add(p,[.05,h*.33,0]),t,.39)
 }else{
  planted.push({x,z,r:.23})
  cy(0,.11,.13,pick([0x5d7c7c,0x619f43,0xa8af9b]),.04,5,x,z)
  cy(0,.084,.052,gold,.021,5,x+.13,z,true)
 }
}
// A tiny astronaut at the landing point
origin=[.04,0,3.73]
box(0,.27,-.09,.28,.3,.14,metal)
for(let s of [-1,1]){
 cy(.035,.22,.065,white,.07,7,s*.08)
 box(s*.08,.045,.014,.116,.083,.158,ink)
 rod([s*.13,.31,0],[s*.22,s>0?.48:.18,.035],.056,white)
}
cy(.16,.34,.146,white);box(0,.265,.136,.132,.083,.034,orange);ball([0,.464,0],.185,white);ball([0,.46,.08],.145,glass);ball([-.042,.516,.205],.021,aqua,true)
origin=[0,0,0]
// Static shadow map and Z buffer rasterization work without WebGL.
const side=680,lightX=unit(cross(Y,sun)),lightY=cross(sun,lightX)
const shadow=new Float32Array(side*side).fill(-99)
function raster(v,w,h,fn){
 const [[x,y,z],[b,c,d],[e,f,g]]=v, X=b-x,D=c-y,E=e-x,F=f-y
 let den=X*F-D*E;if(Math.abs(den)<.0001)return
 let minX=Math.max(0,Math.ceil(Math.min(x,b,e))),maxX=Math.min(w-1,Math.floor(Math.max(x,b,e)))
 let minY=Math.max(0,Math.ceil(Math.min(y,c,f))),maxY=Math.min(h-1,Math.floor(Math.max(y,c,f)))
 let dx=F/den,dy=-D/den
 for(let j=minY;j<=maxY;j++){
  let q=((minX-x)*F-(j-y)*E)/den,t=((j-y)*X-(minX-x)*D)/den
  for(let i=minX;i<=maxX;i++,q+=dx,t+=dy)
   if(q>=-1e-6&&t>=-1e-6&&q+t<=1.000001)fn(j*w+i,z+(d-z)*q+(g-z)*t,q,t)
 }
}
const packed=([r,g,b])=>(255<<24)|(b<<16)|(g<<8)|r
for(const face of faces){
 face.s=face.v.map(p=>[340+dot(lightX,p)*49,340+dot(lightY,p)*49,dot(sun,p)])
 raster(face.s,side,side,(i,z)=>{if(z>shadow[i])shadow[i]=z})
 face.c=packed(face.color)
 face.dim=packed(face.color.map((v,j)=>v*[.56,.63,.78][j]))
 face.bias=Math.max(.036,.024/Math.max(.18,Math.abs(dot(face.n,sun))))
}

let theta=0,tilt=.47,scale,cx,cy0,w,h,W,H,bx,by,bz,ratio,ids,grab,pending=false,tween
let gpu=null,ctx,img,buf,depth,dirty=true
const sky=document.getElementById('panorama'),map=document.getElementById('map')
const spin=document.getElementById('spin'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const portrait=matchMedia('(max-aspect-ratio:1/1)')
let period=1,skyHeight=1,auto=false,lastTurn=null,spinTimer
function sizeSky(){
 const mh=map.clientHeight
 skyHeight=Math.ceil(Math.max(mh*1.09,w*(portrait.matches?1.40:9/16)))
 // One texture spans one revolution. Integer pixel widths prevent a wrap seam.
 period=Math.round(skyHeight*(portrait.matches?45/16:16/3))
 sky.style.setProperty('--period',period+'px')
 sky.style.setProperty('--sky-height',skyHeight+'px')
}
function moveSky(){
 const turns=theta/TAU
 const x=(turns-Math.round(turns))*period
 const y=(.47-tilt)*skyHeight*.20
 sky.style.transform='translate3d(calc(-50% + '+x+'px),calc(-50% + '+y+'px),0)'
}
function restartSpin(delay=0){
 clearTimeout(spinTimer)
 lastTurn=null
 if(auto&&!map.inert&&!map.hidden&&!document.hidden){
  spinTimer=setTimeout(()=>{lastTurn=performance.now();request()},delay)
 }
}
function setSpin(value,delay){
 auto=value
 spin.setAttribute('aria-pressed',String(auto))
 spin.title=auto?'자동 회전 멈추기':'자동 회전 시작'
 restartSpin(delay)
}
spin.onclick=()=>{tween=null;setSpin(!auto)}
motion.addEventListener('change',e=>{if(e.matches)setSpin(false)})
portrait.addEventListener('change',()=>{dirty=true;request()})
document.addEventListener('visibilitychange',()=>restartSpin())
document.addEventListener('close',()=>restartSpin(800),true)
new MutationObserver(()=>restartSpin(2000)).observe(map,{attributes:true,attributeFilter:['hidden','inert']})
const sizes=[],wires=pins.map((pin,i)=>{
 const line=document.createElement('i')
 line.className='wire'
 line.style.color='#'+colors[i].toString(16)
 pin.parentElement.prepend(line)
 return line
})
function fallback(){
 // A WebGL canvas cannot be reused as a Canvas2D context.
 gpu=null;setSpin(false);spin.hidden=true
 const next=canvas.cloneNode(false)
 canvas.replaceWith(next);canvas=next
 canvas.dataset.renderer='canvas2d'
 ctx=canvas.getContext('2d')
 dirty=true;request()
}
try {gpu=window.makeGPU?.(canvas,faces,lamps,shadow,side)}catch{}
if(gpu){
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 setSpin(!motion.matches,2000)
}
else fallback()
function project(p){return [cx+scale*dot(p,bx),cy0-scale*dot(p,by),dot(p,bz)]}
function render(now){
 pending=false
 if(map.hidden)return
 if(auto&&lastTurn!==null){
  if(document.hidden||map.inert||document.querySelector('dialog[open]'))lastTurn=null
  else{
   request()
   const elapsed=now-lastTurn
   // Slow idle orbit at about 30 fps. Manual input runs at the display rate.
   if(elapsed<31&&!dirty)return
   theta+=Math.min(55,Math.max(0,elapsed))*TAU/200000
   lastTurn=now
  }
 }
 if(dirty){
  w=fx.clientWidth;h=fx.clientHeight
  if(!w||!h)return
  dirty=false
  pins.forEach((p,i)=>sizes[i]=[p.offsetWidth,p.offsetHeight])
  scale=Math.min(w/11.9,(h-46)/8.44)
  cx=w/2;cy0=h/2+25
  sizeSky()
  const cw=scale*14.6,ch=scale*10.2
  Object.assign(canvas.style,{width:cw+'px',height:ch+'px',left:(cx-cw/2)+'px',top:(cy0-ch/2)+'px'})
 }
 if(tween){
  const u=Math.min(1,Math.max(0,(now-tween.start)/290)),t=1-(1-u)**3
  theta=tween.from+t*(tween.to-tween.from)
  tilt=tween.up+t*(tween.end-tween.up)
  if(u<1)request();else tween=null
 }
 ratio=gpu?Math.min(2,Math.max(1.25,window.devicePixelRatio||1),105/scale):
   grab?.moved?Math.min(1,48/scale):Math.min(2,125/scale)
 W=Math.round(scale*14.6*ratio);H=Math.round(scale*10.2*ratio)
 bx=[C(theta),0,-S(theta)]; bz=[S(theta)*C(tilt),S(tilt),C(theta)*C(tilt)];by=cross(bz,bx)
 if(gpu)gpu.draw(W,H,bx,by,bz,scale*ratio)
 else software()
 moveSky()
 labels()
}
function software(){
 if(!img||canvas.width!==W||canvas.height!==H){
  canvas.width=W;canvas.height=H
  img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer)
  depth=new Float32Array(buf.length); ids=new Int8Array(buf.length)
 }else buf.fill(0)
 depth.fill(-99);ids.fill(-1)
 const toPixel=p=>[W/2+scale*ratio*dot(p,bx),H/2-scale*ratio*dot(p,by),dot(p,bz)]
 const pts=[[0,0,0],[0,0,0],[0,0,0]],s=scale*ratio
 for(const face of faces){
  const [a,b,c]=face.s
  for(let m=0;m<3;m++){
   const p=face.v[m],v=pts[m]
   v[0]=W/2+s*dot(p,bx);v[1]=H/2-s*dot(p,by);v[2]=dot(p,bz)
  }
  // Increment barycentric coordinates in-place. No per-triangle allocations.
  const [l,m,n]=pts,x=l[0],y=l[1],X=m[0]-x,D=m[1]-y,E=n[0]-x,F=n[1]-y
  const den=X*F-D*E;if(Math.abs(den)<.0001)continue
  const minX=Math.max(0,Math.ceil(Math.min(x,m[0],n[0]))),maxX=Math.min(W-1,Math.floor(Math.max(x,m[0],n[0])))
  const minY=Math.max(0,Math.ceil(Math.min(y,m[1],n[1]))),maxY=Math.min(H-1,Math.floor(Math.max(y,m[1],n[1])))
  const du=F/den,dv=-D/den
  for(let j=minY;j<=maxY;j++){
   let u=((minX-x)*F-(j-y)*E)/den,v=((j-y)*X-(minX-x)*D)/den
   for(let col=minX,i=j*W+minX;col<=maxX;col++,i++,u+=du,v+=dv){
    const t=1-u-v
    if(u< -1e-6||v< -1e-6||t< -1e-6)continue
    const z=l[2]*t+m[2]*u+n[2]*v
    if(z<=depth[i])continue
    depth[i]=z;ids[i]=face.id;buf[i]=face.c
    if(face.lit)continue
    const sx=(a[0]*t+b[0]*u+c[0]*v+.5)|0,sy=(a[1]*t+b[1]*u+c[1]*v+.5)|0
    if(shadow[sy*side+sx]>a[2]*t+b[2]*u+c[2]*v+face.bias)buf[i]=face.dim
   }
  }
 }
 ctx.putImageData(img,0,0)
 ctx.globalCompositeOperation='lighter'
 for(let {p,r,t} of lamps){
  const [x,y,z]=toPixel(p)
  if(depth[(y|0)*W+(x|0)]>z+Math.max(.08,r*.4))continue
  let rad=scale*ratio*r,col='#'+t.toString(16).padStart(6,'0')
  let grad=ctx.createRadialGradient(x,y,0,x,y,rad)
  grad.addColorStop(0,col+'df');grad.addColorStop(.27,col+'57');grad.addColorStop(1,col+'00')
  ctx.fillStyle=grad;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)
 }
 ctx.globalCompositeOperation='source-over'
}
function labels(){
 const labels=spots.map(([x,z,t],i)=>{
  const p=pins[i],dx=dot([x,0,z],bx),front=Math.min(1,Math.max(0,(dot([x,0,z],bz)-.15)/1.55))
  const [u,v]=project([x,t+.06,z]),[pw,ph]=sizes[i]
  const shift=Math.tanh(dx*1.2)*front,off=shift*Math.min(2.6*scale,pw*1.2)
  return {p,i,u,v,pw,ph,x:Math.max(pw/2+6,Math.min(w-pw/2-6,u+off)),y:Math.max(ph/2+6,v-(ph/2+16)*(1-Math.abs(shift))+scale*.32*Math.abs(shift))}
 }).sort((a,b)=>a.y-b.y)
 for(let k=0;k<labels.length;k++){
  let l=labels[k]
  for(let j=0;j<k;j++){let m=labels[j];if(Math.abs(l.x-m.x)<(l.pw+m.pw)/2+5&&Math.abs(l.y-m.y)<(l.ph+m.ph)/2+6)l.y=m.y+(l.ph+m.ph)/2+6}
  let {x,y,u,v,p,i}=l
  p.style.translate=x+'px '+y+'px'
  const line=wires[i]
  line.style.transform='translate('+u+'px,'+v+'px) rotate('+Math.atan2(y-v,x-u)+'rad)'
  line.style.setProperty('--length',Math.hypot(x-u,y-v)/128)
 }
}
function request(){if(!pending){requestAnimationFrame(render);pending=true}}
function pickAt(e){
 if(!W||(!gpu&&!ids))return -1
 const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*W/r.width),y=Math.floor((e.clientY-r.top)*H/r.height)
 return x<0||x>=W||y<0||y>=H?-1:gpu?gpu.pick(x,y):ids[y*W+x]
}
let hover=null
// Freeze the view before selecting a moving building or dragging the scene.
fx.parentElement.addEventListener('pointerdown',()=>{if(auto)setSpin(false)},true)
fx.parentElement.addEventListener('focusin',()=>{if(auto)setSpin(false)})
fx.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;fx.onpointerleave();tween=null;fx.setPointerCapture(e.pointerId);grab={x:e.clientX,y:e.clientY,theta,tilt,moved:false}}
fx.onpointermove=e=>{
 if(!e.isPrimary)return
 if(!grab){
  if(!hover)requestAnimationFrame(()=>{
   if(!hover)return
   const j=pickAt(hover);hover=null;fx.style.cursor=j<0?'grab':'pointer'
   pins.forEach((p,i)=>p.classList.toggle('hovered',i===j))
  })
  hover=e;return
 }
 let dx=e.clientX-grab.x,dy=e.clientY-grab.y
 if(Math.abs(dx)+Math.abs(dy)>5)grab.moved=true
 if(grab.moved){fx.style.cursor='grabbing';theta=grab.theta-dx/(scale*4);tilt=Math.min(.66,Math.max(.30,grab.tilt+dy*.003));request()}
}
fx.onpointerleave=()=>{hover=null;pins.forEach(p=>p.classList.remove('hovered'))}
fx.onpointerup=e=>{
 if(!grab||!e.isPrimary)return
 let i=grab.moved?-1:pickAt(e);grab=null;fx.style.cursor='grab';if(i>=0)openSite(i);else request()
}
fx.onlostpointercapture=()=>{if(grab){grab=null;request()}}
const resize=new ResizeObserver(()=>{dirty=true;request()})
resize.observe(fx);pins.forEach(p=>resize.observe(p))
request()
return d=>{
 if(auto)setSpin(false)
 const to=d?(tween?.to??theta)+d*TAU/16:Math.round(theta/TAU)*TAU,end=d?tilt:.47
 if(gpu&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  tween={start:performance.now(),from:theta,to,up:tilt,end}
 else{theta=to;tilt=end}
 request()
}
}

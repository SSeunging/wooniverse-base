// Fly past three banks of clouds. The island itself is drawn only once.
(() => {
 const $=s=>document.querySelector(s), root=document.documentElement
 const skip=$('#skipFlight'), replay=$('#replay'), clouds=$('#clouds'), map=$('#map')
 let stop, asset
 function play(manual){
  if(stop || map.hidden)return
  clearTimeout(window.arrivalGuard)
  const animations=[]
  const finish=()=>{
   if(stop!==finish)return
   clearTimeout(guard)
   root.classList.remove('arriving')
   map.inert=false
   for(const a of animations)a.cancel()
   clouds.replaceChildren()
   stop=null
   if(manual&&!map.hidden)replay.focus({preventScroll:true})
  }
  const guard=setTimeout(finish,7000)
  stop=finish
  root.classList.add('arriving');map.inert=true
  if(manual)skip.focus({preventScroll:true})
  function animate(el,frames,duration,delay=0,easing='linear'){
   const a=el.animate(frames,{duration,delay,easing,fill:'both'})
   animations.push(a)
   return a
  }
  function fly(){
   if(stop!==finish)return
   const imageWidth=Math.min(1.15*Math.max(innerWidth,innerHeight),1550)
   const push=Math.max(1,innerWidth/imageWidth)
   // Scale and distance increase together, like perspective during forward travel.
   function bank(sign,angle,waypoints,duration,delay){
    const img=asset.cloneNode();img.alt='';clouds.append(img)
    const frames=waypoints.map(([x,y,size,opacity,offset])=>({
     transform:'translate('+(-50+sign*x*push)+'%, '+(-50+y)+'%) rotate('+angle+'deg) scale('+(-sign*size)+','+size+')',
     opacity,offset
    }))
    animate(img,frames,duration,delay,'cubic-bezier(.48,.06,.72,.65)')
   }
   for(let sign of [-1,1]){
    const a=sign>0?5:0
    bank(sign,-sign*12,[[8,9,.30,.84,0],[22,21,.65,.95,.34],[53,44,1.25,.97,.68],[129,126,2.55,0,1]],3300,220+a*28)
    bank(sign,sign*19,[[11,-11-a,.52,.90,0],[38,-34-a,1.04,.96,.44],[125,-109-a,2.75,0,1]],2430,a*31)
    bank(sign,sign*-18,[[8,5+a,1.13,1,0],[54,36+a,1.85,1,.53],[145,91+a,3.15,0,1]],1720,a*35)
   }
   animate($('#mist'),[{opacity:1},{opacity:.28,offset:.6},{opacity:0}],1970)
   animate($('#arrivalTitle'),[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(18px)'}],750,1000)
   animate($('#scene'),[
    {transform:'translateY(-4vh) scale(.12) rotate(-5deg)',easing:'cubic-bezier(.52,0,.75,.6)'},
    {transform:'translateY(-2.5vh) scale(.45) rotate(-2deg)',offset:.58,easing:'cubic-bezier(.28,.21,.32,1)'},
    {transform:'translateY(0) scale(1) rotate(0deg)'}
   ],4250)
   animate(skip,[{opacity:1},{opacity:0}],320,3600)
   animate($('.maphead'),[{opacity:0},{opacity:1}],560,3760)
   animate($('#pins'),[{opacity:0},{opacity:1}],510,3900)
   animate($('.foot'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],520,3920,'ease-out').onfinish=finish
  }
  if(!asset){asset=new Image();asset.src='cloud.webp'}
  // Give a cold cache a short head start. Never stall the page on the network.
  Promise.race([asset.decode(),new Promise(resolve=>setTimeout(resolve,850))]).then(fly).catch(finish)
 }
 replay.onclick=()=>play(true)
 skip.onclick=()=>stop?.()
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stop?.()})
 window.addEventListener('hashchange',()=>stop?.())
 window.addEventListener('pagehide',()=>stop?.())
 if(root.classList.contains('arriving'))play(false)
})()

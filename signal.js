// A seeded field of stars, two travelling signals and a shell of light.
function drawSignal(canvas,split){
 const w=canvas.clientWidth,h=canvas.clientHeight,r=h*.312
 const d=Math.min(devicePixelRatio*1.5,2)
 canvas.width=w*d;canvas.height=h*d
 const c=canvas.getContext('2d')
 c.scale(d,d);c.translate(w/2,h/2);c.scale(r,r)
 c.globalCompositeOperation='lighter'
 let seed=7123
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const {PI,sin,cos,abs}=Math
 function glow(x,y,s,col){
   const g=c.createRadialGradient(x,y,0,x,y,s)
   g.addColorStop(0,col);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)
 }
 function point(x,y,s,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,s,0,2*PI);c.fill()
 }
 function line(points,color,size){
   c.strokeStyle=color;c.lineWidth=size;c.beginPath()
   points.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
 }
 glow(0,0,1.62,'#7034ec60')
 for(let side of [-1,1]){
   const mint=split&&side===1
   for(let j=0;j<52;j++){
     const a=j/52,pts=[]
     for(let x=.84;x<w/r/2;x+=.018){
       const t=x-1,amp=.13+.22*sin(t*1.6+.5)**2
       const y=amp*sin(2.65*t+a*2.5+side*1.4)*Math.exp(-.22*t)+.12*(a-.5)
       pts.push([side*x,y])
       if(rand()<.12)point(side*x,y+(rand()-.5)*rand()*.8,rand()*.009,mint?'#67ffc970':'#c197ff66')
     }
     line(pts,mint?'#63ffce28':'#ac7fff28',.004)
   }
 }
 for(let radius of [1.22,1.44]){
   c.strokeStyle='#cbacff29';c.lineWidth=.006
   c.beginPath();c.arc(0,0,radius,0,2*PI);c.stroke()
 }
 for(let i=0;i<120;i++){
   let a=i*PI/60,s=i%10?.026:.075
   line([1.34,1.34+s].map(t=>[cos(a)*t,sin(a)*t]),'#e8dcff55',.006)
 }
 const g=c.createRadialGradient(0,0,0,0,0,1.03)
 ;['#130e32','#241446','#402287','#8951df','#e8ceff','#7135ce00'].forEach((v,i)=>g.addColorStop([0,.56,.84,.958,.986,1][i],v))
 c.globalCompositeOperation='source-over';point(0,0,1.04,g);c.globalCompositeOperation='lighter'
 for(let j=0;j<115;j++){
   let pts=[],a=j/115
   for(let i=0;i<=250;i++){
     let t=i/250*PI*2
     let rad=.81+.12*cos(3*t+a*5)+.065*sin(t*5-a*4)
     pts.push([rad*cos(t),rad*sin(t)])
   }
   line(pts,'#7954f014',.004)
 }
 for(let i=0;i<5300;i++){
   const a=rand()*PI*2,s=i<4000?1-rand()**3:1+rand()**2*.55
   const x=cos(a)*s,y=sin(a)*s
   point(x,y,.001+rand()**4*.009,rand()<.12?'#65ffd9aa':'#e8caff77')
   if(i%113===0){glow(x,y,.086,'#b88dff66');point(x,y,.012,'#fff')}
 }
 for(let [x,y] of [[-.94,-.53],[.94,.77],[.36,-1.16],[-1.3,.63]]){
   glow(x,y,.11,'#45ffdba0');point(x,y,.019,'#92ffde')
 }
 glow(0,0,.62,'#9358ff78')
}
let seed=19
const stars=document.createElement('canvas')
stars.id='stars';stars.setAttribute('aria-hidden','true');document.body.prepend(stars)
function paint(){
 const c=stars.getContext('2d')
 stars.width=innerWidth;stars.height=innerHeight
 for(let i=0;i<innerWidth*innerHeight/620;i++){
   c.fillStyle='rgba(218,205,255,'+Math.random()**3*.75+')'
   const s=Math.random()*1.6
   c.fillRect(Math.random()*innerWidth,Math.random()*innerHeight,s,s)
 }
 const orb=document.querySelector('main canvas')
 if(orb)drawSignal(orb,orb.hasAttribute('data-split'))
}
paint();addEventListener('resize',paint)

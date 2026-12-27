import type {waves} from './sprint.mts'
type Wave=ReturnType<typeof waves>[number]
export type Race={time:number,rows:Wave[],index:number,lane:number,pos:number,hits:number,combo:number,lives:number,flash:string,until:number,shield:boolean,streak:number}
export const colors=['#3bf9ff','#ffdf57','#ff467e']
export function track(canvas:HTMLCanvasElement,r:Race,level:number,cover=false){
 const c=canvas.getContext('2d')!
 const w=canvas.width,h=canvas.height,mid=w/2,hz=h*.31
 const t=r.time
 const point=(x:number,y:number)=>{c.lineTo(x,y)}
 function polygon(points:number[],fill:string,stroke='',line=2){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)point(points[i],points[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
 }
 function circle(x:number,y:number,radius:number,fill:string){
  c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fillStyle=fill;c.fill()
 }
 const gradient=c.createLinearGradient(0,0,0,h)
 const palette=['#7f36ff','#2451db','#b225d6','#0b8494','#e12d83'][level%5]
 gradient.addColorStop(0,'#100938');gradient.addColorStop(.21,palette);gradient.addColorStop(.32,'#fa6aab');gradient.addColorStop(.33,'#382074');gradient.addColorStop(1,'#100e31')
 c.fillStyle=gradient;c.fillRect(0,0,w,h)
 for(let i=0;i<104;i++)circle((i*317.02)%w,(i*i*17.2)%hz,i%3===1?1.8:.9,'#f3ddffcc')
 const sun=hz*.39
 c.save();c.beginPath();c.arc(mid,hz*.7,sun,0,Math.PI*2);c.clip()
 const sky=c.createLinearGradient(0,hz*.31,0,hz);sky.addColorStop(0,'#ffef93');sky.addColorStop(1,'#ff5486')
 c.fillStyle=sky
 for(let i=0;i<12;i++)c.fillRect(mid-sun,hz*.31+i*sun/6,2*sun,sun/6-(i<5?-1:(i-4)*.75))
 c.restore()
 for(let i=0;i<46;i++){
  const x=w*i/46,bh=(.1+.4*Math.abs(Math.cos(i*Math.PI/46)))*hz*(.4+Math.abs(Math.sin(i*49.5)))
  if(Math.abs(x-mid)<sun*.85)continue
  c.fillStyle='#261556';c.fillRect(x,hz-bh,w/46+1,bh+3)
  c.fillStyle=i%2?'#ad74ff':'#41bfea';c.fillRect(x,hz-bh,2,bh)
  for(let j=1;j<bh/12;j++)if((i+j)%3)c.fillRect(x+5,hz-j*12,4,5)
 }
 const width=(d:number)=>w*(.075+.45*d)
 const y=(d:number)=>hz+(h-hz)*d
 function x(lane:number,d:number){return mid+(lane-1)*width(d)*2/3}
 for(let i=-10;i<=10;i++){
  c.beginPath();point(mid+i*w*.03,hz);point(mid+i*w*.26,h);c.strokeStyle='#9359fa88';c.lineWidth=2;c.stroke()
 }
 for(let i=0;i<16;i++){const d=((i+t*3)%16/16)**2;c.fillStyle='#995aff88';c.fillRect(0,y(d),w,1+2*d)}
 polygon([mid-width(0),hz,mid+width(0),hz,mid+width(1),h,mid-width(1),h],'#151139')
 for(let j=0;j<4;j++){
  const edge=j===0||j===3
  c.beginPath();point(x(j-.5,0),hz);point(x(j-.5,1),h);c.lineWidth=edge?6:2;c.strokeStyle=edge?'#f27bff':'#7362c8';c.stroke()
  if(edge)for(let i=0;i<12;i++){
   const d=((i+t*3)%12/12)**2
   c.fillStyle=i%2?'#47eeff':'#ff9cee';c.fillRect(x(j-.5,d)-4,y(d)-d*43,4+d*7,d*46)
  }
 }
 const hit=.79
 c.fillStyle='#9784fa50';c.fillRect(mid-width(hit),y(hit),width(hit)*2,4)
 for(let i=r.rows.length-1;i>=r.index;i--){
  const row=r.rows[i],delta=row.time-t
  if(delta>2.65)continue
  const d=hit*Math.pow(Math.max(0,1-delta/2.65),1.65)
  const size=w*(.013+d*.065)
  for(let j=0;j<3;j++){
   const kind=j===row.lane?row.target:j===row.hazard?2:row.third
   if(kind<0)continue
   const px=x(j,d),py=y(d)-size*.58
   c.save();c.translate(px,py);c.scale(size,size)
   circle(0,0,1.12,colors[kind]+"26")
   if(kind===0){
    polygon([0,-1,.82,0,0,1,-.82,0],'#04bbf3','#aeffff',.11)
    polygon([0,-.96,.28,0,-.8,0],'#8fffff')
    polygon([.28,0,0,1,-.8,0],'#0763c6')
   }else if(kind===1){
    c.lineWidth=.33;c.strokeStyle=colors[1];c.beginPath();c.arc(0,0,.72,0,7);c.stroke()
   }else{
    polygon([-.64,-.86,.64,-.86,.93,-.54,.93,.54,.64,.86,-.64,.86,-.93,.54,-.93,-.54],'#a31851','#ff6995',.12)
    c.beginPath();point(-.39,-.39);point(.39,.39);c.moveTo(.39,-.39);point(-.39,.39);c.strokeStyle='white';c.lineWidth=.16;c.stroke()
   }
   c.restore()
  }
 }
 const px=x(r.pos,hit),py=y(hit),size=Math.min(w*.097,h*.128)
 c.save();c.translate(px,py);c.scale(size,size)
 if(r.shield)circle(0,0,1.28,'#55faff55')
 c.shadowBlur=0
 for(const offset of [-.48,.48])polygon([offset-.14,.24,offset+.14,.24,offset,.94+.18*Math.sin(t*32)],'#79ffff')
 c.shadowBlur=0
 polygon([0,-1.25,.98,.54,.23,.31,0,.56,-.23,.31,-.98,.54],'#eae7ff','#1c1453',.05)
 polygon([0,-1.25,.23,.31,.98,.54],'#aa86ff')
 polygon([0,-.78,.31,.23,0,.56,-.31,.23],'#7044f3')
 polygon([0,-.56,.17,-.02,-.17,-.02],'#5efbff')
 for(const sign of [-1,1])polygon([sign*.49,-.04,sign*.98,.54,sign*.56,.26],'#ff5587')
 c.restore()
 if(r.until>t&&!cover){
  c.textAlign='center';c.font='bold '+Math.round(w*.049)+'px system-ui';c.fillStyle='#fff';c.shadowBlur=0;c.shadowColor='#13072f'
  c.fillText(r.flash,mid,h*.52-(.55-r.until+t)*45);c.shadowBlur=0
 }
}

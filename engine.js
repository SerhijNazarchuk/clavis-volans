(function(root){
const Catalog=typeof module!=='undefined'?require('./catalog.js'):root.Catalog;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
class Engine{
 constructor(stage=1,random=Math.random,route=-1){this.route=route;this.random=random;this.reset(stage)}
 reset(stage){this.stage=stage;this.time=0;this.lock=0;this.caught=0;this.done=false;this.challenge=Catalog.build(stage,this.random,this.route);this.keys=Array.from({length:[8,12,16][stage-1]},(_,i)=>({id:i,x:.12+this.random()*.76,y:.12+this.random()*.76,angle:this.random()*Math.PI*2,speed:.07+this.random()*.045,phase:this.random()*6.28,...this.challenge.keys[i],scale:1}));this.target=this.challenge.target;this.pointer=null}
 step(dt,w,h){if(this.done||w<=0||h<=0)return;dt=clamp(dt,0,.05);this.time+=dt;const aspect=Math.min(w,h);const margin=Math.min(38,aspect*.24);for(const k of this.keys){k.angle+=Math.sin(this.time* (this.stage*.8)+k.phase)*dt*(.8+this.stage*.5);if(this.stage===3&&this.pointer){let dx=k.x*w-this.pointer.x,dy=k.y*h-this.pointer.y;if(Math.hypot(dx,dy)<70&&Math.hypot(dx,dy)>5)k.angle+=Math.sin(Math.atan2(dy,dx)-k.angle)*dt*3;}const speed=(k.id===this.target&&this.time>=90&&this.time<105?.45:1)*k.speed*aspect*(1+this.stage*.22)*(1+.22*Math.sin(this.time*2+k.phase))*(k.id===this.target&&this.caught===1?1.45:1);k.x+=Math.cos(k.angle)*speed*dt/w;k.y+=Math.sin(k.angle)*speed*dt/h;let mx=margin/w,my=margin/h;if(k.x<mx||k.x>1-mx){k.angle=Math.PI-k.angle;k.x=clamp(k.x,mx,1-mx)}if(k.y<my||k.y>1-my){k.angle=-k.angle;k.y=clamp(k.y,my,1-my)}k.scale=.85+.15*Math.sin(this.time*1.3+k.phase)}}
 catch(id){if(this.done||this.time<this.lock||!this.keys.some(k=>k.id===id))return 'ignored';if(id!==this.target){this.lock=this.time+2;return 'wrong'}this.caught++;if(this.stage===3&&this.caught===1){const k=this.keys[id];k.angle+=Math.PI;return 'escaped'}this.done=true;return 'success'}
 hit(x,y,w,h,touch=false){let best=null,dist=Infinity;for(const k of this.keys){let d=Math.hypot(x-k.x*w,y-k.y*h);if(d<Math.max(touch?32:24,(touch?36:30)*k.scale)&&d<dist){best=k;dist=d}}return best?this.catch(best.id):'miss'}
}
if(typeof module!=='undefined')module.exports=Engine;else root.Engine=Engine;
})(globalThis);

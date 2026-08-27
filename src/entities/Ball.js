import { clamp, dist, normalize } from '../core/utils.js';
export class Ball {
  constructor(x,y){this.x=x;this.y=y;this.vx=0;this.vy=0;this.radius=12;this.owner=null;this.thrower=null;this.flight=0;this.pickupLock=0;this.trail=[];}
  get free(){return !this.owner;}
  update(dt, arena, players, events){
    if(this.owner){this.x=this.owner.x+Math.cos(this.owner.angle)*29;this.y=this.owner.y+Math.sin(this.owner.angle)*29;return;}
    this.x+=this.vx*dt;this.y+=this.vy*dt;this.vx*=Math.pow(.18,dt);this.vy*=Math.pow(.18,dt);this.flight-=dt;this.pickupLock=Math.max(0,this.pickupLock-dt);
    this.trail.unshift({x:this.x,y:this.y,a:1});if(this.trail.length>16)this.trail.length=16;this.trail.forEach(p=>p.a-=dt*3.5);
    if(this.x<this.radius||this.x>arena.width-this.radius){this.x=clamp(this.x,this.radius,arena.width-this.radius);this.vx*=-.72;events.push({type:'bounce'});} if(this.y<this.radius||this.y>arena.height-this.radius){this.y=clamp(this.y,this.radius,arena.height-this.radius);this.vy*=-.72;events.push({type:'bounce'});}
    // A resting ball has solid presence, so players cannot visually pass through it.
    if(this.flight<=0) for(const p of players){if(!p.alive)continue;const gap=p.radius+this.radius;const d=dist(this,p);if(d>=gap)continue;if(this.pick(p,gap+8))return;const direction=d>0?normalize(this.x-p.x,this.y-p.y):{x:1,y:0};this.x=p.x+direction.x*gap;this.y=p.y+direction.y*gap;this.vx+=direction.x*42;this.vy+=direction.y*42;}
    if(this.flight>0) for(const p of players){if(!p.alive||p===this.thrower||p.invulnerable>0||dist(this,p)>p.radius+this.radius)continue;if(p.catchTime>0){this.owner=p;p.hasBall=true;this.thrower=null;this.vx=this.vy=0;events.push({type:'catch',player:p});break;}p.alive=false;events.push({type:'hit',player:p,thrower:this.thrower});this.thrower=null;this.flight=0;this.vx*=.25;this.vy*=.25;break;}
  }
  pick(player, maxDistance = 48){if(this.owner||dist(this,player)>maxDistance||(player===this.thrower&&this.pickupLock>0))return false;this.owner=player;player.hasBall=true;return true;}
  throw(player, power){this.owner=null;player.hasBall=false;player.pickupRequest=0;this.thrower=player;this.flight=.42+power*.38;this.pickupLock=.35;const force=(480+power*650)*(.72+player.attr.arm/300);this.vx=Math.cos(player.angle)*force;this.vy=Math.sin(player.angle)*force;}
  draw(ctx){for(const p of this.trail){if(!p||p.a<=0)continue;ctx.fillStyle=`rgba(255,112,35,${p.a*.4})`;ctx.beginPath();ctx.arc(p.x,p.y,this.radius*p.a,0,Math.PI*2);ctx.fill();}ctx.shadowColor='#ff4e1c';ctx.shadowBlur=20;ctx.fillStyle='#ff6a2b';ctx.beginPath();ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffe45c';ctx.beginPath();ctx.arc(this.x-3,this.y-3,4,0,Math.PI*2);ctx.fill();}
}

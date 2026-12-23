
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),PI=Math.PI,TAU=2*PI,
ink='#0a0b20',white='#fff3d1',gold='#ffd275',red='#ff6578',mint='#60eddd',dim='#b0b4d1'
let t=0,seed=9
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(x,y,w,h,f){
 for(let i=-h;i<=h;i++){let a=Math.round(w*Math.sqrt(1-i*i/(h+.22)**2));rect(x-a,y+i,2*a+1,1,f)}
}
function star(x,y,s,f=white){rect(x-s,y,2*s+1,1,f);rect(x,y-s,1,2*s+1,f);if(s>=3)rect(x-1,y-1,3,3,f)}
const glyph={}
'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?+-.'.split('').forEach((l,i)=>glyph[l]=[
'0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f','1f10101e101010','0f10101711110f','1111111f111111','0e04040404040e','0702020212120c','11121418141211','1010101010101f','111b1515111111','11191915131311','0e11111111110e','1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404','1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f',
'0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e','04040404040004','0e110102040004','0004041f040400','0000001f000000','00000000000606'][i].match(/../g).map(a=>parseInt(a,16)))
function label(str,x,y,s=1,f=white,edge=1){
 str=String(str);x-=((str.length*6-1)*s)>>1
 for(let k=edge;k>=0;k--)
 for(let l=0;l<str.length;l++)glyph[str[l]]?.forEach((row,i)=>{
 for(let j=0;j<5;j++)if(row&(16>>j))rect(x+(6*l+j)*s-k,y+i*s-k,s+2*k,s+3*k,k?ink:f)
 })
}
const heroes=[
 ['RUE','#ff525a','Triple spark','Firestorm','A fan of three bolts','Rain fire on all foes'],
 ['KIT','#55efc7','Needles','Second wind','Rapid close fire','Restore three hearts'],
 ['VALE','#79bdff','Ice lance','Still time','Pierce enemy lines','Freeze foes for 4s'],
 ['MOTH','#db8eff','Homing wisps','Veil','Shots chase targets','Invincible for 4s'],
 ['BRASS','#ffb448','Cannon','Shockwave','Explosive shells','Blast nearby foes'],
 ['PIP','#ecfa88','Longbow','Overdrive','Long range arrows','Double speed fire']
]
const places=[
 ['Lantern Row','#16205a','#41999d','#ffc382','The gatekeeper'],
 ['Glass Gardens','#251952','#994887','#ff9878','The thorn queen'],
 ['Salt Works','#091f3d','#34778e','#84f5ee','The drowned duke'],
 ['Ash Library','#361634','#be504b','#ffca70','The archivist'],
 ['Crown Spire','#170f37','#5547a0','#ffebaa','The bellmaker']
]
const chapters=[
 ['RUE','The clock struck thirteen. Every door swung open. Everyone vanished. Even Mum.','Six of us were out delivering letters. Why did the bell spare us?'],
 ['KIT','The gatekeeper had my name sewn into his coat. In my own handwriting.','I found an envelope on the high roofs. Look for gold wings above the street.'],
 ['VALE','I froze a drop of rain. There was a whole street inside it. I saw people waving.','The town is folded into the clock. The bellmaker must know why.'],
 ['MOTH','We found the evacuation orders. A black tide was coming to swallow the city.','Someone hid everyone in a single second. We were sent out to bring them back.'],
 ['BRASS','The sea is calm now. The bellmaker has spent years guarding that second.','He thinks the tide is still coming. We need to get past him and ring the hour.']
]
const letters=[
 ['A note from Mum','Rue, you asked how to call us home. Start with the sound that wakes the day.'],
 ['A stained score','The morning bell is SUN. Play it first. Every note must be different.'],
 ['A sailor’s log','The sea answers last. Never end the call with MOON.'],
 ['A child’s rhyme','Between the dawn and rolling foam, the silver MOON will guide us home.'],
 ['The last order','The three bells release the city. Without all five seals, a new keeper must stay.']
]
const upgrades=[
 ['Ember','Shot power +30%'],['Clockwork','Fire rate +25%'],['Oak','Max hearts +2'],
 ['Gale','Move faster and dash more'],['Echo','Power recharge +25%'],['Mercy','Heal after each battle']
]
let audio,sound=true,beat=0
function tone(hz,d=.2,v=.045,type='triangle',end=hz){
 if(!audio||!sound)return
 let a=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,a+d)
 g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g).connect(audio.destination);o.start();o.stop(a+d)
}
function bell(n=0){let f=[392,493.88,587.33][n];tone(f,1.7,.13);tone(f*2.01,.85,.045,'sine')}
function music(){
 if(!sound||!audio||blocked()||platformMuted)return
 let notes=[146.83,220,293.66,329.63,349.23,440,523.25,587.33]
 let n=[0,2,5,4,1,3,5,7,0,2,4,6,1,3,2,1][beat%16]
 tone(notes[n]*(area===3?.89:1),.65,.026,'sine')
 if(beat%4===0)tone(notes[[0,1,4,3][(beat/4)%4]]/2,1.4,.047)
 beat++
}
setInterval(music,335)
function text(str,x,y,size=9,f=white,align='center'){
 c.font='bold '+size+'px "DejaVu Sans",sans-serif';c.textAlign=align;c.textBaseline='middle'
 c.fillStyle=f;c.fillText(str,x,y)
}
function wrap(s,x,y,w,size=10,f=white){
 c.font='bold '+size+'px "DejaVu Sans",sans-serif'
 let line=''
 for(let a of s.split(' ')){
 if(c.measureText(line+a).width>w){text(line.trim(),x,y,size,f);line='';y+=size+4}
 line+=a+' '
 }
 text(line.trim(),x,y,size,f)
}
function line(x,y,a,b,f,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=f;c.lineWidth=w;c.stroke()
}
function ring(x,y,r,f,w=1){
 c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=f;c.lineWidth=w;c.stroke()
}
function glow(x,y,r,f){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,'transparent')
 rect(x-r,y-r,r*2,r*2,g)
}
let area=0,cam=0,mode='title',touch=navigator.maxTouchPoints>0
function tower(x,y,w,f,light){
 rect(x-w,y,2*w,230,f)
 for(let a=0;a<w;a++)rect(x-a,y-w*3+a*3,a*2+1,4,f)
 rect(x,y-w*3-8,1,12,f);rect(x-2,y-w*3-5,5,1,f)
 rect(x-w-2,y,2*w+4,3,f)
 for(let a=-w+2;a<w-1;a+=5)for(let b=5;b<115;b+=9)if(rand()<.42)rect(x+a,y+b,2,4,light)
}
function sky(title=false){
 seed=135
 let [,top,mid,sun]=places[area],g=c.createLinearGradient(0,0,0,206)
 g.addColorStop(0,top);g.addColorStop(.76,mid);g.addColorStop(1,sun)
 rect(0,0,480,270,g)
 for(let a=0;a<85;a++)star(rand()*480,rand()*150,+(Math.sin(t*1.7+a)>.65),white)
 let x=title?240:360-cam*.13,y=title?106:88,r=title?86:47
 glow(x,y,r*1.7,sun+'88');oval(x,y,r,r,sun);oval(x,y,r-4,r-4,top)
 oval(x,y,r-8,r-8,sun);oval(x,y,r-10,r-10,mid)
 oval(x,y,r-14,r-14,top)
 for(let a=0;a<60;a++){
 let u=Math.sin(a*TAU/60),v=Math.cos(a*TAU/60),l=a%5?3:10
 line(x+u*(r-6),y+v*(r-6),x+u*(r-6-l),y+v*(r-6-l),sun,a%5?1:3)
 }
 for(let [a,d] of [[t*.04,r*.7],[-1.08,r*.45]])line(x,y,x+Math.sin(a)*d,y-Math.cos(a)*d,sun,3)
 oval(x,y,5,5,sun)
 for(let j=0;j<38;j++){
 let a=(rand()*660+t*3)%660-150,b=rand()*121+52
 rect(a,b,rand()*95+17,rand()*4+1,'#ffe5be20')
 }
 for(let layer=0;layer<3;layer++){
 let f=[top+'88',top,'#10132e'][layer]
 for(let i=0;i<24;i++){
 let a=(i*31+800-cam*(.07+layer*.14))%744-115,b=rand()*54+130+layer*20
 if(title&&Math.abs(a-240)<124)b+=40
 if(i%3===0)tower(a,b-25,7+Math.floor(rand()*6),f,sun+'aa')
 rect(a-14,b,32,160,f)
 for(let j=0;j<10;j++)rect(a+rand()*27-11,b+rand()*66,2,3,sun+'77')
 }
 }
 if(area===1){
 for(let a=0;a<15;a++){
 let u=a*34+6,h=rand()*40+135
 rect(u,h,4,70,ink)
 for(let j=0;j<9;j++)oval(u+rand()*32-16,h+rand()*16-8,9,8,j%3?'#61336b':'#b24b83')
 }
 }
 if(area===2){
 for(let i=0;i<9;i++){
 let a=i*62-15,b=175+Math.sin(t+i)*4
 rect(a,b-58,2,58,ink)
 for(let j=0;j<39;j++)rect(a+3,b-51+j,j*.8+2,1,'#285065')
 for(let j=0;j<9;j++)rect(a-16+j,b+j,53-2*j,1,ink)
 }
 for(let j=0;j<43;j++)rect(rand()*480,188+rand()*32,rand()*21,1,'#71cdcdaa')
 }
 if(area===3){
 for(let i=0;i<8;i++){
 let a=i*77-23,b=119+rand()*50
 rect(a,b,32,112,ink)
 for(let j=0;j<8;j++){rect(a-2,b+j*12,36,2,'#50304e')
 for(let n=0;n<6;n++)rect(a+2+n*5,b+3+j*12,4,8,n%2?'#842e43':'#50243b')}
 }
 }
 if(area===4)for(let x of [38,151,367,461]){
 let y=75+49*Math.sin(x)
 for(let a=0;a<y;a+=6)ring(x,a,3,ink,2)
 oval(x,y,13,15,ink);rect(x-13,y,27,12,ink);rect(x-16,y+12,33,4,ink);rect(x-7,y+17,15,2,gold)
 }
 for(let i=0;i<38;i++){
 let x=(i*117+t*10)%500-10,y=233-(i*43+t*12)%170
 star(x,y,i%4?0:1,sun)
 }
}
function drawBridge(x,y,w,base=false){
 rect(x,y,w,base?66:9,ink);rect(x,y,w,2,'#e7b890');rect(x,y+2,w,3,'#815573')
 for(let a=0;a<w-2;a+=14){
 rect(x+a,y+2,2,3,'#422950');rect(x+a,y+6,12,1,'#493351')
 if(base){rect(x+a,y+11,10,4,'#17132c');rect(x+a-6,y+17,12,4,'#17132c')}
 }
 if(base)for(let a=x+25;a<x+w;a+=80){
 rect(a-3,y+9,6,47,'#251c38');rect(a-8,y+9,16,6,'#412543')
 rect(a-1,y+15,2,29,'#56344c')
 }
}
function lamp(x,y){
 rect(x-2,y-42,4,42,ink);rect(x-6,y-51,12,15,ink)
 rect(x-4,y-49,8,10,gold);rect(x-1,y-48,2,8,white)
 rect(x-8,y-52,16,2,ink);rect(x-3,y-55,6,3,ink);rect(x,y-59,1,6,ink)
 glow(x,y-44,27,'#ffae4799')
}
function courier(x,y,id,s=1,d=1,run=false){
 let f=heroes[id][1],a=run?Math.round(Math.sin(t*18)*2):0
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(s*d,s)
 for(let n of [-1,1]){
 rect(n*4-2,-7,4,7-Math.max(0,a*n),ink);rect(n*4-2,-2-Math.max(0,a*n),5,1,f)
 }
 c.translate(0,run?-Math.abs(a):Math.round(Math.sin(t*3+id)))
 for(let k=0;k<13;k++)rect(-5-k,-14+Math.sin(k*.4+t*6)*1.5+k*.24,2,k>10?2:4,f)
 rect(-7,-14,14,10,ink);rect(-9,-8,18,4,ink);rect(-6,-6,12,1,f)
 rect(-2,-13,4,6,'#443657');rect(0,-12,1,4,gold)
 rect(-9,-25,18,11,ink);rect(-7,-28,14,15,ink);rect(-5,-29,10,2,ink)
 rect(-7,-25,14,9,f);rect(-5,-27,10,3,f);rect(-8,-22,17,6,f)
 rect(-5,-22,13,7,ink);rect(-3,-23,8,2,ink)
 rect(-2,-21,2,4,white);rect(5,-21,2,4,white)
 rect(-7,-15,15,2,f);rect(-3,-15,3,2,white)
 if(id===0){for(let i=0;i<6;i++){rect(-8,-31+i,i+1,1,f);rect(8-i,-31+i,i+1,1,f)}rect(-6,-26,6,1,white)}
 if(id===1){for(let i=0;i<2;i++){rect(i*9-6,-35+i*3,4,10,ink);rect(i*9-5,-34+i*3,2,9,f)}rect(-8,-24,16,2,white)}
 if(id===2){for(let i=0;i<10;i++)rect(-1-i,-36+i,2*i+1,1,ink);rect(-12,-26,24,2,f);rect(-6,-29,13,2,f);star(1,-29,2,white)}
 if(id===3){for(let k of [-1,1]){oval(8*k,-27,4,6,ink);oval(8*k,-27,3,4,f);rect(8*k,-29,1,5,white)}star(1,-25,2)}
 if(id===4){rect(-10,-26,20,4,ink);rect(-9,-25,18,2,gold);rect(-9,-22,3,8,f);rect(1,-27,2,12,f);rect(-3,-32,4,5,red)}
 if(id===5){rect(-10,-25,20,3,ink);rect(-9,-26,18,2,f);for(let i=0;i<7;i++)rect(-10+i,-34+i,3,4,white)}
 rect(7,-12,5,4,ink);rect(9,-11,3,2,gold)
 if(id===4){rect(10,-15,11,7,ink);rect(18,-15,2,7,f)}
 else if(id===5){for(let i=-8;i<=8;i++)rect(15-Math.abs(i)*.6,-10+i,2,1,f);rect(10,-18,1,17,white)}
 else{rect(11,-13,2,7,ink);rect(12,-12,6,2,f);star(17,-11,2,white)}
 c.restore()
}
function fiend(e){
 let {x,y,kind:k,boss}=e,f=e.hit>0?white:k===1?'#f178fc':k===2?'#ff9863':red
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(boss?2:1, boss?2:1)
 if(boss){
 if(area===0){rect(-15,-24,30,4,'#924243');rect(-12,-26,24,3,gold)}
 if(area===1)for(let d of [-1,1])for(let i=0;i<4;i++)oval(d*(14+i*2),-23+i*4,3,6,'#f257aa')
 if(area===2)for(let i=-2;i<=2;i++)for(let j=0;j<11;j++)rect(i*4+Math.sin(t*5+j*.35)*2,-10+j,2,2,mint)
 if(area===3)for(let i of [-1,1]){rect(i*19-3,-14,7,10,red);rect(i*19-2,-13,5,7,white)}
 if(area===4)for(let i of [-1,1])for(let j=0;j<4;j++)rect(i*(19+j*3),-30+j*4,3,18-j*3,gold)
 ring(0,-18,20,gold);ring(0,-18,23,gold);for(let j=-2;j<=2;j++)rect(j*5-1,-37+Math.abs(j)*2,3,9,gold)}
 for(let d of [-1,1]){
 for(let i=0;i<9;i++)rect(d*(6+i),-18-i,2,8-i,ink)
 if(k===1||boss)for(let i=0;i<12;i++)rect(d*(8+i),-14-i*(.55+Math.sin(8*t)*.5),2,12-i,ink)
 }
 oval(0,-12,10,11,ink)
 for(let i=-2;i<=2;i++)rect(i*4-1,-9,3,8+Math.sin(t*7+i)*2,ink)
 rect(-7,-18,14,9,'#482346');rect(-7,-17,14,6,ink)
 for(let d of [-1,1]){rect(d*4-2,-15,4,3,f);rect(d*5-1,-16,3,2,f)}
 star(0,-6,2,f);if(k===2)rect(-9,-20,18,3,f)
 if(e.warn>0){star(0,-28,4,red);glow(0,-26,13,'#ff3344aa')}
 c.restore()
 if(!boss&&e.hp<e.max){rect(x-10,y-32,20,2,ink);rect(x-10,y-32,20*e.hp/e.max,2,f)}
}
let p,room=0,selected=0,up=[0,0,0,0,0,0],found=[],enemies=[],shots=[],fx=[],platforms=[],keys={},pointers={},buttons=[],hover='',progress=null,previous='title'
let active=false,clear=false,wave=0,freeze=0,veil=0,rush=0,cast=0,shake=0,notice='',timer=0,sequence=[],choice=[],fromLetter='play',saved=true
const floor=222,span=480,saveKey='bellbound_v1'
let storageQueue = Promise.resolve()
function storeProgress(){
 const values = [JSON.stringify(progress), sound ? '0' : '1']
 storageQueue = storageQueue.then(() => bridge.storage.set([saveKey,'muted'], values))
   .then(() => {saved=true}).catch(() => {saved=false})
}
const maxhp=()=>8+up[2]*2
function save(){
 progress={area,room,selected,up:[...up],found:[...found],hp:p.hp}
 storeProgress()
}
function load(){
 let q=progress
 area=q.area;room=q.room;selected=q.selected;up=[...q.up];found=[...q.found]
 setup(q.hp);mode=room===0?'story':'play'
}
function begin(){
 area=room=0;found=[];up=up.map(()=>0);setup(maxhp());save();mode='story'
}
function setup(hp){
 cam=room*span
 p={x:cam+32,y:floor,v:0,hp:Math.max(4,hp),dir:1,jumps:2,dash:0,cd:0,ifr:0,reload:0,powers:[0,0,0,0,0,0]}
 echo=null;hazards=[];locked=room===0;bellX=cam+174+area*19;active=clear=false;wave=freeze=veil=rush=cast=shake=timer=0
 enemies=[];shots=[];fx=[]
 let alt=(room+area)%2
 platforms=alt?[[76,157,106],[206,101,95],[330,155,89]]:[[58,162,80],[182,133,101],[315,90,101]]
 if(room===2)platforms=[[52,152,104],[309,152,111]]
 platforms=platforms.map(([x,y,w])=>[cam+x,y,w])
}
function say(s){notice=s;timer=1.9}
function burst(x,y,f,n=12){
 for(let i=0;i<n;i++)fx.push({x,y,vx:Math.random()*154-77,vy:Math.random()*137-100,f,life:.18+Math.random()*.33})
}
function enemy(x,k,boss=false){
 let hp=boss?96+area*61:(k===2?12:7)+area*2
 enemies.push({x:cam+x,y:k===1?105:floor,kind:k,hp,max:hp,boss,hit:0,cd:1+Math.random(),warn:0,phase:Math.random()*6,charge:0})
 burst(cam+x,180,red)
}
function summon(){
 active=true;wave++
 if(room===2&&wave===1){enemy(356,area%3,true);say(places[area][4]);bell(0);return}
 let n=2+Math.floor((area+room+wave-1)/3)
 for(let i=0;i<n;i++){
 let a=[375,270,96,420,165][i]
 if(Math.abs(cam+a-p.x)<85)a=p.x>cam+240?46+i*28:408-i*30
 enemy(a,(i+area+wave-1)%3)
 }
}
function reward(){
 clear=true;shots=[];hazards=[];bell(2);p.hp=Math.min(maxhp(),p.hp+up[5])
 say(locked?'Stand at the first bell and dash right':'Gate open  •  Move right')
}
function exit(){
 if(room===2&&area===4){mode='lastWord';sequence=[];errorMsg='';return}
 choice=[0,1,2,3,4,5].filter(i=>up[i]<4)
 for(let i=choice.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[choice[i],choice[j]]=[choice[j],choice[i]]}
 choice=choice.slice(0,3);mode='upgrade'
}
function improve(i){
 up[i]++;if(i===2)p.hp+=2
 room++;if(room===3){room=0;area++;mode='story'}else mode='play'
 setup(Math.min(maxhp(),p.hp+(room?1:3)));save();bell(1)
}
function jump(){
 if(p.jumps>0){p.jumps--;p.v=-224;tone(240,.15,.04,'triangle',650);burst(p.x,p.y,white,4)}
}
function dash(){
 if(p.cd>0)return
 if(locked&&Math.abs(p.x-bellX)<19&&p.y>201){p.dir=1;p.x=bellX}
 p.cd=1.15/(1+up[3]*.25);echo={x:p.x,y:p.y,dir:p.dir,id:selected,life:1.7};p.dashDir=p.dir;p.dash=.16;p.ifr=Math.max(p.ifr,.25);p.v=0
 tone(440,.16,.06,'sawtooth',80)
}
function swap(i){
 selected=(i+6)%6;burst(p.x,p.y-13,heroes[selected][1]);tone(520,.15)
 say(heroes[selected][0]+'  •  '+heroes[selected][3])
}
function harm(e,amount){
 if(e.hp<=0)return
 if(e.boss&&!e.second&&e.hp-amount<=e.max*.5){
 e.second=true;e.hp=e.max*.5;e.alarm=.25;shake=3
 burst(e.x,e.y-20,gold,30)
 if(area>0){enemy(e.x>cam+240?65:414,(area+1)%3);say('A shade joins the fight!')}
 return
 }
 e.hp-=amount;e.hit=.1;burst(e.x,e.y-12,heroes[selected][1],3)
 if(e.hp<=0){burst(e.x,e.y-15,gold,22);tone(154,.21,.07,'square',42);shake=2}
}
function power(){
 if(p.powers[selected]>0||cast>0)return
 p.powers[selected]=[14,22,16,16,11,14][selected];cast=1.2
 let f=heroes[selected][1]
 bell(2);burst(p.x,p.y-10,f,42);say(heroes[selected][3]+'!')
 if(selected===0)enemies.forEach(e=>harm(e,10+area*2))
 if(selected===1)p.hp=Math.min(maxhp(),p.hp+3)
 if(selected===2)freeze=4
 if(selected===3)veil=4
 if(selected===4)enemies.forEach(e=>{if(Math.abs(p.x-e.x)<140)harm(e,22+area*3)})
 if(selected===5)rush=6
}
function shoot(x,y,a,v,bad,id,damage){
 shots.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),bad,id,damage,life:bad?5:[.67,.46,1.3,2,1.1,1.5][id],hits:[]})
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function nearest(o){return enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,o)-dist(b,o))[0]}
function fire(){
 let i=selected,e=nearest(p),x=p.x,y=p.y-13
 if(echo&&e)shoot(echo.x,echo.y-13,Math.atan2(e.y-12-echo.y+13,e.x-echo.x),305,false,echo.id,1.5+up[0]*.5)
 if(e&&!keys.right&&!keys.left)p.dir=e.x<x?-1:1
 let a=e?Math.atan2(e.y-(e.boss?25:12)-y,e.x-x):p.dir===1?0:PI
 p.reload=[.39,.105,.52,.32,.62,.43][i]/((rush>0?2:1)*(1+up[1]*.25))
 for(let offset of i===0?[-.2,0,.2]:[0])shoot(x,y,a+offset,[290,360,380,192,231,460][i],false,i,[1.6,1.25,6,4,7.5,5][i]*(1+up[0]*.3))
 tone(420+i*68,.09,.026,'triangle',118)
}
function hurt(){
 if(p.ifr>0||veil>0)return
 p.hp--;p.ifr=1.15;shake=5;burst(p.x,p.y-12,red);tone(168,.35,.07,'sawtooth',39)
 if(p.hp<=0)mode='dead'
}
let echo=null,hazards=[],locked=false,bellX=0
function danger(e){
 let x=Math.max(34,Math.min(446,p.x-cam)),y=p.y-14
 const stripe=(a,b,w,h)=>hazards.push({x:cam+a,y:b,w,h,time:1.05})
 if(area===0)stripe(0,197,480,25)
 if(area===1)for(let i=-2;i<=2;i++)stripe(x+i*98-15,139,30,83)
 if(area===2)stripe(0,y-16,480,32)
 if(area===3)for(let i=-1;i<=1;i++)stripe(x+i*124-26,32,52,190)
 if(area===4){stripe(x-31,32,62,190);stripe(0,y-12,480,24)}
 tone(150,.45,.035,'triangle',510)
}
function step(dt){
 let left=keys.left,right=keys.right,m=+!!right- +!!left
 for(let a of ['dash','cd','ifr','reload'])p[a]-=dt
 for(let i=0;i<6;i++)p.powers[i]=Math.max(0,p.powers[i]-dt*(1+up[4]*.25))
 timer-=dt;freeze-=dt;veil-=dt;rush-=dt;cast-=dt;shake=Math.max(0,shake-dt*17)
 if(m)p.dir=m
 p.run=m&&p.jumps===2
 let y=p.y
 if(p.dash>0){p.x+=p.dashDir*dt*430;burst(p.x,p.y-12,mint,1)}
 else{
 p.x+=m*dt*(114+up[3]*14);p.v+=dt*580;p.y+=p.v*dt
 let ground=floor
 for(let [a,b,w] of platforms)if(p.x>=a-4&&p.x<=a+w+4&&y<=b&&p.v>=0)ground=Math.min(b,ground)
 if(p.y>=ground){p.y=ground;p.v=0;p.jumps=2}
 }
 p.x=Math.max(cam+12,Math.min(cam+466,p.x))
 if(!active&&p.x>cam+78)summon()
 if(keys.fire&&p.reload<=0)fire()
 if(echo&&(echo.life-=dt)<=0)echo=null
 if(locked&&echo&&Math.abs(echo.x-bellX)<19&&echo.y>201&&Math.abs(p.x-bellX-68)<19&&p.y>201){
 locked=false;bell(2);burst(p.x,p.y-14,gold,24);say(clear?'Gate open  •  Move right':'The bells sing together!')
 }
 if(freeze<=0)for(let a of hazards){
 a.time-=dt
 if(a.time<=0&&p.x>a.x&&p.x<a.x+a.w&&p.y-12>a.y&&p.y-12<a.y+a.h)hurt()
 }
 hazards=hazards.filter(a=>a.time>-.28)
 for(let e of enemies){
 if(e.hp<=0)continue
 let dx=p.x-e.x,d=Math.sign(dx),k=e.kind
 e.hit-=dt
 if(freeze<=0){
 e.phase+=dt;e.cd-=dt
 if(e.boss){
 e.alarm=(e.alarm??1.4)-dt
 if(e.alarm<=0){danger(e);e.alarm=e.hp<e.max*.5?2.35:3.25}
 }
 if(k===1){e.y=113+25*Math.sin(e.phase*2);e.x+=d*dt*(Math.abs(dx)>105?38:-19)}
 if(k!==1&&e.warn<=0&&Math.abs(dx)>(k===2?115:6))e.x+=d*dt*(k===0?32+area*5:21)
 if(e.charge>0){e.charge-=dt;e.x+=e.dir*dt*248}
 if(e.cd<=0&&e.warn<=0){
 e.warn=.55;e.dir=d;e.aim=Math.atan2(p.y-12-(e.y-(e.boss?25:12)),dx)
 }
 if(e.warn>0&&(e.warn-=dt)<=0){
 if(k===0)e.charge=.41
 if(k!==0||e.boss){
 let n=e.boss?e.hp<e.max*.5?3:2:k===2?1:0
 for(let j=-n;j<=n;j++)shoot(e.x,e.y-(e.boss?25:12),e.aim+j*.28,81+area*9,true,0,1)
 }
 e.cd=(e.boss?1.12:2.2)-area*.1
 }
 e.x=Math.max(cam+18,Math.min(cam+455,e.x))
 if(Math.abs(e.x-p.x)<(e.boss?23:14)&&Math.abs(e.y-(e.boss?23:12)-p.y+12)<(e.boss?28:18))hurt()
 }
 }
 for(let b of shots){
 if(b.bad&&freeze>0)continue
 if(!b.bad&&b.id===3){
 let e=nearest(b)
 if(e){let a=Math.atan2(e.y-(e.boss?25:12)-b.y,e.x-b.x);b.vx=Math.cos(a)*192;b.vy=Math.sin(a)*192}
 }
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt
 if(b.bad){if(Math.hypot(p.x-b.x,p.y-12-b.y)<11){hurt();b.life=0}}
 else for(let e of enemies){
 if(b.hits.includes(e)||e.hp<=0||Math.hypot(e.x-b.x,e.y-(e.boss?25:12)-b.y)>(e.boss?23:13))continue
 b.hits.push(e);harm(e,b.damage)
 if(b.id===4){burst(b.x,b.y,gold,16);for(let a of enemies)if(a!==e&&dist(e,a)<73)harm(a,b.damage*.7)}
 if(b.id!==2){b.life=0;break}
 }
 }
 shots=shots.filter(b=>b.life>0&&b.x>cam&&b.x<cam+480&&b.y>0&&b.y<230)
 enemies=enemies.filter(e=>e.hp>0)
 for(let f of fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=200*dt}
 fx=fx.filter(f=>f.life>0)
 if(mode!=='play')return
 if(active&&!clear&&!enemies.length){
 if(room===1&&wave===1)summon();else reward()
 }
 if(room===1&&!found.includes(area)){
 let [a,b,w]=platforms[(area%2)?2:1]
 if(Math.hypot(p.x-a-w/2,p.y-b+3)<24){
 found.push(area);progress.found=[...found];storeProgress()
 bell(1);fromLetter='play';reading=area;mode='letter';return
 }
 }
 if(clear&&!locked&&p.x>cam+440&&p.y>196)exit()
}
function heart(x,y,f){
 rect(x,y,3,2,f);rect(x+4,y,3,2,f);rect(x,y+2,7,2,f);rect(x+1,y+4,5,1,f);rect(x+2,y+5,3,1,f);rect(x+3,y+6,1,1,f)
}
function panel(x,y,w,h,f='#111027'){
 rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,'#986954');rect(x+2,y+2,w-4,h-4,f)
 for(let i of [x+3,x+w-4])for(let j of [y+3,y+h-4])star(i,j,1,gold)
}
function button(id,x,y,w,h,str,primary=false,size=9){
 let on=hover===id||keys[id]
 buttons.push({id,x:x-w/2,y:y-h/2,w,h})
 rect(x-w/2,y-h/2+2,w,h,ink);rect(x-w/2,y-h/2,w,h,primary||on?gold:'#776083')
 rect(x-w/2+1,y-h/2+1,w-2,h-2,on?white:primary?'#f4b654':'#1d1933')
 text(str,x,y+1,size,primary||on?ink:white)
}
function battlefield(){
 sky()
 c.save();c.translate(-cam+Math.round((Math.random()-.5)*shake),0)
 let exitX=cam+453
 for(let a of [cam+12,cam+148,cam+310])lamp(a,floor)
 for(let [x,y,w] of platforms){
 for(let a of [x+5,x+w-6]){rect(a,y,2,floor-y,'#0a0b2066');rect(a-2,y+8,6,6,'#29233d')}
 drawBridge(x,y,w)
 }
 drawBridge(cam,floor,480,true)
 oval(exitX,182,21,22,ink);rect(exitX-21,182,43,40,ink)
 let f=clear&&!locked?gold:'#533953'
 oval(exitX,182,15,16,f);rect(exitX-15,182,31,40,f)
 if(clear&&!locked){glow(exitX,198,43,'#ffd27599');label('GO',exitX,150+Math.sin(t*4)*3,1,gold)}
 else for(let i=-1;i<=1;i++)rect(exitX+i*8,168,3,54,ink)
 if(room===1&&!found.includes(area)){
 let [x,y,w]=platforms[area%2?2:1];x+=w/2;y-=16+Math.sin(t*5)*2
 glow(x,y,25,'#ffbe4299');rect(x-7,y-5,15,10,white);line(x-7,y-5,x,y+1,ink);line(x+7,y-5,x,y+1,ink);rect(x-1,y,3,3,red)
 for(let d of [-1,1])for(let j=0;j<3;j++)rect(x+d*(9+j*2)-1,y-4-j,2,8-2*j,gold)
 }
 if(room===0){
 for(let a of [bellX,bellX+68]){
 let f=locked?gold:mint
 glow(a,207,18,f+'77')
 ring(a,206,15,f)
 oval(a,204,5,6,f);rect(a-5,204,11,6,f);rect(a-7,209,15,2,f);rect(a-1,212,3,2,f)
 rect(a-3,201,2,5,white)
 }
 if(locked&&clear){
 rect(bellX-92,166,254,17,ink)
 text('Stand in the left bell. Face right and dash.',bellX+35,174,10,gold)
 for(let a=0;a<4;a++)line(bellX+22+a*7,206,bellX+25+a*7,206,gold,2)
 }
 }
 c.save();c.beginPath();c.rect(cam,33,480,189);c.clip()
 for(let a of hazards){
 let f=a.time>0?red:gold
 rect(a.x,a.y,a.w,a.h,a.time>0?'#ff394544':'#ff8636bb')
 c.strokeStyle=f;c.strokeRect(a.x,a.y,a.w,a.h)
 let n=a.w>a.h
 for(let j=0;j<(n?a.w:a.h);j+=13){
 let u=(n?a.x+j:a.x+a.w/2),v=(n?a.y+a.h/2:a.y+j)
 star(u,v,a.time>0?1:4,f)
 }
 }
 c.restore()
 if(echo){c.globalAlpha=.48;courier(echo.x,echo.y,echo.id,1,echo.dir);c.globalAlpha=1}
 for(let e of enemies)fiend(e)
 if(veil>0||freeze>0||rush>0)ring(p.x,p.y-14,20,veil>0?'#ea8aff':freeze>0?mint:gold,2)
 if(p.ifr<=0||Math.sin(t*40)>0)courier(p.x,p.y,selected,1,p.dir,p.run)
 for(let b of shots){
 let f=b.bad?red:heroes[b.id][1]
 line(b.x,b.y,b.x-b.vx*.035,b.y-b.vy*.035,f,2)
 oval(b.x,b.y,b.bad?4:3,b.bad?4:3,f);rect(b.x-1,b.y-1,3,3,white)
 }
 for(let a of fx)rect(a.x,a.y,2,2,a.f)
 c.restore()
 rect(0,0,480,33,'#09091ce8')
 label(heroes[selected][0],27,6,1,heroes[selected][1])
 for(let i=0;i<maxhp();i++)heart(7+i%8*10,16+Math.floor(i/8)*8,i<p.hp?red:'#49324b')
 text(places[area][0]+'   •   '+(room+1)+'/3',233,10,10,gold)
 let boss=enemies.find(e=>e.boss)
 if(boss){rect(158,21,150,4,'#54384c');rect(158,21,150*boss.hp/boss.max,4,red)}
 else text('Seals '+found.length+'/5    •    '+(clear?(locked?'Ring both bells':'Gate open'):active?'Defeat the shades':'Move right'),233,24,8)
 button('journal',445,15,58,21,'Journal')
 button('swap',377,15,61,21,'Switch')
 let cd=Math.ceil(Math.max(cast,p.powers[selected]))
 if(touch){
 for(let [id,x,s] of [['left',28,'◀'],['right',80,'▶'],['dash',288,'Dash'],['jump',342,'Jump'],['power',396,cd>0?cd+'s':'Power'],['fire',451,'Fire']])button(id,x,247,48,37,s,id==='fire',id==='left'||id==='right'?14:10)
 }else{
 text('A D   Move    SPACE   Jump ×2    SHIFT   Echo dash    J   Fire    K   Power    Q   Swap',240,237,9)
 text(heroes[selected][3]+'  '+(cd>0?cd+'s':'READY')+'     •     '+(p.cd>0?'Dash charging':'Dash ready')+'     •     P   Journal',240,256,9,gold)
 }
 if(timer>0){rect(135,38,210,17,'#0a0b20e0');text(notice,240,46,9,gold)}
}
let reading=0,back='play',errorMsg=''
function title(){
 sky(true)
 for(let x of [24,456]){tower(x,123,14,ink,'#ffb875');lamp(x<240?54:426,191)}
 drawBridge(0,191,480,true)
 for(let i=0;i<6;i++){
 let x=90+i*60
 glow(x,160,43,heroes[i][1]+'55')
 courier(x,191,i,1.5,i<3?1:-1)
 }
 rect(0,206,480,64,'#09091be6')
 for(let j=0;j<3;j++)label('BELLBOUND',240,57-j*2,7,[ink,'#bf6540',gold][j],j===0?3:0)
 rect(126,114,228,15,'#0a0b20ed')
 label('T H E   1 3 T H   H O U R',240,118,1,white,0)
 if(progress){button('continue',166,229,132,28,'Continue',true,12);button('new',314,229,132,28,'New story',false,11)}
 else button('new',240,229,159,28,'Begin story',true,12)
 text(progress?places[progress.area][0]+'   •   '+progress.found.length+' seals recovered':'Six couriers. One missing city.',240,257,9,dim)
 button('audio',444,16,58,20,sound?'Sound on':'Muted',false,8)
}
function roster(){
 panel(14,9,452,252)
 label(back==='title'?'CHOOSE A COURIER':'SWITCH COURIER',240,22,2,gold)
 text('All six travel together. Switch anytime with Q or 1–6.',240,50,9)
 for(let i=0;i<6;i++){
 let x=96+144*(i%3),y=99+Math.floor(i/3)*85,h=heroes[i],on=selected===i
 button('pick'+i,x,y,138,79,'')
 rect(x-67,y-38,134,76,on?'#433044':'#18172f')
 if(on)rect(x-67,y-38,134,2,h[1])
 courier(x-44,y+7,i)
 label(h[0],x+15,y-26,1,h[1])
 text(h[2],x+15,y-9,9)
 text(h[3],x+15,y+4,8,h[1])
 text(h[4],x,y+17,8);text(h[5],x,y+29,8,dim)
 }
 button('confirm',240,241,126,22,back==='title'?'Start journey':'Return',true)
}
function journal(){
 panel(22,8,436,254)
 label('JOURNAL',240,22,2,gold)
 text('Letters   •   '+found.length+' of 5',122,53,10,mint)
 for(let i=0;i<5;i++)button('read'+i,122,75+i*25,165,21,found.includes(i)?letters[i][0]:'?   '+places[i][0],false,9)
 text('Upgrades',343,53,10,gold)
 upgrades.forEach(([name,desc],i)=>text(name+'  '+up[i]+'/4',342,74+i*20,9,up[i]?white:dim))
 text('Hold fire to aim automatically. Dash leaves a copy that shoots with you.',240,201,9)
 text('Double jump to reach letters in the second room of each district.',240,215,9,dim)
 button('home',86,240,92,23,'Title')
 button('audio',194,240,97,23,sound?'Sound on':'Muted')
 button('resume',346,240,168,23,'Return',true)
}
function story(){
 panel(32,24,416,222)
 label('CHAPTER '+(area+1),240,39,1,gold)
 label(places[area][0].toUpperCase(),240,59,2,white)
 courier(80,151,area,2)
 text(chapters[area][0],277,93,10,heroes[area][1])
 wrap(chapters[area][1],277,111,284,10)
 wrap(chapters[area][2],277,149,290,10,dim)
 text(area===0?'Hold fire to aim. Double jump and dash to dodge.':'Find the winged letter in room two.',240,191,10,gold)
 button('resume',240,221,150,25,'Enter district',true,11)
}
function puzzle(){
 panel(28,21,424,228)
 label('THE LAST TOLL',240,40,2,gold)
 wrap('The bellmaker hands you the cord. “Three notes. Get the order wrong and the clock winds back.”',240,78,368,10)
 text(sequence.map(i=>['SUN','MOON','SEA'][i]).join('   •   ')||'Choose the first note',240,121,12,mint)
 for(let i=0;i<3;i++)button('note'+i,126+i*114,157,98,32,['Sun','Moon','Sea'][i],true,11)
 text(errorMsg||'A wrong note resets the melody.',240,189,9,dim)
 button('journal',168,222,120,24,'Check letters')
 button('reset',312,222,120,24,'Reset tune')
}
function draw(){
 buttons=[]
 if(mode==='title'){title();return}
 if(mode==='play'){battlefield();return}
 sky(true);rect(0,0,480,270,'#08091a88')
 if(mode==='confirmNew'){
 panel(49,78,382,114)
 text('Starting a new journey replaces your checkpoint.',240,110,11)
 button('home',169,155,116,25,'Cancel')
 button('replace',311,155,116,25,'New story',true)
 }
 if(mode==='roster')roster()
 if(mode==='journal')journal()
 if(mode==='story')story()
 if(mode==='lastWord'){
 panel(30,21,420,228)
 label('PIP',240,39,2,heroes[5][1])
 courier(240,119,5,2)
 wrap('“Listen.” Pip holds a seashell to the keeper’s ear. He waits for the roar of the black tide. Instead he hears gulls. Then, for the first time in years, he lets go of the rope.',240,142,360,10)
 button('bells',240,218,155,25,'Take the rope',true)
 }
 if(mode==='puzzle')puzzle()
 if(mode==='letter'){
 panel(54,40,372,190,'#2a1d31')
 text('SEAL  '+(reading+1)+'   •   '+places[reading][0],240,65,9,gold)
 text(letters[reading][0],240,93,15)
 wrap(letters[reading][1],240,127,290,11)
 button('close',240,202,116,24,'Fold letter',true)
 }
 if(mode==='upgrade'){
 panel(16,20,448,230);label('CHOOSE A RELIC',240,39,2,gold)
 text('Applies to every courier for the rest of this journey.',240,74,10)
 choice.forEach((i,j)=>{
 let x=102+j*138
 button('up'+i,x,151,129,112,'')
 rect(x-63,97,126,108,'#1d1933')
 let f=heroes[i][1]
 glow(x,124,27,f+'77');ring(x,124,15,f);star(x,124,8,f);star(x,124,3)
 label(upgrades[i][0].toUpperCase(),x,150,1,f)
 wrap(upgrades[i][1],x,167,114,8)
 text('Level '+(up[i]+1),x,195,8,gold)
 })
 text(saved?'Progress saves after your choice.':'Storage unavailable. Keep this tab open to continue.',240,228,9,dim)
 }
 if(mode==='dead'||mode==='end'){
 let win=mode==='end',full=found.length===5
 panel(24,19,432,229)
 label(win?full?'THE CITY WAKES':'THE NEW KEEPER':'TIME FRACTURED',240,40,2,gold)
 courier(240,110,selected)
 wrap(win?full?'All five seals shine. A thousand doors open. Mum pulls Rue into a hug as the old keeper steps into daylight. For the first time in years, the clock strikes only twelve.':heroes[selected][0]+' stays to hold the clock open. The others lead the city home. Each night a light in the tower blinks five times. Five seals could have set the keeper free.':'The last few seconds unravel. Your crew pulls you back to the entrance with your relics and letters intact.',240,131,378,10)
 text(win?'Ending '+(full?2:1)+' of 2    •    '+found.length+'/5 seals':places[area][0]+'    •    Room '+(room+1),240,194,9,mint)
 if(!win)button('retry',167,222,122,24,'Retry room',true)
 button('home',win?240:313,222,122,24,'Title',win)
 }
}
function act(id){
 if(blocked())return
 if(!id)return
 if(id==='audio'){sound=!sound;storeProgress();syncAudio();tone(660);return}
 if(id==='bells'){mode='puzzle';return}
 if(id==='home'){mode='title';area=0;return}
 if(mode==='title'){
 if(id==='continue'&&progress)load()
 if(id==='new'){if(progress)mode='confirmNew';else{selected=0;back='title';mode='roster';bell()}}
 }else if(mode==='confirmNew'){
 if(id==='replace'){selected=0;back='title';mode='roster';bell()}
 }else if(mode==='roster'){
 if(id.startsWith('pick')){selected=+id.slice(4);tone(350+selected*80)}
 if(id==='confirm'){if(back==='title')begin();else{mode='play';swap(selected)}}
 }else if(mode==='story'&&id==='resume'){mode='play';bell(1)}
 else if(mode==='upgrade'&&id.startsWith('up'))improve(+id.slice(2))
 else if(mode==='letter'&&id==='close')mode=fromLetter
 else if(mode==='journal'){
 if(id==='resume')mode=previous
 if(id.startsWith('read')&&found.includes(+id.slice(4))){reading=+id.slice(4);fromLetter='journal';mode='letter'}
 }else if(id==='journal'&&['play','puzzle'].includes(mode)){previous=mode;mode='journal'}
 else if(mode==='puzzle'){
 if(id==='reset'){sequence=[];errorMsg=''}
 if(id.startsWith('note')){
 let i=+id.slice(4);bell(i);sequence.push(i);errorMsg=''
 if(sequence.length===3){
 if(sequence.join('')==='012')mode='end'
 else{errorMsg='Time rewinds. Try a different order.';sequence=[]}
 }
 }
 }else if(mode==='dead'&&id==='retry'){setup(maxhp());mode='play'}
 else if(mode==='play'){
 if(id==='jump')jump()
 if(id==='power')power()
 if(id==='dash')dash()
 if(id==='swap'){back='play';mode='roster'}
 if(id==='cycle')swap(selected+1)
 if(id.startsWith('slot'))swap(+id.slice(4))
 }
}
function initAudio(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 syncAudio()
}
function hit(e){
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 if(innerHeight>innerWidth)[x,y]=[y,1-x]
 x*=480;y*=270
 return buttons.find(a=>x>=a.x&&y>=a.y&&x<=a.x+a.w&&y<=a.y+a.h)?.id
}
onpointermove=e=>{hover=hit(e);canvas.style.cursor=hover?'pointer':'default'}
onpointerdown=e=>{
 if(blocked())return
 initAudio()
 if(e.pointerType==='touch')touch=true
 let id=hit(e)
 if(!id)return
 pointers[e.pointerId]=id;keys[id]=true;act(id)
}
onpointerup=onpointercancel=e=>{delete keys[pointers[e.pointerId]];delete pointers[e.pointerId]}
const mapping={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'fire',KeyK:'power',ShiftLeft:'dash',ShiftRight:'dash',KeyQ:'cycle',KeyM:'audio'}
onkeydown=e=>{
 if(blocked())return
 if(e.repeat)return
 initAudio()
 let id=mapping[e.code]
 if(e.code==='KeyP')id=({journal:'resume',letter:'close',roster:back==='title'?'home':'confirm',play:'journal',puzzle:'journal'})[mode]
 if(e.code==='Enter')id=({title:progress?'continue':'new',story:'resume',roster:'confirm',dead:'retry',lastWord:'bells',letter:'close',journal:'resume',end:'home'})[mode]
 if(/^[1-6]$/.test(e.key)){
 let n=+e.key-1
 id=mode==='roster'?'pick'+n:mode==='upgrade'&&n<3?'up'+choice[n]:mode==='puzzle'&&n<3?'note'+n:'slot'+n
 }
 if(id){e.preventDefault();if(mapping[e.code])keys[id]=true;act(id)}
}
onkeyup=e=>delete keys[mapping[e.code]]
onblur=()=>{pointers={};keys={};if(mode==='play')act('journal')}
let last=performance.now()
let platformPaused=false, platformMuted=false, adOpen=false
function blocked(){return platformPaused || adOpen || document.hidden}
function syncAudio(){
 if(!audio)return
 if(blocked() || platformMuted || !sound) audio.suspend().catch(()=>{})
 else audio.resume().catch(()=>{})
}
let playing=false, inRoom=false
function report(event){
 Promise.resolve(bridge.platform.sendMessage(event,{level:area*3+room+1})).catch(()=>{})
}
function updateSession(){
 const active=mode==='play' && !blocked()
 if(active===playing)return
 playing=active
 if(active){
   report(inRoom?'level_resumed':'level_started')
   inRoom=true
 }else if(['dead','upgrade','lastWord'].includes(mode)){
   const lost=mode==='dead'
   report(lost?'level_failed':'level_completed')
   inRoom=false
   if(bridge.advertisement.isInterstitialSupported)
     bridge.advertisement.showInterstitial(lost?'game_over':'room_clear')
 }else report('level_paused')
}
function syncPlatform(){
 if(blocked()){keys={};pointers={}}
 syncAudio()
 updateSession()
}
function frame(now){
 if(mode==='title')inRoom=false
 updateSession()
 if(blocked()){last=now;requestAnimationFrame(frame);return}
 let dt=Math.min(.05,(now-last)/1000);last=now;t+=dt
 if(mode==='play'){let n=Math.ceil(dt*90);for(let i=0;i<n&&mode==='play';i++)step(dt/n)}
 draw();requestAnimationFrame(frame)
}

async function startGame(){
 await bridge.initialize()
 bridge.setGameLoadingProgress(25)
 const platform=bridge.platform
 document.documentElement.dataset.language=platform.language
 touch=bridge.device.type!=='desktop'
 platformMuted=platform.isAudioEnabled===false
 platformPaused=!!platform.isPaused
 const events=bridge.EVENT_NAME
 platform.on(events.AUDIO_STATE_CHANGED, enabled=>{platformMuted=!enabled;syncAudio()})
 platform.on(events.PAUSE_STATE_CHANGED, paused=>{platformPaused=paused;syncPlatform()})
 bridge.advertisement.on(events.INTERSTITIAL_STATE_CHANGED,state=>{
   adOpen=state==='opened'||state==='loading'
   syncPlatform()
 })
 document.addEventListener('visibilitychange',syncPlatform)
 bridge.setGameLoadingProgress(55)
 try{
   const [checkpoint, muted]=await bridge.storage.get([saveKey,'muted'])
   sound=String(muted)!=='1'
   if(checkpoint)progress=typeof checkpoint==='string'?JSON.parse(checkpoint):checkpoint
 }catch(error){console.error(error);saved=false}
 bridge.setGameLoadingProgress(80)
 draw()
 bridge.setGameLoadingProgress(100)
 requestAnimationFrame(()=>{
   bridge.platform.sendMessage('game_ready').catch(()=>{})
   requestAnimationFrame(frame)
 })
}
startGame().catch(error=>{
 console.error(error)
 text('Could not load Playgama. Refresh to retry.',240,135)
})

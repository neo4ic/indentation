function rand(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
function paint(){
const canvas=document.querySelector('canvas'),w=canvas.offsetWidth,h=canvas.offsetHeight,c=canvas.getContext('2d'),r=rand(31),pi=Math.PI;
canvas.width=w*2;canvas.height=h*2;c.scale(2,2);
const mobile=w<740,X=mobile?w*.5:w*.746,Y=mobile?135:h*.48,S=mobile?.62:Math.min(w/1260,1.18,h/445)
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
glow(X,Y,515*S,'#5123b888');glow(X+100*S,Y+60*S,320*S,'#3335b066')
for(let i=0;i<w*1.8;i++){
let x=r()*w,y=r()*h,b=r()**6*2+.5;c.fillStyle='rgba(210,198,255,'+r()*(mobile?.45:.1+.55*x/w)+')';c.fillRect(x,y,b,b)}
for(let k=0;k<2;k++){
let g=c.createLinearGradient(0,0,w,0)
g.addColorStop(0,'#6941e859');g.addColorStop(.27,'#6b3cff18');g.addColorStop(.6,k?'#7c83ffaa':'#b15fffbb');g.addColorStop(1,k?'#6866ffbb':'#c05effaa')
c.strokeStyle=g;c.lineWidth=.62
for(let j=0;j<58;j++){
 c.beginPath()
 for(let x=0;x<=w+3;x+=3){
 let a=(x-X)/(mobile?200:410),t=j/57
 let y=Y+(mobile?.55:1)*(68+62*t+74*Math.sin(4*a+2.1*t+k*1.5)-54*Math.cos(a*2.9-2*t+k)+20*Math.sin(a*6+t)-82*a)
 c.lineTo(x,y)
 }c.stroke()
}}
c.save();c.translate(X,Y);c.scale(S,S)
glow(0,0,210,'#070628ff')
for(let x of [-176,176])for(let y of [-164,164]){c.fillStyle='#c5b1ffab';c.fillRect(x-5,y,11,1);c.fillRect(x,y-5,1,11)}
let f=document.createElement('canvas');f.width=960;f.height=1200;let d=f.getContext('2d');d.translate(480,600);d.scale(3,3)
let gr=d.createLinearGradient(-50,-175,85,175)
;['#f7a4ff','#d196ff','#a094ff','#81bcff','#b5eaff'].forEach((v,i)=>gr.addColorStop(i/4,v))
d.strokeStyle=gr;d.lineCap='round'
for(let i=1;i<=34;i++){
 let R=i/34;d.beginPath()
 for(let j=0;j<=480;j++){
 let a=j*pi/240, u=Math.cos(a),v=Math.sin(a),n=R*(1+.034*Math.sin(3*a+R*4)+.015*Math.cos(5*a-R*4)+.009*Math.sin(a*11+R*5))+(r()-.5)*.005
 let x=118*n*Math.sign(u)*Math.abs(u)**.87-19*(1-R),y=175*n*Math.sign(v)*Math.abs(v)**.86+30*(1-R)+9*Math.sin(x/28+R*4)
 if((j+i*37)%291===0)d.moveTo(x,y);else d.lineTo(x,y)
 }d.lineWidth=1.85+r()*.6;d.stroke()
}
d.globalCompositeOperation='destination-out';d.beginPath();d.arc(61,-72,24,0,pi*2);d.fill()
d.beginPath();d.moveTo(39,160);d.lineTo(39,-3);d.bezierCurveTo(39,-34,83,-42,83,-10);d.lineTo(83,178);d.fill()
for(let i=0;i<3200;i++){d.fillStyle='rgba(0,0,0,'+r()*.75+')';d.fillRect(r()*240-120,r()*350-175,r()*4,r()*2)}
c.shadowColor='#9964ff';c.shadowBlur=36;c.drawImage(f,-160,-200,320,400);c.shadowBlur=8;c.globalAlpha=.65;c.drawImage(f,-160,-200,320,400);c.restore()
}
paint();window.addEventListener('resize',paint)

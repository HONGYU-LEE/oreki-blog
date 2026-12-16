import {writeFileSync} from 'node:fs';
for(const [i,name] of ['terminal','hourglass','servers'].entries()){
 let content='';
 const ink=['#192f56','#653651','#342855'][i],white='#fff9e7';
 function r(x,y,w,h,c=ink){if(w>0&&h>0)content+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
 r(0,0,96,64,['#bfddff','#ffe0bd','#d9d3ff'][i]);
 for(const [x,y] of [[2,16],[72,42],[69,7],[-14,46]]){
   r(x,y,28,2,'#ffffff77');r(x+4,y-2,19,2,'#ffffff77');r(x+9,y-4,9,2,'#ffffff77');
 }
 for(const [x,y] of [[15,32],[23,10],[81,23],[74,50],[10,54]]){
   r(x-2,y,5,1,white);r(x,y-2,1,5,white);
 }
 r(20,55,58,2,['#84afe2','#e5a48b','#ada0e3'][i]);
 function box(x,y,w,h,c){r(x+1,y,w-2,h);r(x,y+1,w,h-2);r(x+2,y+2,w-4,h-4,c)}
 if(!i){
   box(26,8,44,35,'#8ea9d2');box(26,8,37,35,'#d8e7f8');
   r(29,10,30,2,white);r(28,11,2,28,white);
   box(31,13,27,22,'#214578');r(34,16,21,2,'#162d53');
   for(let k=0;k<4;k++){r(36+k,21+k,2,2,'#91fcf2');r(36+k,27-k,2,2,'#91fcf2')}
   r(44,27,6,2,'#91fcf2');r(52,37,5,2,'#2c639b');
   for(let x=64;x<69;x+=2)r(x,16,1,12,'#49699a');
   box(25,41,46,10,'#8da4cc');r(27,43,34,5,'#dee9ff');r(47,45,11,2);r(30,45,3,2,'#4396ab');
   box(21,49,37,7,'#f6f3e7');for(let x=25;x<55;x+=4)r(x,51,2,2,'#7f94bb');
   r(64,49,2,4);box(60,51,10,5,'#eeeff8');
 }else if(i===1){
   for(let j=0;j<2;j++){
     for(let k=0;k<18;k++){
       let w=14-Math.floor(Math.pow(k/17,2.2)*12), y=j?49-k:15+k;
       r(48-w,y,w*2,1);r(50-w,y,w*2-4,1,'#fff9e7');
       let sand=j?Math.max(0,Math.min(w-2,13-k)):k>6?w-2:0;
       r(48-sand,y,sand*2,1,k%3?'#fa9c3f':'#ed7036');
       if(k<9)r(37,y,2,1,'#ffdea1');
     }
     box(29,j?48:9,38,7,'#cc6352');r(32,j?50:11,27,1,'#ffbb6d');
   }
   r(47,30,2,9,'#e88b3c');
 }else{
   for(let y of [38,25,12]){
     box(26,y,44,17,'#7168bb');box(26,y,37,17,'#bbb6fc');
     r(29,y+2,30,2,'#ede8ff');r(31,y+7,5,4,'#36446e');r(32,y+7,3,3,'#7effda');
     for(let k=0;k<5;k++)r(44+k*3,y+7,2,5,'#624fa6');
     r(65,y+3,2,9,'#9e8ce4');
   }
 }
 writeFileSync('assets/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 64" shape-rendering="crispEdges">'+content+'</svg>');
}

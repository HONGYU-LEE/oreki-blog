// Pixel panorama. Draw at low resolution so every edge follows the same grid.
const canvas=document.querySelector('#vista');
if (canvas) {
  const ctx=canvas.getContext('2d');
  function render(){
    const dark=document.documentElement.dataset.theme==='dark';
    const h=148,w=Math.round(h*canvas.clientWidth/canvas.clientHeight);
    if(!w)return;
    canvas.width=w; canvas.height=h;
    let seed=913;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const color=(a,b)=>dark?b:a;
    function rect(x,y,width,height,c){
      ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height));
    }
    const grad=ctx.createLinearGradient(0,0,0,123);
    [color('#baddff','#132044'),color('#e0f2ff','#304377'),color('#fff2da','#d49895')].forEach((c,i)=>grad.addColorStop(i/2,c));
    rect(0,0,w,h,grad);
    const small=w<305;
    const sx=Math.round(w*(small?.68:.701)),sy=small?91:64;
    function disk(x,y,r,c){
      for(let k=-r;k<=r;k++){let b=Math.round(Math.sqrt(r*r-k*k));rect(x-b,y+k,b*2+1,1,c)}
    }
    if(dark)for(let n=0;n<w/3;n++)rect(rand()*w,rand()*90,1,1,'#fff9');
    const glow=ctx.createRadialGradient(sx,sy,8,sx,sy,53);
    glow.addColorStop(0,color('#fff0babb','#afcfff44'));glow.addColorStop(1,'#ffffff00');
    rect(sx-54,sy-54,108,108,glow);
    disk(sx,sy,small?10:14,color('#ffb268','#fff6cf'));
    if(dark)disk(sx-5,sy-5,small?8:12,'#314578');
    function cloud(x,y,s){
      const c=color('#ffffffd9','#657ba5');
      for(const [dx,dy,l,t] of [[-32,-1,9,1],[-19,-2,45,2],[-16,-4,35,3],[-10,-7,24,5],[-7,-10,15,5],[-3,-12,8,3],[17,-5,10,4],[21,-7,4,3],[26,-3,8,2],[36,-1,7,1],[3,2,26,1],[-13,2,10,1]]){
        rect(x+dx*s,y+dy*s,l*s,t*s,c)
      }
    }
    cloud(w*.04,small?80:58,.83);cloud(w*.54,small?94:53,.75);cloud(w*.91,small?77:45,1.29);
    cloud(w*.62,small?100:78,.41);cloud(w*.31,small?94:91,.56);
    if(!small)cloud(w*.79,59,.54);
    function ridge(keys,rough){
      const heights=[];
      let drift=0,i=1;
      for(let x=0;x<w;x++){
        const p=x/w;while(p>keys[i][0])i++;
        const [a,b]=keys[i-1],[u,v]=keys[i];
        drift=drift*.84+(rand()-.5)*rough;
        heights[x]=Math.round(b+(v-b)*(p-a)/(u-a)+drift);
      }
      return heights;
    }
    function layer(keys,rough,c,snow){
      const line=ridge(keys,rough);
      for(let x=0;x<w;x++){
        const y=line[x];
        rect(x,y,1,h-y,c);
        if(snow){
          let shade=Math.max(0,(line[Math.max(0,x-8)]-y)*.9);
          rect(x,y,1,Math.floor(shade+rand()*2),snow);
        }
      }
      return line;
    }
    let lower=small?24:0;
    layer([[0,95],[.07,88],[.18,106],[.27,99],[.36,106],[.49,84],[.54,92],[.61,76],[.68,95],[.75,78],[.83,89],[.91,66],[1,81]].map(([x,y])=>[x,y+lower]),2.1,color('#a3cbea','#606895'),color('#e6f5ff','#aaa8c9'));
    layer([[0,94],[.08,108],[.19,98],[.32,113],[.42,103],[.54,88],[.61,101],[.66,94],[.72,104],[.85,77],[.91,86],[1,61]].map(([x,y])=>[x,y+lower*.75]),1.6,color('#7bafda','#495084'),color('#b5d7f0','#747aa2'));
    const far=layer([[0,102],[.15,119],[.25,109],[.32,119],[.48,102],[.53,106],[.65,120],[.74,100],[.87,92],[1,76]].map(([x,y])=>[x,y+lower*.5]),1.1,color('#528abf','#313d71'));
    function tree(x,y,t,c,lit){
      rect(x,y-t,1,t,c);
      for(let k=2;k<t*.92;k++){
        const a=Math.floor((k%Math.ceil(t/5))*.39+k*.114+rand()*.9);
        rect(x-a,y-t+k,2*a+1,1,c);
        if(lit&&rand()>.49)rect(x-a,y-t+k,Math.max(1,a*.6),1,lit);
      }
    }
    for(let x=0;x<w;x+=2)tree(x,far[x]+2,3+rand()*6,color('#528abf','#313d71'));
    const lake=small?131:119;
    rect(0,lake,w,40,color('#a4d6ef','#5f73a4'));
    for(let i=0;i<w/2;i++)rect(rand()*w,lake+rand()*28,2+rand()*16,1,rand()>.5?'#fff5':'#296ab638');
    for(let i=0;i<48;i++)rect(sx-4+rand()*15-10,lake+rand()*24,rand()*9,1,'#ffedb9bc');
    const cx=Math.round(w*(small?.81:.804)), cy=small?127:108;
    const near=layer([[0,109],[.08,121],[.18,128],[.33,145],[.47,151],[.58,145],[.7,cy+18],[.78,cy+4],[.88,cy],[1,97]],1.3,color('#255a91','#202f56'));
    for(let x=0;x<w;x+=2){
      if(Math.abs(x-cx)<19)continue;
      const t=Math.max(0,(Math.abs(x/w-.45)-.23)*45);
      tree(x,near[x]+3,4+rand()*(t+6),color('#255a91','#202f56'));
    }
    // Cabin, chimney, lit windows and timber framing.
    const navy=color('#173659','#121c3a'),pine=color('#133962','#111d38'),lit=color('#296297','#293656');
    function cabin(x,y){
      function p(a,b,d,e,c){rect(x+a,y+b,d,e,c)}
      p(6,-30,4,15,navy);p(6,-30,2,9,'#b76246');p(5,-31,6,2,navy);
      for(let j=0;j<5;j++)p(8-j*j/2,-34-j*3,2+j,2,'#ffffffac');
      p(-16,-16,33,17,navy);p(-15,-15,14,14,'#ca7748');p(0,-14,16,13,'#804445');
      for(let j=0;j<6;j++)p(-15,-2-j*2,14,1,'#a45739');
      for(let j=0;j<=13;j++){
        p(-9-j,-28+j,24+2*j,1,navy);
        p(-8-j,-28+j,21+2*j,1,j%4?'#ef6539':'#ff9860');
        p(-9-j,-27+j,j*2+1,2,navy);
        if(j>2)p(-9-j+2,-26+j,j*2-3,1,'#ce7441');
      }
      p(-20,-13,41,2,navy);p(-16,-13,15,2,'#cb7441');p(-17,0,36,2,navy);
      p(-11,-20,4,4,navy);p(-10,-19,2,2,'#ffe998');
      p(-8,-10,5,10,navy);p(-7,-9,3,9,'#603638');
      for(let n of [-14,2,10]){
        p(n,-10,5,7,navy);p(n+1,-9,3,5,'#ffdf79');p(n+2,-9,1,5,'#c27942');
      }
      p(-10,1,8,1,'#ffcd80');p(-13,2,10,1,'#ce9367');
    }
    tree(cx+27,cy+1,43,pine,lit);tree(cx+37,cy,32,pine,lit);
    tree(cx-30,cy+9,30,pine,lit);tree(cx-23,cy+6,21,pine,lit);
    cabin(cx,cy);
    const front=layer([[0,121],[.08,137],[.25,151],[.45,161],[.6,153],[.68,135],[.78,cy+6],[.85,cy+4],[.97,110],[1,104]],1.7,pine);
    for(let x=0;x<w;x+=2){
      if(Math.abs(x-cx)<21)continue;
      if(x<w*.17||x>w*.68)tree(x,front[x]+3,rand()*10+4+Math.max(0,Math.abs(x/w-.46)-.38)*rand()*260,pine,lit);
    }
    for(let j=0;j<148-cy;j++)rect(cx-8-j*.7+Math.sin(j*.45)*3,cy+3+j,6+j*.49,1,color('#db9b66','#875c57'));
    for(let j=0;j<w*.12;j++){
      const x=Math.floor(rand()*w);
      rect(x,front[x]+rand()*16,rand()*6,1,lit);
    }
    if(!small)for(const [x,y] of [[.585,59],[.61,55],[.627,62],[.56,65]]){
      rect(w*x,y,2,1,navy);rect(w*x+2,y+1,2,1,navy);rect(w*x+4,y,2,1,navy);
    }
  }
  new ResizeObserver(render).observe(canvas);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}

// Orthographic CAD viewer. Triangles and analytic normals come from OCCT.
// A software depth buffer also works when a meeting client disables GPU acceleration.
(() => {
  const {sin,cos,abs,min,max,sqrt,floor,ceil,PI} = Math;
  const initial = {
    b10:[-.27,.64,-.22], c12:[.61,.51,-.055], c11:[-.44,-.61,-.17]
  };
  const faces = {
    b10:[['5 × Ø9,5','Ø124'],['4 × Ø8','Ø124']],
    c12:[['9 рёбер','23 мм'],['6 рёбер','18 мм']],
    c11:[['Ø42','Ø68'],['Ø36','Ø68']]
  };
  const norm = x=>max(0,min(x,1));

  function projection(az,el,tilt) {
    let ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el),cr=cos(tilt),sr=sin(tilt);
    return [ca*cr+sa*se*sr,sa*cr-ca*se*sr,-ce*sr,
      ca*sr-sa*se*cr,sa*sr+ca*se*cr,ce*cr,sa*ce,-ca*ce,se];
  }

  // Studio reflections on the cylindrical faces, with subtle machining texture.
  function material(nx,ny,nz,x,y,z,rotary,grain) {
    const r = sqrt(x*x+y*y);
    if(abs(nz)>.98) {
      let brightness = 196 - 31*x + 18*y;
      if(rotary) {
        const turn=(x*.48+y*.878)/(r+.00001);
        const highlight=turn*turn;
        brightness+= (highlight-.5)*48 + 21*highlight**8;
        brightness+= 2.4*sin(r*476)+1.65*sin(r*987) - (r<.51?28:0);
      } else {
        brightness+= 8*cos(x*2.5-y)+2*sin(420*x);
      }
      return brightness+grain;
    }
    const d = nx*.89-ny*.45;
    const spec = (c,w) => 1/(1+(d-c)**2*w);
    let v=100+34*ny-27*nx+103*spec(-.68,46)+75*spec(.42,84)-55*spec(-.17,22)-34*spec(.89,60);
    if(rotary) {
      const cavity = x*nx+y*ny < -.001 || r<.93;
      if(cavity) v=(v*.75+6)*(.68+.32*norm(z*2+.5));
      v+=sin(z*660)*2;
    } else v=125 -nx*37+ny*55+20*z;
    return v + grain;
  }

  function raster(ctx,mesh,mat,scale,rotary,lines,low) {
    const {positions:p,normals:n,indices:t,bbox:b,edges}=mesh;
    const {width:w,height:h}=ctx.canvas;
    const mx=(b[0]+b[3])*.5,my=(b[1]+b[4])*.5,mz=(b[2]+b[5])*.5;
    const radius=(b[3]-b[0])*.5;
    const offsetY = h*.50;
    const map=(x,y,z)=>[
      w*.5+scale*((x-mx)*mat[0]+(y-my)*mat[1]+(z-mz)*mat[2]),
      offsetY-scale*((x-mx)*mat[3]+(y-my)*mat[4]+(z-mz)*mat[5]),
      scale*((x-mx)*mat[6]+(y-my)*mat[7]+(z-mz)*mat[8])
    ];
    const v=new Float32Array(p.length);
    for(let i=0;i<p.length;i+=3) v.set(map(p[i],p[i+1],p[i+2]),i);
    const depth=new Float32Array(w*h).fill(-1e6);
    const frame=ctx.createImageData(w,h), pixels=frame.data;
    let seed=126;
    for(let i=0;i<t.length;i+=3){
      const a=t[i]*3, j=t[i+1]*3, k=t[i+2]*3;
      const ax=v[a],ay=v[a+1],az=v[a+2];
      const bx=v[j]-ax,by=v[j+1]-ay,bz=v[j+2]-az;
      const cx=v[k]-ax,cy=v[k+1]-ay,cz=v[k+2]-az;
      const det=bx*cy-by*cx;
      if(det>=-.0001)continue;
      const x0=max(0,ceil(ax+min(0,bx,cx))),x1=min(w-1,floor(ax+max(0,bx,cx)));
      const y0=max(0,ceil(ay+min(0,by,cy))),y1=min(h-1,floor(ay+max(0,by,cy)));
      for(let y=y0;y<=y1;y++){
        let u=((x0-ax)*cy-(y-ay)*cx)/det, m=((y-ay)*bx-(x0-ax)*by)/det;
        for(let x=x0;x<=x1;x++,u+=cy/det,m-=by/det){
          const l=1-u-m;
          if(l<-.000001||u<-.000001||m<-.000001)continue;
          const z=az+u*bz+m*cz,ix=y*w+x;
          if(depth[ix]>=z)continue;
          depth[ix]=z;
          if(lines)continue;
          const nx=n[a]*l+n[j]*u+n[k]*m,ny=n[a+1]*l+n[j+1]*u+n[k+1]*m;
          const xx=(p[a]*l+p[j]*u+p[k]*m-mx)/radius, yy=(p[a+1]*l+p[j+1]*u+p[k+1]*m-my)/radius;
          const zz=(p[a+2]*l+p[j+2]*u+p[k+2]*m-mz)/radius;
          seed=(1664525*seed+1013904223)>>>0;
          const q=material(nx,ny,n[a+2],xx,yy,zz,rotary,(seed/4294967296-.5)*10);
          const index=ix*4,blue=norm((255-q)/84);
          pixels[index]=q-13*blue;
          pixels[index+1]=q-1*blue;
          pixels[index+2]=q+15*blue;
          pixels[index+3]=255;
        }
      }
    }
    if(!lines) {
      // Short-range ambient occlusion and a fine silhouette.
      if(!low) {
        const step=max(2,Math.round(w*.009)), span=step*w;
        const taps=[-1,1,w,-w,-step,step,span,-span,step+span,-step-span,step-span,span-step];
        for(let k=0;k<depth.length;k++){
          const z=depth[k];
          if(z< -1e5)continue;
          let ao=0;
          for(let j=0;j<taps.length;j++) {
            const dz=depth[k+taps[j]]-z;
            if(j<4 && (dz < -4 || dz > 4))ao+=.14;
            if(j>=4 && dz>step*.95)ao+=min(.064,.016*dz/step);
          }
          const f=max(.46,1-ao);
          pixels[k*4]*=f;pixels[k*4+1]*=f;pixels[k*4+2]*=f;
        }
      }
      ctx.putImageData(frame,0,0);
    }
    // Draw true face boundaries, including occluded lines in wireframe mode.
    ctx.lineJoin='round';ctx.lineCap='round';
    const line=(hidden)=>{
      ctx.strokeStyle=hidden?'#8a9bae98':lines?'#33465c':'#26394e9e';
      ctx.lineWidth=lines?1.1:.8;
      ctx.setLineDash(hidden?[3,4]:[]);
      ctx.beginPath();
      for(let i=0;i<edges.length;i+=6){
        const a=map(edges[i],edges[i+1],edges[i+2]);
        const b=map(edges[i+3],edges[i+4],edges[i+5]);
        const count=max(1,ceil(max(abs(a[0]-b[0]),abs(a[1]-b[1]))/2));
        let lastX=a[0],lastY=a[1];
        for(let l=1;l<=count;l++){
          const f=l/count;
          const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
          const z=a[2]+(b[2]-a[2])*f;
          const idx=Math.round(y)*w+Math.round(x);
          if((depth[idx]>z+2.5)===hidden){
            ctx.moveTo(lastX,lastY);ctx.lineTo(x,y);
          }
          lastX=x;lastY=y;
        }
      }
      ctx.stroke();
    };
    if(lines)line(true);
    line(false);
    return map;
  }

  class Viewer{
    constructor(root, choose){
      this.root=root;
      this.canvas=root.querySelector('canvas');
      this.ctx=this.canvas.getContext('2d');
      this.choose=choose;
      this.wire=false;this.scheduled=false;
      this.drag=null;
      const c=this.canvas;
      c.addEventListener('pointerdown',e=>{
        if(e.button!==0 || this.drag)return;
        this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};
        c.setPointerCapture(e.pointerId);
      });
      c.addEventListener('pointermove',e=>{
        if(!this.drag||this.drag.id!==e.pointerId)return;
        this.turn((e.clientX-this.drag.x)*.012,(e.clientY-this.drag.y)*.012);
        this.drag.x=e.clientX;this.drag.y=e.clientY;
      });
      c.addEventListener('lostpointercapture',()=>{this.drag=null;this.update()});
      c.addEventListener('keydown',e=>{
        const deltas={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,-.22],ArrowDown:[0,.22]};
        if(deltas[e.key]) {
          e.preventDefault();e.stopPropagation();
          this.turn(...deltas[e.key]);
        }
        if(e.key==='Home'){e.preventDefault();e.stopPropagation();this.reset()}
      });
      root.querySelector('[data-wire]').onclick=e=>{
        this.wire=!this.wire;
        e.currentTarget.setAttribute('aria-pressed',this.wire);
        this.update();
      };
      root.querySelector('[data-home]').onclick=()=>this.reset();
      new ResizeObserver(()=>this.update()).observe(c);
    }
    turn(dx,dy){
      this.pose[0]-=dx;this.pose[1]=max(-PI*.5,min(PI*.5,this.pose[1]+dy));
      this.moved=true;this.update();
    }
    reset() {
      this.pose=initial[this.id].slice();
      if(this.id==='c11'&&this.phase==='before')this.pose[1]*=-1;
      this.moved=false;this.update();
    }
    set(id,phase){
      if(id===this.id&&phase===this.phase)return;
      const changed=this.id!==id;
      this.id=id;this.phase=phase;
      if(changed||id==='c11')this.reset();
      else this.update();
    }
    update(){
      if(this.scheduled)return;
      this.scheduled=true;
      requestAnimationFrame(()=>{this.scheduled=false;this.paint()});
    }
    paint(){
      const c=this.canvas, container=this.root,w=c.clientWidth,h=c.clientHeight;
      if(!w||!h||!this.id)return;
      const mesh=CAD_MODELS[this.id][this.phase];
      const scaleFactor=this.drag?.85:min(2,Math.max(1.5,devicePixelRatio));
      c.width=Math.round(w*scaleFactor);c.height=Math.round(h*scaleFactor);
      const mat=projection(...this.pose);
      const extent=this.id==='c12'?116:this.id==='c11'?82:124;
      const need=this.moved?1.04:this.id==='c12'?.71:this.id==='b10'?.79:1.05;
      const scale=min(c.width*.77,c.height*.91/need)/extent;
      const map=raster(this.ctx,mesh,mat,scale,this.id!=='c12',this.wire,!!this.drag);
      container.classList.toggle('wire',this.wire);
      const ruler=container.querySelector('.measure');
      let xyz='<circle r="2" fill="#526478"/>';
      ['X','Y','Z'].forEach((letter,i)=>{
        const x=mat[i]*26,y=-mat[i+3]*26, color=['#df5729','#339573','#4177be'][i];
        xyz+='<path d="M0 0L'+x+' '+y+'" stroke="'+color+'" stroke-width="1.6"/><text text-anchor="middle" x="'+(x*1.36)+'" y="'+(y*1.36+3)+'" fill="'+color+'">'+letter+'</text>';
      });
      container.querySelector('.axes').innerHTML=xyz;
      if(!ruler)return;
      ruler.setAttribute('viewBox','0 0 '+w+' '+h);
      if(this.moved||w<300) {ruler.innerHTML='';return;}
      const before=this.phase==='before';
      let pts;
      if(this.id==='b10'){
        const a=before?PI:PI*.9;
        pts=[[cos(a)*(before?41:47),sin(a)*(before?41:47),17],[58,-21,17]];
      }else if(this.id==='c12'){
        pts=[[-(before?30:40),12,before?24:29],[before?30:40,-23,before?24:29]];
      }else pts=[[-(before?18:21),0,before?43:0],[34,0,before?43:0]];
      const captions=faces[this.id][+before];
      ruler.innerHTML=pts.map((pt,i)=>{
        const [px,py]=map(...pt),x=px/scaleFactor,y=py/scaleFactor;
        const ux=w*(i?.98:.02),uy=h*(i?.81:.14),k=i?-1:1;
        const tx=ux+(i?-1:1)*(captions[i].length*(w>470?9:7)+10);
        return '<g><path d="M'+ux+' '+uy+'H'+tx+'L'+x+' '+y+'" stroke="#ee551b" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#fd5a1d" stroke="white"/><text x="'+(ux+2*k)+'" y="'+(uy-7)+'" text-anchor="'+(i?'end':'start')+'">'+captions[i]+'</text></g>';
      }).join('');
    }
  }
  window.CADViewer=Viewer;
})();

// Entrada realista: la escena (papel, cinta, mesa y luz) viene renderizada EN BLANCO y aquí
// se imprime encima la portada real de la página. Si cambian la foto, los nombres o la fecha
// en el HTML, la entrada cambia sola.
window.Entrada=(()=>{
const F=30,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},espera=ms=>new Promise(r=>setTimeout(r,ms));
const carga=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
const listo=i=>i.complete&&i.naturalWidth?0:new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})});

// dibuja la portada (lo que haya en el HTML) en un canvas
const portada=async(por)=>{
 const img=por.querySelector('.im img');await Promise.all([document.fonts.ready,listo(img)]);
 const c=document.createElement('canvas'),W=c.width=1024,H=c.height=2048,g=c.getContext('2d',{willReadFrequently:true}),o=por.getBoundingClientRect(),k=W/o.width;
 g.fillStyle='#fff';g.fillRect(0,0,W,H);
 const b=por.querySelector('.im').getBoundingClientRect(),x=(b.left-o.left)*k,y=(b.top-o.top)*k,w=b.width*k,h=b.height*k;
 if(img.naturalWidth){const e=Math.max(w/img.naturalWidth,h/img.naturalHeight),p=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100),sw=w/e,sh=h/e;
  g.drawImage(img,(img.naturalWidth-sw)*p[0],(img.naturalHeight-sh)*p[1],sw,sh,x,y,w,h);
  const X=Math.round(x),Y=Math.round(y),A=Math.round(w),B=Math.round(h),d=g.getImageData(X,Y,A,B),q=d.data,m=4*k,r2=(.7*k)**2;
  for(let j=0,i=0;j<B;j++)for(let n=0;n<A;n++,i+=4){
   let v=(.2126*q[i]+.7152*q[i+1]+.0722*q[i+2])/255;v=Math.max(0,Math.min(1,(v-.5)*1.35+.5));
   const u=n%m,t=j%m,a=(u-m/2)**2+(t-m/2)**2,z=Math.min(u,m-u)**2+Math.min(t,m-t)**2;if(a<r2||z<r2)v-=.6*v*(1-v);
   q[i]=q[i+1]=q[i+2]=v*255}
  g.putImageData(d,X,Y)}
 g.textBaseline='alphabetic';const tw=document.createTreeWalker(por,NodeFilter.SHOW_TEXT),R=document.createRange();let nd;
 while(nd=tw.nextNode()){if(!nd.data.trim())continue;const s=getComputedStyle(nd.parentElement);g.fillStyle=s.color;g.font=`${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize)*k}px ${s.fontFamily}`;
  for(const m of nd.data.matchAll(/\S+/g)){R.setStart(nd,m.index);R.setEnd(nd,m.index+m[0].length);const r=R.getClientRects()[0];if(r){const t=g.measureText(m[0]),al=t.fontBoundingBoxAscent+t.fontBoundingBoxDescent;g.fillText(m[0],(r.left-o.left)*k,(r.top-o.top+r.height/2)*k-al/2+t.fontBoundingBoxAscent)}}}
 for(const e of por.querySelectorAll('.dat')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);g.fillStyle=s.borderTopColor;for(const t of[r.top,r.bottom-1])g.fillRect((r.left-o.left)*k,(t-o.top)*k,r.width*k,Math.max(2,k))}
 return c};

// respaldo para equipos sin WebGL2: la misma escena quieta, impresa con canvas normal
const sin3d=async({lienzo,por})=>{
 const [cfg,foto,pag]=await Promise.all([fetch('malla.json').then(r=>r.json()),carga('quieta.jpg'),portada(por)]);
 const M=new Int16Array(Uint8Array.from(atob(cfg.b64),c=>c.charCodeAt(0)).buffer),nu=cfg.u.length,j=15,W=900,H=2000;
 const pt=i=>[(M[i*3]/8000+1)/2*W,(1-M[i*3+1]/8000)/2*H],A=pt(0),B=pt(nu-1),C=pt(j*nu),bx=B[0]-A[0],by=B[1]-A[1],cx=(C[0]-A[0])/cfg.v[j],cy=(C[1]-A[1])/cfg.v[j];
 const hoja=document.createElement('canvas');hoja.width=W;hoja.height=H;const h=hoja.getContext('2d',{willReadFrequently:true});h.fillStyle='#fff';h.fillRect(0,0,W,H);h.imageSmoothingQuality='high';h.setTransform(bx/pag.width,by/pag.width,cx/pag.height,cy/pag.height,A[0],A[1]);h.drawImage(pag,0,0);h.setTransform(1,0,0,1,0,0);
 const t=h.getImageData(0,0,W,H),q=t.data,capa=n=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(foto,n*foto.naturalWidth/3,0,foto.naturalWidth/3,foto.naturalHeight,0,0,W,H);return g.getImageData(0,0,W,H).data},base=capa(0),mp=capa(1),mm=capa(2);
 const tono=n=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(n).trim();const v=parseInt(c.fillStyle.slice(1),16);return[v>>16,v>>8&255,v&255].map(x=>x/255)},G=tono('--v'),P=tono('--p');
 for(let i=0;i<q.length;i+=4){const p=ss(.12,.88,mp[i]/255),m=ss(.12,.88,mm[i]/255),r=1-Math.min(1,p+m);for(let k=0;k<3;k++){const c=base[i+k]/255;q[i+k]=255*(c*r+Math.min(1,c*1.1)*P[k]*(q[i+k]/255*.925+.075)*p+c*(G[k]*.8+.2)*1.85*m*(1-p))}}
 h.putImageData(t,0,0);const g=lienzo.getContext('2d');
 const pinta=()=>{const d=Math.min(devicePixelRatio||1,2),w=lienzo.width=Math.round(lienzo.clientWidth*d),a=lienzo.height=Math.round(lienzo.clientHeight*d),e=Math.max(w/W,a/H);g.imageSmoothingQuality='high';g.drawImage(hoja,(w-W*e)/2,(a-H*e)/2,W*e,H*e)};
 pinta();addEventListener('resize',pinta);
 return{pinta,abre:async()=>{removeEventListener('resize',pinta);await lienzo.animate([{transform:'none'},{transform:'scale(1.35)'}],{duration:700,easing:'ease-in',fill:'forwards'}).finished}}};

const crea=async({lienzo,por})=>{
 const gl=lienzo.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return sin3d({lienzo,por});
 const [cfg,foto,pag]=await Promise.all([fetch('malla.json').then(r=>r.json()),carga('quieta.jpg'),portada(por)]);
 const M=new Int16Array(Uint8Array.from(atob(cfg.b64),c=>c.charCodeAt(0)).buffer),nu=cfg.u.length,nv=cfg.v.length,N=nu*nv,paso=N*3;
 const video=document.createElement('video');video.muted=true;video.playsInline=true;video.setAttribute('playsinline','');video.preload='auto';
 const vl=fetch('entrada.mp4').then(r=>r.blob()).then(b=>{video.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));video.load()});
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'b');gl.linkProgram(p);return p};
 const P1=prog('in vec3 a;in vec2 b;uniform vec4 T;out vec2 u;void main(){vec3 p=a*4.09587;u=b;gl_Position=vec4(p.xy*T.xy+T.zw,p.z*.9,1.);}','in vec2 u;uniform sampler2D t;out vec4 o;void main(){o=texture(t,u);}');
 const P2=prog('in vec3 a;uniform vec4 T;out vec2 u,s;void main(){u=a.xy*.5+.5;vec2 p=a.xy*T.xy+T.zw;s=p*.5+.5;gl_Position=vec4(p,0.,1.);}',
 `in vec2 u,s;uniform sampler2D t,k;uniform vec3 C,G;uniform float L;out vec4 o;
 void main(){vec2 q=vec2(u.x,1.-u.y);float e=.0012;vec2 z=vec2(clamp(q.x,e,1.-e)/3.,q.y);vec3 c=texture(t,z).rgb;
 float p=smoothstep(.12,.88,texture(t,z+vec2(1./3.,0)).r),m=smoothstep(.12,.88,texture(t,z+vec2(2./3.,0)).r);
 vec3 papel=mix(min(c*1.1,1.),vec3(1),L)*C*mix(texture(k,s).rgb,vec3(1),.075);
 vec3 lino=c*mix(G,vec3(1),.2)*1.85;
 o=vec4(c*(1.-clamp(p+m,0.,1.))+papel*p+lino*m*(1.-p),1);}`);
 const tex=(s,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);for(const x of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip){gl.generateMipmap(gl.TEXTURE_2D);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,8)}return t};
 let tp=tex(pag,1);const tf=tex(foto),tv=gl.createTexture();
 const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
 const bm=buf(M),uvs=[];for(const v of cfg.v)for(const u of cfg.u)uvs.push(u,v);const bu=buf(new Float32Array(uvs));
 const ix=[];for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i;ix.push(a,a+nu,a+1,a+1,a+nu,a+nu+1)}const bi=buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER),ni=ix.length;
 const bq=buf(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]));
 const ft=gl.createTexture(),fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();let W=0,H=0;
 const mide=()=>{const d=Math.min(devicePixelRatio||1,2.5),w=Math.round(lienzo.clientWidth*d),h=Math.round(lienzo.clientHeight*d);if(w===W&&h===H)return;W=lienzo.width=w;H=lienzo.height=h;
  gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const x of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb)};
 const color=n=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(n).trim();const v=parseInt(c.fillStyle.slice(1),16);return[(v>>16)/255,(v>>8&255)/255,(v&255)/255]};
 const U=(p,n)=>gl.getUniformLocation(p,n),pon=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};let f=0,fuente=tf;
 const pinta=()=>{mide();const t=Math.max(0,f-cfg.pre)/(cfg.nf-cfg.pre-1),e=ss(.2,.72,t),r=W*20/9/H,s=1+(Math.max(1,1/r)-1)*(1-e),k=r*s,T=[s,k,0,(1-k)*e];
  const G=color('--v'),C=color('--p');gl.viewport(0,0,W,H);
  const attr=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,bm);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,6,f*paso*2);gl.bindBuffer(gl.ARRAY_BUFFER,bu);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bi)};
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.clearColor(1,1,1,1);gl.clearDepth(1);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P1);gl.uniform4fv(U(P1,'T'),T);gl.uniform1i(U(P1,'t'),0);pon(0,tp);attr();gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(...G.map(v=>v*.8+.2),1);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(P2);gl.uniform4fv(U(P2,'T'),T);gl.uniform3fv(U(P2,'C'),C);gl.uniform3fv(U(P2,'G'),G);gl.uniform1f(U(P2,'L'),ss(.72,1,t));gl.uniform1i(U(P2,'t'),0);gl.uniform1i(U(P2,'k'),1);pon(1,ft);pon(0,fuente);
  gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.disableVertexAttribArray(1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 pinta();const alCambiar=()=>{if(fuente===tf)pinta()};addEventListener('resize',alCambiar);let ton=0;new MutationObserver(async()=>{alCambiar();const n=++ton,p=await portada(por);if(n!==ton||fuente!==tf)return;gl.deleteTexture(tp);tp=tex(p,1);pinta()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-c']});
 const sube=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tv);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);for(const x of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);fuente=tv};
 return{pinta,cuadro:async n=>{await vl;await new Promise(r=>{video.onseeked=r;video.currentTime=(n+.5)/F});sube();f=n;pinta()},
  abre:()=>new Promise(async(ok,mal)=>{let fin=false;const ya=e=>{if(!fin){fin=true;removeEventListener('resize',alCambiar);e?mal(e):ok()}};setTimeout(()=>ya(),6500);
   try{await Promise.race([vl,espera(3000).then(()=>{throw Error('lento')})]);await video.play()}catch(e){return ya(e)}
   const va=t=>{if(fin)return;sube();f=Math.max(0,Math.min(cfg.nf-1,Math.floor(t*F+.5)));pinta();if(f>=cfg.nf-1)ya()};video.onended=()=>{f=cfg.nf-1;ya()};
   if(video.requestVideoFrameCallback){const c=(_,m)=>{va(m.mediaTime);if(!fin)video.requestVideoFrameCallback(c)};video.requestVideoFrameCallback(c)}
   else{const c=()=>{if(video.readyState>1)va(Math.max(0,video.currentTime-.5/F));if(!fin)requestAnimationFrame(c)};c()}})}};
return{crea}})();

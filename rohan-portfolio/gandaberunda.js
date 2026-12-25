/* Draw the supplied emerald glTF relief on demand with WebGL2.
   The poster is a render of exactly the same mesh, never an alternate emblem. */
(() => {
  const layer = document.querySelector('.gb-model');
  const stage = layer?.closest('.portrait-stage');
  const canvas = layer?.querySelector('canvas');
  if (!stage || !canvas) return;
  if (!window.WebGL2RenderingContext || !window.DecompressionStream) {layer.dataset.modelState='unsupported';return;}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || navigator.connection?.saveData) {layer.dataset.modelState='poster-preferred';return;}
  let started = false, ready = false, visible = true, raf = 0, tx = 0, ty = 0, rx = 0, ry = 0;
  let gl, render, observer;
  const source = new URL('assets/gandaberunda.glb.gz?v=1', document.baseURI);
  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  };
  async function start() {
    if (started || !visible || document.hidden || reduced.matches) return;
    started = true; layer.dataset.modelState='loading';
    try {
      gl = canvas.getContext('webgl2', {alpha:true, antialias:true, depth:true, powerPreference:'low-power', preserveDrawingBuffer:false});
      if (!gl) {layer.dataset.modelState='webgl-unavailable'; return;}
      const response = await fetch(source);
      if (!response.ok) throw Error('model unavailable');
      let raw = await response.arrayBuffer();
      if (new Uint8Array(raw)[0] === 31 && new Uint8Array(raw)[1] === 139)
        raw = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const dv = new DataView(raw);
      if (dv.getUint32(0,true)!==0x46546c67 || dv.getUint32(4,true)!==2 || dv.getUint32(8,true)!==raw.byteLength) throw Error('invalid GLB');
      const jsonSize = dv.getUint32(12,true);
      const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,jsonSize)));
      const bin = 28 + jsonSize, primitive = doc.meshes[0].primitives[0];
      const read = (i,Type,tuple) => {
        const a=doc.accessors[i], v=doc.bufferViews[a.bufferView];
        return new Type(raw,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*tuple);
      };
      const positions=read(primitive.attributes.POSITION,Float32Array,3);
      const normals=read(primitive.attributes.NORMAL,Float32Array,3);
      const indices=read(primitive.indices,Uint32Array,1);
      const vertex=shader(gl.VERTEX_SHADER,`#version 300 es
        in vec3 aPosition; in vec3 aNormal;
        uniform vec2 uRotation; uniform vec2 uScale;
        out vec3 n; out vec3 v;
        void main(){
          float x=uRotation.x,y=uRotation.y,cx=cos(x),sx=sin(x),cy=cos(y),sy=sin(y);
          mat3 rotX=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);
          mat3 rotY=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);
          vec3 p=rotY*rotX*aPosition;
          n=rotY*rotX*aNormal; v=p;
          gl_Position=vec4(p.x*uScale.x,p.y*uScale.y,-p.z*0.5,1.);
        }`);
      const fragment=shader(gl.FRAGMENT_SHADER,`#version 300 es
        precision mediump float;
        in vec3 n; in vec3 v; out vec4 outColor;
        void main(){
          vec3 N=normalize(n);
          vec3 key=normalize(vec3(-.45,.65,1.)), fill=normalize(vec3(.7,-.2,.9));
          vec3 base=vec3(.018,.42,.095);
          float d=max(dot(N,key),0.), f=max(dot(N,fill),0.);
          float spec=pow(max(dot(N,normalize(key+vec3(0.,0.,1.))),0.),27.);
          float edge=pow(1.-max(dot(N,vec3(0.,0.,1.)),0.),2.);
          vec3 c=base*(.28+.47*d+.23*f)+vec3(.47,.82,.52)*spec*.33+vec3(.012,.04,.018)*edge;
          outColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);
        }`);
      const program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const vao=gl.createVertexArray();gl.bindVertexArray(vao);
      for(const [name,data] of [['aPosition',positions],['aNormal',normals]]){
        const loc=gl.getAttribLocation(program,name), buf=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
      }
      const index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      const rotation=gl.getUniformLocation(program,'uRotation'), scale=gl.getUniformLocation(program,'uScale');
      gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
      render = () => {
        const w=layer.clientWidth,h=layer.clientHeight;if(!w||!h)return;
        const dpr=Math.min(devicePixelRatio||1,1.5);
        const cw=Math.round(w*dpr), ch=Math.round(h*dpr);
        if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
        gl.viewport(0,0,cw,ch);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        const unit=Math.min(w/2.098,h/2.48);
        gl.uniform2f(scale,2*unit/w,2*unit/h);gl.uniform2f(rotation,rx,ry);
        gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
      };
      ready=true;render();layer.classList.add('gb-ready');layer.dataset.modelState='ready';
      if ('ResizeObserver' in window) {observer=new ResizeObserver(schedule);observer.observe(layer);}
      schedule();
    } catch (error) {
      // Keep the already-rendered poster usable on unavailable/low-power hardware.
      ready=false;layer.classList.remove('gb-ready');layer.dataset.modelState='fallback';console.warn('Gandaberunda 3D fallback:',error.message);
    }
  }
  function schedule(){if(!raf&&ready&&visible&&!document.hidden)raf=requestAnimationFrame(frame);}
  function frame(){
    raf=0;
    if(!ready||!visible||document.hidden)return;
    rx+=(tx-rx)*.17;ry+=(ty-ry)*.17;
    if(Math.abs(tx-rx)<.001&&Math.abs(ty-ry)<.001){rx=tx;ry=ty;render();return;}
    render();schedule();
  }
  const reset=()=>{tx=0;ty=0;schedule();};
  stage.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType==='touch')return;
    const b=stage.getBoundingClientRect();
    tx=-Math.max(-1,Math.min(1,(e.clientY-b.top-b.height/2)/(b.height/2)))*.13;
    ty=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(b.width/2)))*.21;
    if(!started)start();else schedule();
  },{passive:true});
  stage.addEventListener('pointerleave',reset,{passive:true});
  stage.addEventListener('pointerdown',()=>{if(!started)start();},{passive:true});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;layer.classList.remove('gb-ready');layer.dataset.modelState='context-lost';observer?.disconnect();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!started)start();else schedule();}});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){tx=ty=0;layer.classList.remove('gb-ready');}else if(ready){layer.classList.add('gb-ready');schedule();}else if(!started)start();});
  const idleStart=()=>{if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:1500});else setTimeout(start,700);};
  if('IntersectionObserver'in window){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){if(!started)idleStart();else schedule();}else reset();},{threshold:.05}).observe(stage);
  } else idleStart();
})();

// A continuous trefoil tube with polished studio reflections. No external models or textures.
(() => {
  const canvas = document.querySelector('#knot');
  const control = document.querySelector('#motion');
  const stage = canvas.parentElement;
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) return;

  const vertex = `
    attribute vec3 position, normal;
    attribute float exposure;
    uniform vec3 angle;
    varying vec3 p, n;
    varying float ao;
    mat2 rotation(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c,s,-s,c);
    }
    vec3 turn(vec3 v) {
      v.xy = rotation(angle.z) * v.xy;
      v.yz = rotation(angle.x) * v.yz;
      v.xz = rotation(angle.y) * v.xz;
      return v;
    }
    void main() {
      ao = exposure;
      p = turn(position);
      n = turn(normal);
      gl_Position = vec4(p.xy / 4.12, -p.z / 6., 1.-p.z/21.);
    }
  `;
  const fragment = `
    precision highp float;
    varying vec3 p, n;
    varying float ao;
    float band(float d, float width, float blur) {
      return 1.0 - smoothstep(width, width + blur, abs(d));
    }
    void main() {
      vec3 N = normalize(n);
      vec3 V = normalize(vec3(0,0,21)-p);
      vec3 R = reflect(-V,N);
      float rim = pow(1.-max(dot(N,V),0.), 3.);
      float y = R.y + 0.18 * R.x - 0.12 * R.z + 0.06 * p.x;
      float h = R.x - 0.32*R.y + 0.08*p.z;
      float light = .035 + .075*(1.+N.y);
      light += .62*band(y-.61,.03,.47);
      light += .39*band(y-.43,.03,.07);
      light += .26*band(y+.45,.02,.53);
      light += .53*band(y+.76,.012,.14);
      light += .76*band(h+.84,.014,.21)*smoothstep(-.5,.2,R.z);
      light += .75*band(R.x-.78+.16*R.z,.04,.16)*smoothstep(-.7,.35,R.y);
      light += .28*band(y+.31,.003,.016);
      light *= .24+.76*smoothstep(-.26,.31,R.z+.19*R.y);
      light += .86*band(R.z+.62-.2*R.x,.012,.12);
      light += .34*band(y+.94,.015,.07);
      float shade = smoothstep(-2.7,1.9,p.z);
      light *= .46+.54*shade;
      light += .67*rim;
      light *= ao;
      vec3 color = vec3(.945,.97,1.) * light + vec3(.017,.014,.012);
      gl_FragColor = vec4(color,1.);
    }
  `;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const angle = gl.getUniformLocation(program, 'angle');
  const { sin, cos, PI } = Math;
  const center = t => [sin(t)+2*sin(2*t), cos(t)-2*cos(2*t), -1.1*sin(3*t)];
  const unit = v => v.map(x => x/Math.hypot(...v));
  const cross = ([a,b,c], [x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  const points = [], indices = [];
  const rows = 420, cols = 96;
  // Sample nearby arcs once to soften the reflected light inside the knot.
  const samples = Array.from({length:42}, (_,i) => center(i*2*PI/42));
  for (let i=0; i<rows; i++) {
    const t = i * 2*PI / rows;
    const C = center(t);
    const T = unit([cos(t)+4*cos(2*t), -sin(t)+4*sin(2*t), -3.3*cos(3*t)]);
    const X = unit(cross(T,[0,0,1]));
    const Y = cross(T,X);
    for (let j=0; j<cols; j++) {
      const a = j * 2*PI / cols;
      const N = X.map((x,k) => x*cos(a) + Y[k]*sin(a));
      const P = C.map((x,k) => x + .79*N[k]);
      let occlusion = 0;
      for (const S of samples) {
        const x = S[0]-P[0], y = S[1]-P[1], z = S[2]-P[2];
        const distance2 = x*x+y*y+z*z;
        const dot = N[0]*x+N[1]*y+N[2]*z;
        if (dot > 0) occlusion += dot/(distance2*distance2);
      }
      points.push(...P, ...N, Math.exp(-.63*occlusion));
      const k = i*cols, next = (i+1)%rows*cols, l = (j+1)%cols;
      indices.push(k+j,next+j,next+l,k+j,next+l,k+l);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  for (const [name, offset] of [['position',0],['normal',12],['exposure',24]]) {
    const id = gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,name === "exposure" ? 1 : 3,gl.FLOAT,false,28,offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !preference.matches, visible = false, frame, last, time=0;
  let pitch=0, yaw=0, drag=null;
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angle, pitch+.28+.18*sin(time*.49), yaw-.24+.22*sin(time*.33), .48+time*.105);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  }
  function animate(now) {
    if (now-last >= 1000/32) {
      time += Math.min(now-last,60)/1000;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    control.setAttribute('aria-label',playing?'Pause rotation':'Play rotation');
    control.classList.toggle('paused', !playing);
    if (playing && visible && !drag && !document.hidden) {
      last=performance.now();
      frame=requestAnimationFrame(animate);
    }
  }
  function resize() {
    const size = Math.min(1440,Math.round(canvas.clientWidth * Math.max(1.6,devicePixelRatio)));
    canvas.width=canvas.height=size;
    gl.viewport(0,0,size,size);
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  preference.addEventListener('change',() => { playing=!preference.matches; sync(); });
  control.onclick=() => { playing=!playing; sync(); };
  canvas.onpointerdown=e => {
    if (!e.isPrimary) return;
    drag={ x:e.clientX, y:e.clientY, pitch, yaw };
    canvas.setPointerCapture(e.pointerId);
    sync();
  };
  canvas.onpointermove=e => {
    if (!drag || !e.isPrimary) return;
    yaw=drag.yaw-(e.clientX-drag.x)*5/canvas.clientWidth;
    pitch=drag.pitch-(e.clientY-drag.y)*5/canvas.clientHeight;
    draw();
  };
  canvas.onlostpointercapture=() => { drag=null; sync(); };
  canvas.onkeydown=e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    yaw += e.key==='ArrowLeft'?.18:e.key==='ArrowRight'?-.18:0;
    pitch += e.key==='ArrowUp'?.18:e.key==='ArrowDown'?-.18:0;
    draw();
  };
  canvas.addEventListener('webglcontextlost',() => {
    playing=false;
    sync();
    stage.classList.remove('interactive');
    canvas.tabIndex=-1;
  });
  canvas.tabIndex=0;
  stage.classList.add('interactive');
  sync();
})();

// The dial uses one indexed mesh, one shader and native HTML links for interaction.
const TAU = Math.PI * 2;
const METAL = 0, ENAMEL = 1, SUN = 2, INLAY = 3, PLANET = 4;

function wheelMesh() {
  const vertices = [], indices = [];
  function vertex(x, y, z, nx, ny, nz, material, orbit = 0) {
    vertices.push(x, y, z, nx, ny, nz, material, orbit);
    return vertices.length / 8 - 1;
  }
  function surface(columns, rows, sample) {
    const start = vertices.length / 8;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) sample(i / columns, j / rows);
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const a = start + j * (columns + 1) + i, b = a + columns + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  function plate(inner, outer, z) {
    surface(144, 1, (u, v) => {
      const angle = TAU * u, radius = inner + (outer - inner) * v;
      vertex(Math.cos(angle) * radius, Math.sin(angle) * radius, z, 0, 0, 1, ENAMEL);
    });
  }
  function bead(radius, width, z, orbit = 0) {
    surface(144, 8, (u, v) => {
      const a = TAU * u, b = TAU * v;
      const nx = Math.cos(a) * Math.cos(b), ny = Math.sin(a) * Math.cos(b);
      vertex(radius * Math.cos(a) + width * nx, radius * Math.sin(a) + width * ny,
        z + width * Math.sin(b), nx, ny, Math.sin(b), METAL, orbit);
    });
  }
  function sphere(radius, x, z, material, orbit = 0) {
    surface(material === SUN ? 48 : 16, material === SUN ? 28 : 10, (u, v) => {
      const a = u * TAU, b = v * Math.PI;
      const nx = Math.cos(a) * Math.sin(b), ny = Math.sin(a) * Math.sin(b), nz = Math.cos(b);
      vertex(x + radius * nx, radius * ny, z + radius * nz, nx, ny, nz, material, orbit);
    });
  }
  function engraving(angle, inside, outside, halfWidth, pointed = false) {
    const x = Math.sin(angle), y = Math.cos(angle);
    const tip = pointed ? 0 : halfWidth;
    const a = vertex(x * inside - y * halfWidth, y * inside + x * halfWidth, .012, 0, 0, 1, INLAY);
    vertex(x * outside - y * tip, y * outside + x * tip, .012, 0, 0, 1, INLAY);
    vertex(x * outside + y * tip, y * outside - x * tip, .012, 0, 0, 1, INLAY);
    vertex(x * inside + y * halfWidth, y * inside - x * halfWidth, .012, 0, 0, 1, INLAY);
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }

  // Raised rims frame a graduated scale, a twelve-sector dial and a recessed orrery.
  plate(0, .963, -.055);
  plate(.543, .96, 0);
  for (const [r, w] of [[.961,.013],[.936,.004],[.904,.004],[.861,.009],
                        [.829,.0038],[.578,.004],[.55,.012],[.528,.004]]) bead(r,w,0);
  for (let i = 0; i < 180; i++) {
    const long = i % 15 === 0;
    engraving(TAU * i / 180, long ? .871 : i % 5 === 0 ? .884 : .904, .926,
      long ? .0036 : .0017);
  }
  for (let i = 0; i < 12; i++) {
    const edge = (i + .5) * TAU / 12;
    engraving(edge, .58, .855, .0021);
    engraving(edge, .583, .621, .012, true);
    engraving(edge + Math.PI / 12, .831, .852, .009, true);
  }
  for (let i = 0; i < 64; i++) engraving(i * TAU / 64, .172, i % 8 === 0 ? .263 : .20, .003, true);
  const radii = [.419, .363, .30];
  radii.forEach((r, i) => {
    bead(r, i === 0 ? .007 : .005, 0, i + 1);
    sphere(i === 1 ? .032 : .022, r, 0, PLANET, i + 4);
  });
  sphere(.141, 0, .11, SUN);
  return {vertices: new Float32Array(vertices), indices: new Uint16Array(indices)};
}

const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
attribute float material;
attribute float orbit;
uniform vec2 camera;
uniform mediump float time;
varying vec3 geometry;
varying vec3 lightNormal;
varying float surface;
mat2 rotate2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, s, -s, c);
}
void main() {
  vec3 p = position;
  vec3 n = normal;
  surface = material;
  geometry = p;
  if (orbit > .5) {
    float ring = mod(orbit - 1., 3.);
    float tilt = .80 + ring * .18;
    float azimuth = -.65 + ring * 1.04 + .09 * sin(time * .12 + ring * 2.);
    if (orbit > 3.5) {
      mat2 phase = rotate2(ring * 2.3 + time * (.2 - .045 * ring));
      p.xy = phase * p.xy;
      n.xy = phase * n.xy;
    }
    p.yz = rotate2(tilt) * p.yz;
    n.yz = rotate2(tilt) * n.yz;
    p.xy = rotate2(azimuth) * p.xy;
    n.xy = rotate2(azimuth) * n.xy;
    // Lift the cage over its recessed enamel well.
    p.z = .115 + .48 * p.z;
  }
  p.yz = rotate2(camera.y) * p.yz;
  n.yz = rotate2(camera.y) * n.yz;
  p.xz = rotate2(camera.x) * p.xz;
  n.xz = rotate2(camera.x) * n.xz;
  lightNormal = n;
  float perspective = 1. - p.z * .19;
  gl_Position = vec4(p.xy, -.70 * p.z, perspective);
}
`;

const fragmentSource = `
precision mediump float;
varying vec3 geometry;
varying vec3 lightNormal;
varying float surface;
uniform float activeAngle;
uniform mediump float time;
float waves(vec3 p) {
  return .5 + .24 * sin(p.x + sin(p.z * 1.7)) + .15 * sin(p.y * 2.3 + p.z)
            + .10 * sin(p.x * 3.2 - p.y * 2.8);
}
void main() {
  vec3 n = normalize(lightNormal);
  vec3 lamp = normalize(vec3(-.55,.75,.92));
  float diffuse = max(dot(n, lamp), 0.);
  float glint = pow(max(dot(n, normalize(lamp + vec3(0.,0.,1.))), 0.), 22.);
  float angle = atan(geometry.x, geometry.y + .00001);
  float radius = length(geometry.xy);
  vec3 color;
  if (surface < .5 || surface > 3.5) {
    float reflection = .45 + .55 * sin(3. * n.x - 2.5 * n.y + n.z);
    vec3 brass = mix(vec3(.31,.17,.095), vec3(.83,.61,.36), reflection);
    color = brass * (.51 + .79 * diffuse) + vec3(1.,.91,.74) * glint;
  } else if (surface < 1.5) {
    float brushed = .5 + .5 * sin(310. * radius + 2. * sin(7. * angle));
    float shine = .5 + .5 * cos(angle + .64);
    vec3 enamel = mix(vec3(.044,.045,.079), vec3(.134,.12,.153), shine * .76);
    color = enamel + brushed * .011;
    if (radius < .54) {
      color = mix(vec3(.063,.071,.12), vec3(.33,.19,.105), .73 * exp(-6. * radius));
      color += .019 * waves(geometry * 40.);
    }
    if (activeAngle < 9. && radius > .58 && radius < .85) {
      float distance = abs(mod(angle - activeAngle + 3.14159, 6.28318) - 3.14159);
      color += vec3(.20,.112,.047) * (1. - smoothstep(.22,.262,distance));
    }
  } else if (surface < 2.5) {
    vec3 cloud = geometry * 51.;
    float plasma = waves(cloud + .32 * sin(time * .08));
    plasma = plasma * .72 + .28 * waves(cloud * 3. + plasma);
    float rim = pow(1. - max(n.z,0.), 1.7);
    color = mix(vec3(.68,.27,.065), vec3(.997,.846,.49), smoothstep(.1,.78,plasma));
    color = color * (.78 + .35 * diffuse) + vec3(.57,.31,.11) * rim;
  } else {
    float shine = .5 + .5 * cos(angle + .5);
    color = mix(vec3(.40,.25,.15),vec3(.90,.72,.48),shine);
  }
  gl_FragColor = vec4(color,1.);
}
`;

function compile(gl, kind, source) {
  const shader = gl.createShader(kind);
  if (!shader) throw new Error('Unable to allocate shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function renderer(gl) {
  const shaders = [], buffers = [];
  const program = gl.createProgram();
  function dispose() {
    buffers.forEach(buffer => gl.deleteBuffer(buffer));
    shaders.forEach(shader => gl.deleteShader(shader));
    gl.deleteProgram(program);
  }
  try {
    shaders.push(compile(gl, gl.VERTEX_SHADER, vertexSource));
    shaders.push(compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
    for (const shader of shaders) gl.attachShader(program,shader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const {vertices, indices} = wheelMesh();
    function upload(target, data) {
      const buffer = gl.createBuffer();
      if (!buffer) throw new Error('Unable to allocate wheel mesh');
      buffers.push(buffer);
      gl.bindBuffer(target,buffer);
      gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    upload(gl.ARRAY_BUFFER,vertices);
    upload(gl.ELEMENT_ARRAY_BUFFER,indices);
    for (const [name, size, start] of [['position',3,0],['normal',3,3],['material',1,6],['orbit',1,7]]) {
      const attribute = gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute,size,gl.FLOAT,false,32,start*4);
    }
    const timeLocation = gl.getUniformLocation(program,'time');
    const cameraLocation = gl.getUniformLocation(program,'camera');
    const activeLocation = gl.getUniformLocation(program,'activeAngle');
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    const count = indices.length;
    return {dispose, draw(time, yaw, pitch, active) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(timeLocation,time);
      gl.uniform2f(cameraLocation,yaw,pitch);
      gl.uniform1f(activeLocation,active);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    }};
  } catch (error) {
    dispose();
    throw error;
  }
}

export function mountInstrument(wheel, motion) {
  const canvas = document.createElement('canvas');
  canvas.className = 'instrument-gl';
  canvas.setAttribute('aria-hidden','true');
  const gl = canvas.getContext('webgl',{alpha:true, antialias:true, depth:true, stencil:false, powerPreference:'low-power'});
  if (!gl) return () => {};
  let scene;
  try { scene = renderer(gl); }
  catch {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return () => {};
  }
  wheel.prepend(canvas);
  const events = new AbortController();
  const listen = (node,type,callback) => node.addEventListener(type,callback,{signal:events.signal});
  const links = [...wheel.querySelectorAll('.wheel-sign')];
  let visible = true, lost = false, frame = 0, last = 0, time = 0;
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0;
  let hovered = null, focused = null;
  let scaleCap = wheel.clientWidth < 430 ? 1.3 : 1.65;
  let slowFrames = 0;
  function resize() {
    const size = Math.max(1,Math.round(wheel.clientWidth * Math.min(devicePixelRatio || 1,scaleCap)));
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
    request();
  }
  function activeAngle() {
    const current = focused ?? hovered ?? links.find(link=>link.hash === location.hash);
    const index = links.indexOf(current);
    return index < 0 ? 10 : TAU * index / links.length;
  }
  function draw(now) {
    frame = 0;
    if (lost || !visible || document.hidden) return;
    const interval = last ? now-last : 0;
    last = now;
    const dt = Math.min(interval/1000,.05);
    if (!motion.matches) {
      time += dt;
      const smoothing = 1 - Math.exp(-dt * 9);
      yaw += (targetYaw - yaw) * smoothing;
      pitch += (targetPitch - pitch) * smoothing;
      if (interval > 36) slowFrames++; else slowFrames = 0;
      if (slowFrames > 18 && scaleCap > 1) {
        scaleCap = 1;
        resize();
      }
    } else {
      yaw = pitch = 0;
    }
    scene.draw(time,.025+yaw,-.045+pitch,activeAngle());
    if (!motion.matches) request();
  }
  function request() {
    if (!frame && !lost && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    request();
  }
  const sizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  sizeObserver.observe(wheel);
  visibilityObserver.observe(wheel);
  listen(wheel,'pointermove',event => {
    if (motion.matches) return;
    const rect = wheel.getBoundingClientRect();
    targetYaw = ((event.clientX-rect.left)/rect.width-.5)*.18;
    targetPitch = ((event.clientY-rect.top)/rect.height-.5)*.14;
  });
  listen(wheel,'pointerover',event=>{ hovered = event.target.closest('.wheel-sign'); request(); });
  listen(wheel,'pointerleave',()=>{ hovered = null; targetYaw = targetPitch = 0; request(); });
  listen(wheel,'focusin',event=>{ focused = event.target.closest('.wheel-sign'); request(); });
  listen(wheel,'focusout',()=>{ focused = null; request(); });
  listen(window,'hashchange',request);
  listen(document,'visibilitychange',sync);
  listen(motion,'change',sync);
  listen(canvas,'webglcontextlost',event=>{
    event.preventDefault();
    lost = true;
    delete wheel.dataset.renderer;
    sync();
  });
  listen(canvas,'webglcontextrestored',()=>{
    try { scene = renderer(gl); }
    catch { return; }
    lost = false;
    wheel.dataset.renderer = 'webgl';
    resize();
    sync();
  });
  function dispose() {
    events.abort();
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    cancelAnimationFrame(frame);
    if (!lost) {
      scene.dispose();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    canvas.remove();
    delete wheel.dataset.renderer;
  }
  listen(window,'pagehide',event=>{ if (!event.persisted) dispose(); });
  resize();
  scene.draw(time,.025,-.045,activeAngle());
  wheel.dataset.renderer = 'webgl';
  return dispose;
}


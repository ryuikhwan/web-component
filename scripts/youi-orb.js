(function initYouiOrb() {
  const MAX_YAW = 0.68;
  const MAX_PITCH = 0.52;
  const MAX_LIGHT_RADIUS = 0.52;
  const REST_LOOK_X = 0.30;
  const REST_LOOK_Y = 0.06;
  const REST_LIGHT_X = -0.26;
  const REST_LIGHT_Y = 0.42;
  const IDLE_DELAY = 2500;
  const LUMA = [0.299, 0.587, 0.114];

  const RAINBOW = [
    [0.98, 0.22, 0.34],
    [0.98, 0.44, 0.10],
    [0.95, 0.68, 0.06],
    [0.12, 0.78, 0.48],
    [0.16, 0.62, 1.00],
    [0.54, 0.18, 1.00],
  ];
  const JEWEL = [
    [0.14, 0.42, 1.00],
    [0.06, 0.80, 0.78],
    [0.46, 0.20, 1.00],
    [0.76, 0.24, 0.62],
    [0.24, 0.26, 0.92],
  ];

  const PALETTE_GLSL = `
  vec3 paletteMix(vec3 a, vec3 b, float t) {
    return mix(a, b, t * t * (3.0 - 2.0 * t));
  }

  vec3 rainbowColor(float phase) {
    float s = fract(phase) * 6.0;
    if (s < 1.0) return paletteMix(vec3(0.98, 0.22, 0.34), vec3(0.98, 0.44, 0.10), s);
    if (s < 2.0) return paletteMix(vec3(0.98, 0.44, 0.10), vec3(0.95, 0.68, 0.06), s - 1.0);
    if (s < 3.0) return paletteMix(vec3(0.95, 0.68, 0.06), vec3(0.12, 0.78, 0.48), s - 2.0);
    if (s < 4.0) return paletteMix(vec3(0.12, 0.78, 0.48), vec3(0.16, 0.62, 1.00), s - 3.0);
    if (s < 5.0) return paletteMix(vec3(0.16, 0.62, 1.00), vec3(0.54, 0.18, 1.00), s - 4.0);
    return paletteMix(vec3(0.54, 0.18, 1.00), vec3(0.98, 0.22, 0.34), s - 5.0);
  }

  vec3 darkJewelColor(float phase) {
    float s = fract(phase) * 5.0;
    if (s < 1.0) return paletteMix(vec3(0.14, 0.42, 1.00), vec3(0.06, 0.80, 0.78), s);
    if (s < 2.0) return paletteMix(vec3(0.06, 0.80, 0.78), vec3(0.46, 0.20, 1.00), s - 1.0);
    if (s < 3.0) return paletteMix(vec3(0.46, 0.20, 1.00), vec3(0.76, 0.24, 0.62), s - 2.0);
    if (s < 4.0) return paletteMix(vec3(0.76, 0.24, 0.62), vec3(0.24, 0.26, 0.92), s - 3.0);
    return paletteMix(vec3(0.24, 0.26, 0.92), vec3(0.14, 0.42, 1.00), s - 4.0);
  }
`;

  const vsSource = `
  attribute vec2 a_position;
  uniform float u_time;
  uniform float u_dark;
  uniform float u_hiLuma;
  varying vec2 v_uv;
  varying vec3 v_milkTop;
  varying vec3 v_milkBot;
  varying vec3 v_col1;
  varying vec3 v_col2;
  varying vec3 v_col3;
  varying vec3 v_col4;
  ${PALETTE_GLSL}
  void main() {
    v_uv = a_position * 0.5 + 0.5;

    float hueShift = u_time * 0.042;
    vec3 activeTone = rainbowColor(hueShift);
    vec3 darkJewel = darkJewelColor(hueShift);

    v_milkTop = mix(vec3(0.95, 0.97, 0.99), activeTone, mix(0.08, 0.04, u_hiLuma));
    v_milkBot = mix(vec3(0.96, 0.94, 0.98), rainbowColor(hueShift - 0.04), mix(0.10, 0.05, u_hiLuma));

    vec3 col1 = rainbowColor(hueShift - 0.035) * mix(0.90, 0.78, u_hiLuma);
    vec3 col2 = mix(activeTone, activeTone * 0.93, u_hiLuma);
    vec3 col3 = mix(rainbowColor(hueShift + 0.035), vec3(1.0), mix(0.26, 0.06, u_hiLuma));
    vec3 col4 = mix(rainbowColor(hueShift - 0.012), vec3(1.0), mix(0.12, 0.03, u_hiLuma));

    v_col1 = mix(col1, darkJewelColor(hueShift - 0.04) * 0.72, u_dark);
    v_col2 = mix(col2, darkJewel * 1.05, u_dark);
    v_col3 = mix(col3, mix(darkJewelColor(hueShift + 0.06), vec3(0.92, 0.96, 1.0), 0.28) * 1.18, u_dark);
    v_col4 = mix(col4, darkJewelColor(hueShift - 0.01) * 0.88, u_dark);

    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

  const fsSource = `
  precision highp float;
  varying vec2 v_uv;
  varying vec3 v_milkTop;
  varying vec3 v_milkBot;
  varying vec3 v_col1;
  varying vec3 v_col2;
  varying vec3 v_col3;
  varying vec3 v_col4;
  uniform float u_time;
  uniform vec2 u_look;
  uniform vec2 u_light;
  uniform float u_blink;
  uniform float u_px;
  uniform float u_dark;
  uniform float u_hiLuma;
  uniform float u_diagWave;
  uniform vec4 u_blobs0;
  uniform vec4 u_blobs1;
  uniform vec3 u_darkJewel;
  uniform vec3 u_lightRimA;
  uniform vec3 u_lightRimB;
  uniform vec3 u_darkRimA;
  uniform vec3 u_darkRimB;

  float sdEllipse(vec2 p, vec2 r) {
    vec2 q = p / r;
    float k0 = length(q);
    if (k0 < 1e-4) return -min(r.x, r.y);
    float k1 = length(q / r);
    return k0 * (k0 - 1.0) / k1;
  }

  vec3 rotateYawPitch(vec3 n, vec2 yp) {
    float cy = cos(yp.x), sy = sin(yp.x);
    vec3 n1 = vec3(n.x * cy - n.z * sy, n.y, n.x * sy + n.z * cy);
    float cp = cos(yp.y), sp = sin(yp.y);
    return vec3(n1.x, n1.y * cp - n1.z * sp, n1.y * sp + n1.z * cp);
  }

  void main() {
    vec2 p = v_uv * 2.0 - 1.0;
    float radius = 0.96;
    float dist = length(p);
    if (dist > radius + u_px * 4.0) discard;

    vec2 sp = p / radius;
    float r2 = dot(sp, sp);
    float z = sqrt(max(0.0, 1.0 - r2));
    vec3 normal = vec3(sp.x, sp.y, z);
    float spLen = length(sp);

    float diag = clamp((sp.x * 0.55 + sp.y * 0.85) * 0.5 + 0.5 + u_diagWave, 0.0, 1.0);
    vec3 lightShell = mix(v_milkBot, v_milkTop, diag);
    vec3 darkShell = mix(vec3(0.02, 0.02, 0.035), mix(vec3(0.06, 0.07, 0.10), u_darkJewel * 0.16, 0.15), diag);
    vec3 baseShell = mix(lightShell, darkShell, u_dark);

    vec2 ip = sp * (1.0 - 0.15 * (1.0 - normal.z));
    float t = u_time * 0.55;
    vec2 wp = ip + vec2(
      sin(ip.y * 1.95 + t * 1.20) * 0.16 + cos(ip.x * 1.55 - t * 0.85) * 0.09,
      cos(ip.x * 1.90 - t * 1.10) * 0.16 + sin(ip.y * 1.50 + t * 0.80) * 0.09
    );

    vec2 b1 = u_blobs0.xy;
    vec2 b2 = u_blobs0.zw;
    vec2 b3 = u_blobs1.xy;
    vec2 b4 = u_blobs1.zw;

    float lightRadial = smoothstep(mix(0.94, 0.88, u_hiLuma), mix(0.24, 0.30, u_hiLuma), spLen);
    float darkRadial = smoothstep(0.90, 0.18, spLen);
    float radialDiffuse = mix(lightRadial, darkRadial, u_dark);
    float falloffBoost = mix(mix(1.0, 1.25, u_hiLuma), 0.95, u_dark);
    float w1 = exp(-dot(wp - b1, wp - b1) * 2.35 * falloffBoost) * radialDiffuse;
    float w2 = exp(-dot(wp - b2, wp - b2) * 2.25 * falloffBoost) * radialDiffuse;
    float w3 = exp(-dot(wp - b3, wp - b3) * 2.50 * falloffBoost) * radialDiffuse;
    float w4 = exp(-dot(wp - b4, wp - b4) * 2.65 * falloffBoost) * radialDiffuse;

    float wSum = w1 + w2 + w3 + w4;
    vec3 fluidColor = (v_col1 * w1 + v_col2 * w2 + v_col3 * w3 + v_col4 * w4) / max(wSum, 0.001);
    float coreStrength = (1.0 - exp(-wSum * mix(0.68, 1.35, u_dark))) * mix(0.84, 0.96, u_dark);
    vec3 innerColor = mix(baseShell, fluidColor, coreStrength);

    float fresnel = pow(1.0 - normal.z, 2.2);
    float sharpFresnel = pow(1.0 - normal.z, 3.8);
    float rimGrad = smoothstep(-0.65, 0.65, sp.x * 0.5 + sp.y * 0.85);
    vec3 lightRim = mix(u_lightRimA, u_lightRimB, rimGrad);
    vec3 darkRim = mix(u_darkRimA, u_darkRimB, rimGrad);
    vec3 lightFinal = mix(innerColor, lightRim, fresnel * 0.68);
    vec3 darkFinal = mix(innerColor, darkRim, sharpFresnel * 0.56);
    float bounceRim = sharpFresnel * smoothstep(0.1, 0.9, -dot(sp, normalize(u_light + vec2(0.0001))));
    darkFinal += mix(vec3(0.16, 0.19, 0.24), u_darkJewel * 0.42, 0.45) * bounceRim * 0.16;
    vec3 finalColor = mix(lightFinal, darkFinal, u_dark);

    vec3 lightN = rotateYawPitch(normal, u_light * 1.45);
    vec2 lightUV = vec2(atan(lightN.x, lightN.z), asin(clamp(lightN.y, -1.0, 1.0)));
    float lightFront = smoothstep(-0.05, 0.15, lightN.z);

    float lightLen = length(u_light);
    vec2 lightRad = lightLen > 0.001 ? (u_light / lightLen) : vec2(-0.52, 0.85);
    vec2 lightTan = vec2(-lightRad.y, lightRad.x);
    float rimCurve = smoothstep(0.05, 0.48, lightLen);

    vec2 specLocal = vec2(dot(lightUV, lightTan), dot(lightUV, lightRad));
    specLocal.y += specLocal.x * specLocal.x * 0.48 * rimCurve;

    vec2 specRadii = mix(vec2(0.24, 0.24), vec2(0.42, 0.14), rimCurve);
    float specDist = sdEllipse(specLocal, specRadii);
    float spec = mix(
      smoothstep(0.18, -0.04, specDist) * lightFront * 0.28,
      smoothstep(0.18, -0.05, specDist) * lightFront * 0.20,
      u_dark
    );
    finalColor = mix(finalColor, mix(vec3(0.97, 0.99, 1.00), vec3(0.82, 0.86, 0.94), u_dark), spec);

    vec2 spec2Local = vec2(dot(lightUV, lightTan) - 0.46 * rimCurve, dot(lightUV, lightRad) + 0.12 * rimCurve);
    float spec2 = smoothstep(0.20, 0.0, length(spec2Local)) * lightFront * mix(0.16, 0.10, u_dark);
    finalColor = mix(finalColor, mix(vec3(0.96, 0.96, 1.00), vec3(0.78, 0.82, 0.90), u_dark), spec2);

    vec3 localN = rotateYawPitch(normal, u_look);
    vec2 sphereUV = vec2(atan(localN.x, localN.z), asin(clamp(localN.y, -1.0, 1.0)));

    float blink = clamp(u_blink, 0.0, 1.0);
    vec2 eyeSize = vec2(mix(0.115, 0.138, blink), mix(0.205, 0.048, blink));
    float eyeSep = 0.205;
    vec2 leftEyeUV = sphereUV - vec2(-eyeSep, 0.0);
    vec2 rightEyeUV = sphereUV - vec2(eyeSep, 0.0);
    float dLeft = sdEllipse(leftEyeUV, eyeSize);
    float dRight = sdEllipse(rightEyeUV, eyeSize);
    float dEye = min(dLeft, dRight);

    float eyeAA = max(0.010, (u_px * 1.5) / max(normal.z, 0.28));
    float frontMask = smoothstep(-0.02, 0.05, localN.z);
    float eyeAlpha = smoothstep(eyeAA, -eyeAA, dEye) * frontMask;

    vec2 localEye = dLeft < dRight ? leftEyeUV : rightEyeUV;
    float openAmount = 1.0 - blink;
    float eyeShade = smoothstep(-0.02, -0.19, localEye.y) * openAmount;
    float eyeHighlight = smoothstep(0.058, 0.010, length(localEye - vec2(-0.025, 0.068)));

    vec3 lightEyeColor = vec3(0.03, 0.04, 0.06);
    lightEyeColor += vec3(0.30, 0.62, 0.70) * eyeShade * 0.44;
    lightEyeColor += vec3(0.96) * eyeHighlight * 0.48 * openAmount;

    vec3 darkEyeColor = vec3(0.95, 0.97, 1.00);
    darkEyeColor -= vec3(0.14, 0.12, 0.08) * eyeShade;
    darkEyeColor = mix(darkEyeColor, vec3(1.0), eyeHighlight * 0.55 * openAmount);

    float eyeGlow = exp(-max(dEye, 0.0) * 14.0) * frontMask * u_dark * 0.09;
    finalColor += mix(vec3(0.85, 0.92, 1.0), u_darkJewel, 0.25) * eyeGlow;
    finalColor = mix(finalColor, mix(lightEyeColor, darkEyeColor, u_dark), eyeAlpha);

    float edgeAA = max(u_px * 1.35, 0.008);
    float alpha = smoothstep(radius + edgeAA, radius - edgeAA, dist);
    alpha *= mix(0.96, 1.0, clamp(fresnel + eyeAlpha, 0.0, 1.0));
    gl_FragColor = vec4(finalColor * alpha, alpha);
  }
`;

  const pointer = {
    x: 0,
    y: 0,
    movedAt: performance.now() - 3000,
  };
  const orbs = [];
  let rafId = 0;
  let looping = false;

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reduceMotionQuery.matches;

  function fract(x) {
    return x - Math.floor(x);
  }

  function smoothstep(edge0, edge1, x) {
    const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
    return t * t * (3 - 2 * t);
  }

  function mix3(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ];
  }

  function paletteColor(stops, phase) {
    const count = stops.length;
    const s = fract(phase) * count;
    const i = Math.min(Math.floor(s), count - 1);
    const local = s - i;
    const t = local * local * (3 - 2 * local);
    return mix3(stops[i], stops[(i + 1) % count], t);
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl) {
    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vertexShader || !fragmentShader) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  function startLoop() {
    if (looping || document.hidden) return;
    looping = true;
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    looping = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function frame(now) {
    if (!looping) return;
    for (let i = 0; i < orbs.length; i++) orbs[i].render(now);
    rafId = requestAnimationFrame(frame);
  }

  function mountYouiOrb(container) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      console.error('WebGL을 지원하지 않는 브라우저입니다.');
      canvas.remove();
      return;
    }

    const program = createProgram(gl);
    if (!program) {
      canvas.remove();
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]), gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      time: gl.getUniformLocation(program, 'u_time'),
      look: gl.getUniformLocation(program, 'u_look'),
      light: gl.getUniformLocation(program, 'u_light'),
      blink: gl.getUniformLocation(program, 'u_blink'),
      px: gl.getUniformLocation(program, 'u_px'),
      dark: gl.getUniformLocation(program, 'u_dark'),
      hiLuma: gl.getUniformLocation(program, 'u_hiLuma'),
      diagWave: gl.getUniformLocation(program, 'u_diagWave'),
      blobs0: gl.getUniformLocation(program, 'u_blobs0'),
      blobs1: gl.getUniformLocation(program, 'u_blobs1'),
      darkJewel: gl.getUniformLocation(program, 'u_darkJewel'),
      lightRimA: gl.getUniformLocation(program, 'u_lightRimA'),
      lightRimB: gl.getUniformLocation(program, 'u_lightRimB'),
      darkRimA: gl.getUniformLocation(program, 'u_darkRimA'),
      darkRimB: gl.getUniformLocation(program, 'u_darkRimB'),
    };

    gl.clearColor(0, 0, 0, 0);

    let canvasPx = 0;
    function updateCanvasSize() {
      const rect = container.getBoundingClientRect();
      const cssSize = Math.max(rect.width || 50, rect.height || 50);
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const targetPx = Math.min(Math.max(Math.ceil(cssSize * dpr * 2), 256), 512);
      if (canvasPx !== targetPx) {
        canvasPx = targetPx;
        canvas.width = targetPx;
        canvas.height = targetPx;
        gl.viewport(0, 0, targetPx, targetPx);
      }
    }
    updateCanvasSize();

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(updateCanvasSize).observe(container);
    } else {
      window.addEventListener('resize', updateCanvasSize);
    }

    let lookX = REST_LOOK_X;
    let lookY = REST_LOOK_Y;
    let targetLookX = REST_LOOK_X;
    let targetLookY = REST_LOOK_Y;
    let lightX = REST_LIGHT_X;
    let lightY = REST_LIGHT_Y;
    let targetLightX = REST_LIGHT_X;
    let targetLightY = REST_LIGHT_Y;
    let idleNextTime = 0;
    let idleTargetX = REST_LOOK_X;
    let idleTargetY = REST_LOOK_Y;
    let lastFrameTime = performance.now();
    let currentDark = container.dataset.type === 'dark' ? 1 : 0;
    let blinkStartTime = performance.now() + 1800 + Math.random() * 2000;
    let blinkDuration = 170;
    let pendingDoubleBlink = false;
    let visible = true;
    let rect = canvas.getBoundingClientRect();

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startLoop();
      }).observe(container);
    }

    function getBlinkValue(now) {
      if (now < blinkStartTime) return 0;

      const elapsed = now - blinkStartTime;
      if (elapsed >= blinkDuration) {
        if (pendingDoubleBlink) {
          pendingDoubleBlink = false;
          blinkStartTime = now + 90;
          blinkDuration = 150;
        } else {
          pendingDoubleBlink = Math.random() < 0.22;
          blinkStartTime = now + 2400 + Math.random() * 3200;
          blinkDuration = 160 + Math.random() * 40;
        }
        return 0;
      }

      const p = elapsed / blinkDuration;
      if (p < 0.42) {
        const k = p / 0.42;
        return k * k;
      }
      if (p < 0.52) return 1;
      const k = (p - 0.52) / 0.48;
      return (1 - k) * (1 - k);
    }

    function updatePointerTarget() {
      rect = canvas.getBoundingClientRect();
      const dx = pointer.x - (rect.left + rect.width * 0.5);
      const dy = -(pointer.y - (rect.top + rect.height * 0.5));
      const dist = Math.hypot(dx, dy);

      if (dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        const strength = Math.tanh(dist / 110);
        targetLookX = nx * strength * MAX_YAW;
        targetLookY = ny * strength * MAX_PITCH;
        const lightStrength = Math.tanh(dist / 130);
        targetLightX = -nx * lightStrength * MAX_LIGHT_RADIUS;
        targetLightY = -ny * lightStrength * MAX_LIGHT_RADIUS;
      } else {
        targetLookX = 0;
        targetLookY = 0;
        targetLightX = 0;
        targetLightY = 0;
      }
    }

    function render(now) {
      if (!visible) {
        lastFrameTime = now;
        return;
      }

      const dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
      lastFrameTime = now;
      const timeSec = reduceMotion ? 0 : now * 0.001;
      const mouseActive = !reduceMotion && now - pointer.movedAt <= IDLE_DELAY;

      if (reduceMotion) {
        targetLookX = REST_LOOK_X;
        targetLookY = REST_LOOK_Y;
        targetLightX = REST_LIGHT_X;
        targetLightY = REST_LIGHT_Y;
      } else if (!mouseActive) {
        if (now > idleNextTime) {
          if (Math.random() > 0.28) {
            idleTargetX = (Math.random() * 2 - 1) * (MAX_YAW * 0.85);
            idleTargetY = (Math.random() * 2 - 1) * (MAX_PITCH * 0.75);
          } else {
            idleTargetX = REST_LOOK_X;
            idleTargetY = REST_LOOK_Y;
          }
          idleNextTime = now + 1200 + Math.random() * 2200;
        }
        targetLookX = idleTargetX;
        targetLookY = idleTargetY;
      } else {
        updatePointerTarget();
      }

      const lookLerp = 1 - Math.exp(-(mouseActive ? 14 : 3.5) * dt);
      lookX += (targetLookX - lookX) * lookLerp;
      lookY += (targetLookY - lookY) * lookLerp;

      const lightLerp = 1 - Math.exp(-10 * dt);
      lightX += (targetLightX - lightX) * lightLerp;
      lightY += (targetLightY - lightY) * lightLerp;

      const targetDark = container.dataset.type === 'dark' ? 1 : 0;
      currentDark += (targetDark - currentDark) * (1 - Math.exp(-8 * dt));

      const hueShift = timeSec * 0.042;
      const activeTone = paletteColor(RAINBOW, hueShift);
      const hiLuma = smoothstep(0.42, 0.70, activeTone[0] * LUMA[0] + activeTone[1] * LUMA[1] + activeTone[2] * LUMA[2]);
      const darkJewel = paletteColor(JEWEL, hueShift);
      const lightRimA = mix3([0.92, 0.92, 0.96], paletteColor(RAINBOW, hueShift - 0.03), 0.36 + (0.25 - 0.36) * hiLuma);
      const lightRimB = mix3([0.94, 0.97, 0.99], paletteColor(RAINBOW, hueShift + 0.04), 0.32 + (0.22 - 0.32) * hiLuma);
      const jewelRimA = paletteColor(JEWEL, hueShift - 0.03);
      const jewelRimB = paletteColor(JEWEL, hueShift + 0.06);
      const darkRimA = mix3([0.16, 0.18, 0.22], [jewelRimA[0] * 0.52, jewelRimA[1] * 0.52, jewelRimA[2] * 0.52], 0.34);
      const darkRimB = mix3([0.30, 0.33, 0.40], [jewelRimB[0] * 0.60, jewelRimB[1] * 0.60, jewelRimB[2] * 0.60], 0.30);

      const t = timeSec * 0.55;
      gl.uniform1f(loc.time, timeSec);
      gl.uniform2f(loc.look, lookX, lookY);
      gl.uniform2f(loc.light, lightX, lightY);
      gl.uniform1f(loc.blink, reduceMotion ? 0 : getBlinkValue(now));
      gl.uniform1f(loc.px, 2 / canvasPx);
      gl.uniform1f(loc.dark, currentDark);
      gl.uniform1f(loc.hiLuma, hiLuma);
      gl.uniform1f(loc.diagWave, Math.sin(t * 0.5) * 0.08);
      gl.uniform4f(
        loc.blobs0,
        Math.sin(t * 0.95) * 0.32, Math.cos(t * 0.78 + 0.6) * 0.28,
        Math.cos(t * 0.82 + 1.8) * 0.34, Math.sin(t * 0.92 + 1.1) * 0.30
      );
      gl.uniform4f(
        loc.blobs1,
        Math.sin(t * 0.72 + 3.4) * 0.30, Math.cos(t * 1.00 + 2.4) * 0.32,
        Math.cos(t * 1.08 + 4.7) * 0.26, Math.sin(t * 0.68 + 3.9) * 0.26
      );
      gl.uniform3f(loc.darkJewel, darkJewel[0], darkJewel[1], darkJewel[2]);
      gl.uniform3f(loc.lightRimA, lightRimA[0], lightRimA[1], lightRimA[2]);
      gl.uniform3f(loc.lightRimB, lightRimB[0], lightRimB[1], lightRimB[2]);
      gl.uniform3f(loc.darkRimA, darkRimA[0], darkRimA[1], darkRimA[2]);
      gl.uniform3f(loc.darkRimB, darkRimB[0], darkRimB[1], darkRimB[2]);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    orbs.push({ render });
    startLoop();
  }

  window.addEventListener('mousemove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.movedAt = performance.now();
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  reduceMotionQuery.addEventListener('change', (e) => {
    reduceMotion = e.matches;
  });

  function boot() {
    document.querySelectorAll('.youi-orb').forEach(mountYouiOrb);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

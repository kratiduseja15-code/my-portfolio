
/* ═══════════════════════════════════════════════════════
   PORTFOLIO — B.Tech CSE AI/ML | Career Point University
   script.js
   THREE.JS Liquid Chrome Sphere + All Interactions
═══════════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════
   0. BOOT — Wait for DOM + Three.js
════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Page loader
  const loader = document.getElementById('loader');
  setTimeout(() => {
    if (loader) loader.classList.add('hidden');
  }, 1600);

  initCursor();
  initSphere();
  initTypewriter();
  initCounters();
  initScrollReveal();
  initSkillBars();
  initNav();
  initHamburger();
  initContactForm();
  initSmoothScroll();
});


/* ════════════════════════════════════════
   1. CUSTOM CURSOR
════════════════════════════════════════ */
function initCursor() {
  const inner = document.getElementById('cursor-inner');
  const ring  = document.getElementById('cursor-ring');
  if (!inner || !ring) return;

  let mx = -200, my = -200;
  let rx = -200, ry = -200;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    inner.style.left = mx + 'px';
    inner.style.top  = my + 'px';
  });

  // Ring lags behind
  function animRing() {
    rx += (mx - rx) * 0.11;
    ry += (my - ry) * 0.11;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  document.addEventListener('mouseleave', () => {
    inner.style.opacity = ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    inner.style.opacity = ring.style.opacity = '1';
  });
}


/* ════════════════════════════════════════
   2. THREE.JS — LIQUID CHROME SPHERE
════════════════════════════════════════ */
function initSphere() {
  const container = document.getElementById('sphere-container');
  if (!container || typeof THREE === 'undefined') return;

  const W = container.offsetWidth;
  const H = container.offsetHeight;

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,         // transparent bg — grain shows through
    powerPreference: 'high-performance'
  });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.insertBefore(renderer.domElement, container.firstChild);

  /* ── Scene & Camera ── */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
  camera.position.z = 3.5;

  /* ── LIGHTS (create the chrome appearance) ── */
  // Key light — warm right
  const keyLight = new THREE.PointLight(0xffffff, 2.8, 12);
  keyLight.position.set(3, 3, 3);
  scene.add(keyLight);

  // Fill light — cool blue left
  const fillLight = new THREE.PointLight(0x4488ff, 1.4, 12);
  fillLight.position.set(-3, 1, 2);
  scene.add(fillLight);

  // Rim light — orange from behind (matches brand accent)
  const rimLight = new THREE.PointLight(0xff5500, 2.2, 10);
  rimLight.position.set(0, -2.5, -3);
  scene.add(rimLight);

  // Top bounce — subtle silver
  const topLight = new THREE.PointLight(0xddddee, 1.0, 8);
  topLight.position.set(0, 4, 0);
  scene.add(topLight);

  // Ambient for base
  scene.add(new THREE.AmbientLight(0x111111, 1));

  /* ── GLSL — Simplex 3D Noise ── */
  const SIMPLEX_GLSL = `
    vec3 _mod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
    vec4 _mod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
    vec4 _permute(vec4 x){return _mod289(((x*34.0)+10.0)*x);}
    vec4 _taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314*r;}

    float snoise(vec3 v){
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g  = step(x0.yzx, x0.xyz);
      vec3 l  = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = _mod289(i);
      vec4 p = _permute(_permute(_permute(
                 i.z + vec4(0.0,i1.z,i2.z,1.0))
               + i.y + vec4(0.0,i1.y,i2.y,1.0))
               + i.x + vec4(0.0,i1.x,i2.x,1.0));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j  = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 xv = x_*ns.x + ns.yyyy;
      vec4 yv = y_*ns.x + ns.yyyy;
      vec4 h  = 1.0 - abs(xv) - abs(yv);
      vec4 b0 = vec4(xv.xy, yv.xy);
      vec4 b1 = vec4(xv.zw, yv.zw);
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = _taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }
  `;

  /* ── VERTEX SHADER ── */
  const vertexShader = `
    ${SIMPLEX_GLSL}

    uniform float uTime;
    uniform vec3  uRippleOrigin;   // point on unit sphere
    uniform float uRippleAge;      // seconds since trigger
    uniform float uRippleStrength; // 0..1
    uniform float uMouseInfluence; // 0..1 hover proximity
    uniform vec3  uMouseSphere;    // mouse projected onto sphere

    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vWorldPos;
    varying float vNoise;

    void main() {
      vec3 baseNormal = normalize(position);

      /* ── BREATHING BLOB DISPLACEMENT ── */
      float slowTime = uTime * 0.22;
      float noise1   = snoise(baseNormal * 1.8 + vec3(slowTime, slowTime * 0.7, 0.0));
      float noise2   = snoise(baseNormal * 3.5 - vec3(0.0, slowTime * 0.4, slowTime * 0.9)) * 0.4;
      float baseDisp = (noise1 + noise2) * 0.08;

      /* ── MOUSE PROXIMITY WARP ── */
      float mouseAngDist = acos(clamp(dot(baseNormal, normalize(uMouseSphere)), -1.0, 1.0));
      float mouseBulge   = max(0.0, 1.0 - mouseAngDist * 3.0) * uMouseInfluence * 0.12;

      /* ── RIPPLE WAVE ── */
      float rippleAngDist = acos(clamp(dot(baseNormal, uRippleOrigin), -1.0, 1.0));
      float rippleFalloff = exp(-rippleAngDist * 2.2);
      float rippleDecay   = exp(-uRippleAge * 1.8);
      float rippleWave    = sin(rippleAngDist * 10.0 - uRippleAge * 8.0)
                          * rippleFalloff
                          * rippleDecay
                          * uRippleStrength
                          * 0.14;

      /* ── TOTAL DISPLACEMENT ── */
      float totalDisp = baseDisp + mouseBulge + rippleWave;
      vec3 displaced  = position + baseNormal * totalDisp;

      /* ── COMPUTE DISPLACED NORMAL (finite diff) ── */
      vec3 tangent  = normalize(cross(baseNormal, vec3(0.0, 1.0, 0.001)));
      vec3 bitangent = normalize(cross(baseNormal, tangent));
      float eps = 0.01;

      vec3 n2 = normalize(baseNormal + tangent * eps);
      vec3 n3 = normalize(baseNormal + bitangent * eps);

      float d2 = (snoise(n2 * 1.8 + vec3(slowTime, slowTime*0.7, 0.0))
               + snoise(n2 * 3.5 - vec3(0.0, slowTime*0.4, slowTime*0.9))*0.4) * 0.08;
      float d3 = (snoise(n3 * 1.8 + vec3(slowTime, slowTime*0.7, 0.0))
               + snoise(n3 * 3.5 - vec3(0.0, slowTime*0.4, slowTime*0.9))*0.4) * 0.08;

      vec3 p2 = (baseNormal + tangent  * eps) * (1.0 + d2 + mouseBulge);
      vec3 p3 = (baseNormal + bitangent * eps) * (1.0 + d3 + mouseBulge);

      vec3 dispNormal = normalize(cross(p2 - displaced, p3 - displaced));

      vNormal   = normalize(normalMatrix * dispNormal);
      vWorldPos = (modelMatrix * vec4(displaced, 1.0)).xyz;
      vViewDir  = cameraPosition - vWorldPos;
      vNoise    = noise1 * 0.5 + 0.5;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
    }
  `;

  /* ── FRAGMENT SHADER ── */
  const fragmentShader = `
    varying vec3  vNormal;
    varying vec3  vViewDir;
    varying vec3  vWorldPos;
    varying float vNoise;

    // Point light helper
    vec3 calcPointLight(vec3 N, vec3 V, vec3 R,
                        vec3 lightPos, vec3 lightColor, float intensity,
                        float specPow) {
      vec3  L    = normalize(lightPos - vWorldPos);
      float diff = max(dot(N, L), 0.0);
      float spec = pow(max(dot(R, L), 0.0), specPow);
      float dist = length(lightPos - vWorldPos);
      float att  = 1.0 / (1.0 + 0.18 * dist + 0.06 * dist * dist);
      return lightColor * intensity * att * (spec * 1.8 + diff * 0.15);
    }

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(vViewDir);
      vec3 R = reflect(-V, N);

      /* ── FRESNEL ── */
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.5);

      /* ── FAKE SKY ENVIRONMENT ── */
      // Map reflection direction to a procedural "sky"
      float sky = R.y * 0.5 + 0.5;
      vec3 skyTop    = vec3(0.78, 0.82, 0.88);  // cool silver-blue
      vec3 skyBottom = vec3(0.04, 0.04, 0.05);  // near black
      vec3 skyColor  = mix(skyBottom, skyTop, pow(sky, 0.6));

      // Horizon glow
      float horizon  = exp(-abs(R.y) * 4.0);
      skyColor += vec3(0.15, 0.17, 0.22) * horizon * 0.5;

      /* ── LIGHT CONTRIBUTIONS ── */
      // Key (warm white, right)
      vec3 c  = calcPointLight(N, V, R, vec3(3.0, 3.0, 3.0),
                               vec3(1.0, 0.97, 0.93), 3.2, 96.0);
      // Fill (cool blue, left)
      c += calcPointLight(N, V, R, vec3(-3.0, 1.0, 2.0),
                          vec3(0.3, 0.55, 1.0), 1.6, 48.0);
      // Rim (orange, behind) — brand accent
      c += calcPointLight(N, V, R, vec3(0.0, -2.5, -3.0),
                          vec3(1.0, 0.34, 0.0), 2.5, 32.0);
      // Top bounce
      c += calcPointLight(N, V, R, vec3(0.0, 4.0, 0.0),
                          vec3(0.85, 0.88, 1.0), 1.0, 64.0);

      /* ── CHROME BASE ── */
      // Mix specular highlights with sky reflection
      vec3 chrome = mix(skyColor * 0.7, skyColor, fresnel) + c;

      /* ── SUBTLE IRIDESCENCE from noise ── */
      vec3 iridColor = mix(vec3(0.6, 0.8, 1.0), vec3(1.0, 0.6, 0.3), vNoise);
      chrome += iridColor * 0.06;

      /* ── EDGE BRIGHTENING ── */
      chrome += vec3(0.9, 0.92, 0.95) * fresnel * 0.4;

      /* ── TONE MAP & GAMMA ── */
      chrome = chrome / (chrome + vec3(1.0));        // Reinhard
      chrome = pow(max(chrome, 0.0), vec3(1.0/2.2)); // Gamma

      gl_FragColor = vec4(chrome, 1.0);
    }
  `;

  /* ── GEOMETRY ── */
  const geometry = new THREE.SphereGeometry(1.0, 128, 128);

  /* ── UNIFORMS ── */
  const uniforms = {
    uTime:           { value: 0.0 },
    uRippleOrigin:   { value: new THREE.Vector3(0, 1, 0) },
    uRippleAge:      { value: 999.0 },
    uRippleStrength: { value: 0.0 },
    uMouseInfluence: { value: 0.0 },
    uMouseSphere:    { value: new THREE.Vector3(0, 0, 1) },
  };

  /* ── MATERIAL ── */
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    side: THREE.FrontSide,
  });

  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  /* ── MOUSE INTERACTION ── */
  const mouse2D   = new THREE.Vector2(-999, -999);
  const raycaster = new THREE.Raycaster();
  let isHovering  = false;
  let targetInfluence = 0;
  let lastRippleTime  = -999;

  // Sphere for raycasting (unit sphere)
  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 32, 32),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  scene.add(hitSphere);

  container.addEventListener('mousemove', e => {
    const rect = container.getBoundingClientRect();
    mouse2D.x =  ((e.clientX - rect.left)  / rect.width)  * 2 - 1;
    mouse2D.y = -((e.clientY - rect.top)   / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse2D, camera);
    const hits = raycaster.intersectObject(hitSphere);

    if (hits.length > 0) {
      const pt = hits[0].point.clone().normalize();
      uniforms.uMouseSphere.value.copy(pt);

      // Trigger ripple every 180ms while moving
      const now = performance.now() / 1000;
      if (now - lastRippleTime > 0.18) {
        uniforms.uRippleOrigin.value.copy(pt);
        uniforms.uRippleAge.value      = 0;
        uniforms.uRippleStrength.value = 1.0;
        lastRippleTime = now;
      }
    }
  });

  container.addEventListener('mouseenter', () => { isHovering = true; });
  container.addEventListener('mouseleave', () => {
    isHovering = false;
    mouse2D.set(-999, -999);
  });

  // Click triggers strong ripple
  container.addEventListener('click', e => {
    const rect = container.getBoundingClientRect();
    mouse2D.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
    mouse2D.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse2D, camera);
    const hits = raycaster.intersectObject(hitSphere);
    if (hits.length > 0) {
      const pt = hits[0].point.clone().normalize();
      uniforms.uRippleOrigin.value.copy(pt);
      uniforms.uRippleAge.value      = 0;
      uniforms.uRippleStrength.value = 1.8; // stronger on click
    }
  });

  /* ── RESIZE ── */
  window.addEventListener('resize', () => {
    const w = container.offsetWidth;
    const h = container.offsetHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  /* ── ANIMATION LOOP ── */
  let prevTime = 0;

  function animate(timestamp) {
    requestAnimationFrame(animate);

    const t    = timestamp / 1000;
    const dt   = t - prevTime;
    prevTime   = t;

    uniforms.uTime.value = t;

    // Advance ripple age
    uniforms.uRippleAge.value += dt;

    // Fade ripple strength after ~2s
    const rAge = uniforms.uRippleAge.value;
    if (rAge < 3.0) {
      uniforms.uRippleStrength.value = Math.max(0, 1.0 - rAge / 2.0);
    } else {
      uniforms.uRippleStrength.value = 0;
    }

    // Smooth mouse influence
    targetInfluence = isHovering ? 1.0 : 0.0;
    uniforms.uMouseInfluence.value +=
      (targetInfluence - uniforms.uMouseInfluence.value) * 0.06;

    // Slow auto-rotation when not hovering
    const rotSpeed = isHovering ? 0.0008 : 0.0025;
    sphere.rotation.y += rotSpeed;
    sphere.rotation.x  = Math.sin(t * 0.11) * 0.04;

    // Subtle camera sway
    camera.position.x = Math.sin(t * 0.07) * 0.08;
    camera.position.y = Math.cos(t * 0.05) * 0.06;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}


/* ════════════════════════════════════════
   3. TYPEWRITER
════════════════════════════════════════ */
function initTypewriter() {
  const el = document.getElementById('typewriter-el');
  if (!el) return;

  const phrases = [
    'AI/ML Engineering Student',
    'Python & C Programmer',
    'Data Science Explorer',
    'DSA Problem Solver',
    'Future ML Engineer',
    'Career Point University 2028',
  ];

  let pi = 0, ci = 0, deleting = false;

  function tick() {
    const phrase = phrases[pi];
    if (!deleting) {
      el.textContent = phrase.slice(0, ++ci);
      if (ci === phrase.length) {
        deleting = true;
        setTimeout(tick, 2200);
        return;
      }
    } else {
      el.textContent = phrase.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
      }
    }
    setTimeout(tick, deleting ? 42 : 82);
  }

  setTimeout(tick, 1800);
}


/* ════════════════════════════════════════
   4. STAT COUNTERS
════════════════════════════════════════ */
function initCounters() {
  const els = document.querySelectorAll('.hstat-n[data-count]');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const max = +el.dataset.count;
      let n = 0;
      const step = () => {
        n += Math.ceil(max / 28);
        el.textContent = n >= max ? max : n;
        if (n < max) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: .5 });

  els.forEach(el => obs.observe(el));
}


/* ════════════════════════════════════════
   5. SCROLL REVEAL
════════════════════════════════════════ */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (!e.isIntersecting) return;
      setTimeout(() => e.target.classList.add('in-view'), i * 60);
      obs.unobserve(e.target);
    });
  }, { threshold: .07, rootMargin: '0px 0px -30px 0px' });

  els.forEach(el => obs.observe(el));
}


/* ════════════════════════════════════════
   6. SKILL BAR ANIMATIONS
════════════════════════════════════════ */
function initSkillBars() {
  const bars = document.querySelectorAll('.sk-fill');
  if (!bars.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const bar  = e.target;
      const card = bar.closest('.skill-card');
      const idx  = Array.from(document.querySelectorAll('.skill-card')).indexOf(card);
      setTimeout(() => {
        bar.style.width = bar.dataset.w + '%';
      }, idx * 90);
      obs.unobserve(bar);
    });
  }, { threshold: .3 });

  bars.forEach(b => obs.observe(b));
}


/* ════════════════════════════════════════
   7. NAVBAR — SCROLL BEHAVIOR
════════════════════════════════════════ */
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  let lastY = 0;
  nav.style.transition = 'transform .4s cubic-bezier(0.16,1,0.3,1), padding .3s ease';

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);
    nav.classList.toggle('hidden-nav', y > lastY && y > 120);
    lastY = y;
  }, { passive: true });
}


/* ════════════════════════════════════════
   8. HAMBURGER MENU
════════════════════════════════════════ */
function initHamburger() {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('nav-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    const [s1, s2] = btn.querySelectorAll('span');
    if (open) {
      s1.style.transform = 'translateY(3.5px) rotate(45deg)';
      s2.style.transform = 'translateY(-3.5px) rotate(-45deg)';
    } else {
      s1.style.transform = s2.style.transform = '';
    }
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.querySelectorAll('span').forEach(s => s.style.transform = '');
    });
  });
}


/* ════════════════════════════════════════
   9. CONTACT FORM
════════════════════════════════════════ */
function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('cfSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btnText = form.querySelector('.btn-text');
    const orig = btnText.textContent;
    btnText.textContent = 'SENDING...';
    form.querySelector('button').disabled = true;

    setTimeout(() => {
      if (success) success.classList.add('show');
      form.reset();
      btnText.textContent = '✅ SENT!';
      setTimeout(() => {
        btnText.textContent = orig;
        form.querySelector('button').disabled = false;
        if (success) success.classList.remove('show');
      }, 4000);
    }, 1200);
  });
}


/* ════════════════════════════════════════
   10. SMOOTH ANCHOR SCROLL
════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = (document.getElementById('nav')?.offsetHeight || 70) + 8;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset,
        behavior: 'smooth'
      });
    });
  });
}


/* ════════════════════════════════════════
   11. ACTIVE NAV HIGHLIGHT
════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      links.forEach(l => {
        const isActive = l.getAttribute('href') === '#' + id;
        l.style.color = isActive ? 'var(--text-bright)' : '';
      });
    });
  }, { threshold: .45 });

  sections.forEach(s => obs.observe(s));
});


/* ════════════════════════════════════════
   12. SKILL CARD TILT ON HOVER
════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `translateY(-4px) rotateX(${-y*7}deg) rotateY(${x*7}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
    card.style.transition = 'border-color .3s, transform .12s ease, box-shadow .3s';
  });
});


/* ════════════════════════════════════════
   13. ROADMAP CARD HOVER
════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.rm-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = '0 20px 50px rgba(0,0,0,.5)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '';
    });
  });
});
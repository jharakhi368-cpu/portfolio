'use client';

import { useEffect, useRef } from 'react';

const VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Slow, low-contrast fluid field. Two noise layers bend a ripple that grows
// from the pointer. The output stays close to the page background.
const FRAGMENT = `
precision mediump float;
uniform vec2 uRes;
uniform vec2 uPointer;
uniform float uTime;
uniform float uStrength;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.05;

  vec2 q = p * 1.35 + vec2(t, -t * 0.6);
  vec2 warp = vec2(
    fbm(q + vec2(1.7, 9.2) + t * 0.8),
    fbm(q + vec2(8.3, 2.8) - t * 0.7)
  );
  float field = fbm(q + 0.55 * warp);

  vec2 ptr = (uPointer - 0.5 * uRes) / uRes.y;
  float d = length(p - ptr);
  float ring = sin(d * 24.0 - uTime * 1.25) * exp(-d * 3.4);
  float swell = sin(d * 9.0 - uTime * 0.55) * exp(-d * 1.8);
  float energy = field + ring * 0.42 * uStrength + swell * 0.18;

  float band = smoothstep(0.46, 0.9, energy);
  float crest = pow(smoothstep(0.58, 0.97, energy), 3.0);

  vec3 base = vec3(0.031, 0.036, 0.037);
  vec3 blue = vec3(0.16, 0.28, 0.39);
  vec3 light = vec3(0.62, 0.69, 0.74);

  vec3 col = base + blue * band * 0.2 + light * crest * 0.085;

  float vignette = smoothstep(1.2, 0.25, length(p * vec2(0.92, 1.28)));
  col *= mix(0.35, 1.0, vignette);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function RippleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Phones and tablets keep the static CSS ground. It costs no GPU time.
    const compact = window.matchMedia('(pointer: coarse), (max-width: 760px)').matches;
    if (reduced || compact) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'aPos');
    const uRes = gl.getUniformLocation(program, 'uRes');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uStrength = gl.getUniformLocation(program, 'uStrength');

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const pointer = { x: 0.5, y: 0.5 };
    const target = { x: 0.5, y: 0.5 };
    let strength = 0;
    let strengthTarget = 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // Render below CSS size. The field is soft, so extra pixels add little.
      const scale = 0.6;
      width = Math.max(1, Math.round(rect.width * scale));
      height = Math.max(1, Math.round(rect.height * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      target.x = width * 0.5;
      target.y = height * 0.5;
      pointer.x = target.x;
      pointer.y = target.y;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width) * width;
      target.y = (1 - (event.clientY - rect.top) / rect.height) * height;
      strengthTarget = 1;
    };
    const onPointerLeave = () => {
      strengthTarget = 0;
    };

    const draw = (now: number) => {
      if (!visible || document.hidden) {
        frame = 0;
        return;
      }
      pointer.x += (target.x - pointer.x) * 0.045;
      pointer.y += (target.y - pointer.y) * 0.045;
      strength += (strengthTarget - strength) * 0.035;

      gl.uniform2f(uRes, width, height);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform1f(uStrength, strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      frame = window.requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (!frame && visible && !document.hidden) {
        start = performance.now();
        frame = window.requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        startLoop();
      }
    };

    resize();
    startLoop();

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) startLoop();
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return <canvas ref={canvasRef} className="pf-hero__ripple" aria-hidden="true" />;
}

import { useEffect, useRef, useState } from 'react'
import { runWhileVisible, useReducedMotion } from '../lib/motion'

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

/* Morning dew on a window. The photo behind is blurred by the mist, sharp
   inside each drop, and sharp wherever the visitor wipes the glass. */
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uPhoto, uWipe;
uniform vec2 uRes;
uniform float uTime, uMist;
out vec4 color;

float hash(vec2 p){ p = fract(p * vec2(127.31, 311.73)); p += dot(p, p + 34.21); return fract(p.x * p.y); }

// xy: which way the drop bends light, z: how much of a drop is here
vec3 beads(vec2 p, float scale, float seed){
  vec2 g = p * scale, id = floor(g), f = fract(g) - .5;
  float a = hash(id + seed), b = hash(id + seed + 7.7), c = hash(id + seed + 3.1);
  float age = fract(uTime * .022 + a * 9.);
  float r = mix(.06, .36, c * c * c) * smoothstep(0., .25, age) * smoothstep(1., .85, age);
  vec2 d = f - (vec2(a, b) - .5) * .34;
  d.x *= 1.08;
  float l = length(d) / max(r, .001);
  return vec3(d / max(r, .001), smoothstep(1., .82, l));
}

// Drops that run down and leave a clean track. w: how clean the glass is
vec4 runners(vec2 p, float cols, float seed){
  float x = p.x * cols, id = floor(x), h = hash(vec2(id, seed));
  float t = uTime * mix(.035, .085, h) + h * 11.;
  float lap = floor(t);
  float h2 = hash(vec2(id + lap * 3., seed + 4.));
  float fall = fract(t); fall = fall * fall * (3. - 2. * fall);
  float y = 1.25 - fall * 1.6;
  float cx = .5 + (h2 - .5) * .5 + sin(p.y * 17. + h2 * 9.) * .05;
  vec2 d = vec2((fract(x) - cx) / cols, p.y - y);
  float r = mix(.010, .019, h2);
  vec2 e = d / vec2(r, r * (d.y > 0. ? 1.9 : 1.));
  float drop = smoothstep(1., .8, length(e));
  float up = d.y;
  float track = smoothstep(r * .85, r * .4, abs(d.x)) * step(0., up) * smoothstep(.55, .0, up);
  return vec4(e, drop, track);
}

vec2 photoUv(vec2 p, float asp){
  // On phones the photo fills the top of the section and fades into navy
  float w = asp > 1. ? max(.8, .6 * asp) : max(asp, .58);
  float x0 = asp > 1. ? asp - w : (asp - w) * .45;
  float h = w / .8;
  return vec2((p.x - x0) / w, ((1. - p.y) + max(0., h - 1.) * .30) / h);
}

vec3 misty(vec2 uv, float mist){
  vec3 sum = vec3(0.);
  float lod = mist * 4.6, rad = mist * .034;
  for (int i = 0; i < 9; i++) {
    float a = float(i) * 2.39996, r = sqrt(float(i) / 9.) * rad;
    sum += textureLod(uPhoto, uv + vec2(cos(a), sin(a) * .8) * r, lod).rgb;
  }
  return sum / 9.;
}

void main(){
  vec2 s = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(s.x * asp, s.y);

  vec3 b1 = beads(p, 15., 1.), b2 = beads(p + 3.3, 31., 5.), b3 = beads(p + 9.1, 58., 8.);
  vec4 r1 = runners(p, 8., 2.), r2 = runners(p + .37, 13., 6.);
  vec2 bend = b1.xy * b1.z;
  bend = mix(bend, b2.xy, b2.z * (1. - b1.z));
  bend = mix(bend, b3.xy, b3.z * .7 * (1. - max(b1.z, b2.z)));
  bend = mix(bend, r2.xy, r2.z); bend = mix(bend, r1.xy, r1.z);
  float drop = max(max(max(b1.z, b2.z), b3.z * .7), max(r1.z, r2.z));

  float keep = asp > 1. ? smoothstep(.12, .62, s.x) : smoothstep(.2, .5, s.y);
  drop *= mix(.35, 1., keep);

  // Keep the drops off his face
  vec2 at = photoUv(p, asp) - vec2(.52, .345);
  float face = smoothstep(.15, .25, length(at * vec2(.95, 1.)));
  drop *= face;

  float side = asp > 1. ? smoothstep(.60, .30, s.x) : smoothstep(.66, .44, s.y);
  float wiped = texture(uWipe, vec2(s.x, 1. - s.y)).a;
  float clear = max(max(wiped, max(r1.w, r2.w) * .85), (1. - face) * (1. - uMist));
  float mist = max(side, uMist) * (1. - clear * .92);
  mist = max(mist, .06 * (1. - wiped));

  vec2 uv = photoUv(p, asp);
  vec3 c = misty(uv - bend * drop * .11, mix(mist, 0., drop));

  // Navy behind the words, with the blue light left to glow on his side
  c = mix(c, vec3(.039, .078, .188), side * .62);
  c += mist * .035;

  float edge = length(bend);
  c *= 1. - drop * .38 * smoothstep(.5, 1., edge);
  c += drop * smoothstep(.42, .05, length(bend - vec2(-.34, .46))) * .55;
  c += drop * smoothstep(.6, 1., dot(bend, vec2(.4, -.8))) * .18 * vec3(1., .79, .24);
  color = vec4(c, 1.);
}`

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
  return shader
}

/** Photo behind dewy glass. Older phones, and people who ask for less motion,
    see the plain photo that sits underneath. */
export default function DewGlass({ alt }: { alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const still = useReducedMotion()

  useEffect(() => {
    const el = canvas.current
    const host = el?.parentElement?.parentElement
    if (!el || !host || still) return
    const gl = el.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return

    let stop = () => {}
    let gone = false
    const wipe = document.createElement('canvas')
    wipe.width = 192
    wipe.height = 192
    const pen = wipe.getContext('2d')!
    let last: [number, number] | null = null

    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const at: [number, number] = [
        ((e.clientX - box.left) / box.width) * wipe.width,
        ((e.clientY - box.top) / box.height) * wipe.height,
      ]
      const from = last ?? at
      const ratio = box.height / box.width
      pen.save()
      pen.scale(ratio, 1)
      pen.lineCap = 'round'
      for (const [width, alpha] of [[34, 0.12], [24, 0.22], [14, 0.4]]) {
        pen.strokeStyle = `rgba(255,255,255,${alpha})`
        pen.lineWidth = width
        pen.beginPath()
        pen.moveTo(from[0] / ratio, from[1])
        pen.lineTo(at[0] / ratio + 0.01, at[1])
        pen.stroke()
      }
      pen.restore()
      last = at
    }
    const onLeave = () => {
      last = null
    }

    const image = new Image()
    image.onload = () => {
      if (gone) return
      let program: WebGLProgram
      try {
        program = gl.createProgram()!
        gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
        gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG))
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
      } catch {
        return
      }
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const p = gl.getAttribLocation(program, 'p')
      gl.enableVertexAttribArray(p)
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
      const at = (name: string) => gl.getUniformLocation(program, name)
      const uRes = at('uRes')
      const uTime = at('uTime')
      const uMist = at('uMist')
      gl.uniform1i(at('uPhoto'), 0)
      gl.uniform1i(at('uWipe'), 1)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

      let mist = 1
      let shown = false
      stop = runWhileVisible(el, (time, delta) => {
        // Capped so it stays light on phones
        const scale = Math.min(window.devicePixelRatio || 1, 1.25, 1500 / Math.max(1, el.clientWidth))
        const w = Math.round(el.clientWidth * scale)
        const h = Math.round(el.clientHeight * scale)
        if (el.width !== w || el.height !== h) {
          el.width = w
          el.height = h
          gl.viewport(0, 0, w, h)
        }
        // The glass clears by itself once the section is properly in view
        const box = el.getBoundingClientRect()
        const inView = box.top < window.innerHeight * 0.55
        mist += ((inView ? 0 : 1) - mist) * Math.min(1, delta * 0.9)
        pen.globalCompositeOperation = 'destination-out'
        pen.fillStyle = `rgba(0,0,0,${Math.min(1, delta * 0.22 + 0.002)})`
        pen.fillRect(0, 0, wipe.width, wipe.height)
        pen.globalCompositeOperation = 'source-over'
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wipe)
        gl.uniform2f(uRes, w, h)
        gl.uniform1f(uTime, (time % 2000) + 40)
        gl.uniform1f(uMist, mist)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        if (!shown) {
          shown = true
          setReady(true)
        }
      })
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
    }
    image.src = `/images/photos/morning-dew-${window.innerWidth < 768 ? 800 : 1600}.webp`

    const lost = () => setReady(false)
    el.addEventListener('webglcontextlost', lost)
    return () => {
      gone = true
      stop()
      el.removeEventListener('webglcontextlost', lost)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [still])

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-navy">
      <img
        src="/images/photos/morning-dew-800.webp"
        srcSet="/images/photos/morning-dew-800.webp 800w, /images/photos/morning-dew-1600.webp 1600w"
        sizes="(min-width: 1024px) 60vw, 100vw"
        alt={alt}
        loading="lazy"
        className="absolute right-0 top-0 h-[72%] w-full object-cover object-[50%_30%] lg:h-full lg:w-[60%]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-navy from-35% to-transparent to-65% lg:bg-gradient-to-r lg:via-navy/60"
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}

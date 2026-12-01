// Camera motion blur (MOTION.md: fast moves get blur): one direction for the whole frame, the screen travel of
// the camera's aim point over a 180-degree shutter. Cheap and right for pans, whips and glides; zero cost
// when the camera is slow (the shader returns the input untouched).
import { Effect, EffectAttribute } from "postprocessing";
import { Uniform, Vector2 } from "three";

const frag = /* glsl */ `
uniform vec2 uDir;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (dot(uDir, uDir) < 1e-7) { outputColor = inputColor; return; }
  // per-pixel jitter of the tap positions turns visible stepping into fine grain
  float j = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 24; i++) {
    float t = (float(i) + j) / 24.0 - 0.5;
    acc += texture2D(inputBuffer, uv + uDir * t);
  }
  outputColor = acc / 24.0;
}`;

export class MotionBlurEffect extends Effect {
  constructor() {
    super("MotionBlurEffect", frag, { attributes: EffectAttribute.CONVOLUTION, uniforms: new Map([["uDir", new Uniform(new Vector2())]]) });
  }
  /** blur vector in UV units (screen travel during the shutter). Only fast moves blur (MOTION.md: above about
   *  4 % of the frame per frame): the first 1.2 % of travel per half frame is ignored, so glides stay sharp. */
  set dir(d: Vector2) {
    const u = this.uniforms.get("uDir")!.value as Vector2;
    const len = d.length() - 0.012;
    if (len <= 0.002) u.set(0, 0);
    else u.copy(d).setLength(Math.min(len, 0.12));
  }
}

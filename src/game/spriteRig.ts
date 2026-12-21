// Articulated 2.5D Strip/Region Mesh Animator for Projekt Kronmark
// Zero-dependency Canvas 2D rig: exact alpha-bottom grounding (0px float),
// multi-layer ambient-occlusion contact shadows, alternating left/right leg stride,
// quadruped gallop, 3-beat melee wind-up/strike/settle, ranged/spell recoil & hit stagger.

export type RigProfile = "biped" | "quadruped" | "winged" | "prop";
export type RigState = "idle" | "walk" | "gallop" | "melee" | "ranged" | "spell" | "hit" | "death";

export interface SpriteMetrics {
  footAnchorY: number;
  topAnchorY: number;
  leftAnchorX: number;
  rightAnchorX: number;
  bodyHeightFrac: number;
  footSpanFrac: number;
}

export interface ContactShadowOpts {
  leftOffsetX?: number;
  rightOffsetX?: number;
  leftLift?: number;
  rightLift?: number;
  alpha?: number;
}

export interface RigDrawParams {
  img: HTMLImageElement;
  x: number;
  y: number;
  drawH: number;
  flipX?: 1 | -1;
  profile?: RigProfile;
  state: RigState;
  timeSec: number;
  phase?: number;
  stridePhase?: number;
  actionProgress?: number;
  hitFlash?: boolean;
  reducedMotion?: boolean;
  drawShadow?: boolean;
  shadowAlpha?: number;
}

const DEFAULT_METRICS: SpriteMetrics = {
  footAnchorY: 0.94,
  topAnchorY: 0.08,
  leftAnchorX: 0.2,
  rightAnchorX: 0.8,
  bodyHeightFrac: 0.86,
  footSpanFrac: 0.42,
};

const metricsCache = new Map<string, SpriteMetrics>();
let scanCanvas: HTMLCanvasElement | null = null;
let scanCtx: CanvasRenderingContext2D | null = null;

export function getSpriteMetrics(img: HTMLImageElement): SpriteMetrics {
  const key = img.currentSrc || img.src;
  const cached = metricsCache.get(key);
  if (cached !== undefined) return cached;
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0 || typeof document === "undefined") {
    return DEFAULT_METRICS;
  }
  try {
    if (!scanCanvas) {
      scanCanvas = document.createElement("canvas");
      scanCanvas.width = 64;
      scanCanvas.height = 64;
      scanCtx = scanCanvas.getContext("2d", { willReadFrequently: true });
    }
    if (!scanCtx) return DEFAULT_METRICS;
    const sw = 64;
    const sh = 64;
    scanCtx.clearRect(0, 0, sw, sh);
    scanCtx.drawImage(img, 0, 0, sw, sh);
    const data = scanCtx.getImageData(0, 0, sw, sh).data;

    let minY = sh;
    let maxY = 0;
    let minX = sw;
    let maxX = 0;
    for (let py = 0; py < sh; py++) {
      let rowOpaque = false;
      for (let px = 0; px < sw; px++) {
        if (data[(py * sw + px) * 4 + 3] > 18) {
          rowOpaque = true;
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
        }
      }
      if (rowOpaque) {
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
    }
    if (maxY <= minY || maxX <= minX) {
      metricsCache.set(key, DEFAULT_METRICS);
      return DEFAULT_METRICS;
    }

    // Measure horizontal span of the bottom 12% of the visible body (boots / hooves / paws)
    const footBandTop = Math.max(minY, Math.floor(maxY - (maxY - minY) * 0.14));
    let fMinX = sw;
    let fMaxX = 0;
    for (let py = footBandTop; py <= maxY; py++) {
      for (let px = 0; px < sw; px++) {
        if (data[(py * sw + px) * 4 + 3] > 24) {
          if (px < fMinX) fMinX = px;
          if (px > fMaxX) fMaxX = px;
        }
      }
    }

    const footAnchorY = Math.min(1, Math.max(0.6, (maxY + 1) / sh));
    const topAnchorY = Math.max(0, Math.min(footAnchorY - 0.15, minY / sh));
    const leftAnchorX = Math.max(0, minX / sw);
    const rightAnchorX = Math.min(1, (maxX + 1) / sw);
    const footSpanFrac = fMaxX > fMinX ? Math.max(0.18, Math.min(0.85, (fMaxX - fMinX + 1) / sw)) : (rightAnchorX - leftAnchorX) * 0.65;

    const m: SpriteMetrics = {
      footAnchorY,
      topAnchorY,
      leftAnchorX,
      rightAnchorX,
      bodyHeightFrac: Math.max(0.2, footAnchorY - topAnchorY),
      footSpanFrac,
    };
    metricsCache.set(key, m);
    return m;
  } catch {
    return DEFAULT_METRICS;
  }
}

export function getSpriteFootAnchorY(img: HTMLImageElement): number {
  return getSpriteMetrics(img).footAnchorY;
}

export function profileForUnit(unitId: string): RigProfile {
  if (unitId === "rider" || unitId === "wolf" || unitId === "hero") return "quadruped";
  if (unitId === "wyrm") return "winged";
  return "biped";
}

export function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  drawW: number,
  drawH: number,
  metrics: SpriteMetrics,
  opts?: ContactShadowOpts,
): void {
  const alpha = opts?.alpha ?? 1;
  if (alpha <= 0.01) return;

  const spanW = drawW * Math.max(0.32, metrics.rightAnchorX - metrics.leftAnchorX);
  const footW = drawW * Math.max(0.24, metrics.footSpanFrac);
  const rxOuter = Math.max(12, spanW * 0.56);
  const ryOuter = Math.max(4.5, drawH * 0.095);

  ctx.save();
  ctx.globalAlpha *= alpha;

  // 1. Wide soft ambient-occlusion ground darkening (blends sprite into grass/dirt/stone)
  ctx.save();
  ctx.translate(x, y + 1);
  ctx.scale(1, ryOuter / rxOuter);
  const ao = ctx.createRadialGradient(0, 0, rxOuter * 0.12, 0, 0, rxOuter);
  ao.addColorStop(0, "rgba(4, 3, 6, 0.48)");
  ao.addColorStop(0.55, "rgba(5, 4, 8, 0.28)");
  ao.addColorStop(1, "rgba(5, 4, 8, 0)");
  ctx.fillStyle = ao;
  ctx.beginPath();
  ctx.arc(0, 0, rxOuter, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Directional cast shadow core directly beneath the mass
  ctx.fillStyle = "rgba(4, 3, 6, 0.52)";
  ctx.beginPath();
  ctx.ellipse(x + 3.2, y + 1.0, Math.max(10, spanW * 0.40), Math.max(3.4, drawH * 0.062), 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Individual boot / hoof / paw contact pools (tight dark AO right where feet touch soil)
  const sep = Math.max(4.5, footW * 0.26);
  const lOff = opts?.leftOffsetX ?? 0;
  const rOff = opts?.rightOffsetX ?? 0;
  const lLift = Math.max(0, Math.min(1, opts?.leftLift ?? 0));
  const rLift = Math.max(0, Math.min(1, opts?.rightLift ?? 0));

  const footRx = Math.max(5.5, footW * 0.25);
  const footRy = Math.max(2.3, drawH * 0.036);

  ctx.fillStyle = `rgba(2, 2, 4, ${(0.76 - lLift * 0.36).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(x - sep + lOff, y + 0.4, footRx * (1 - lLift * 0.16), footRy * (1 - lLift * 0.18), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(2, 2, 4, ${(0.76 - rLift * 0.36).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(x + sep + rOff, y + 0.4, footRx * (1 - rLift * 0.16), footRy * (1 - rLift * 0.18), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawRiggedSprite(ctx: CanvasRenderingContext2D, p: RigDrawParams): void {
  const { img, x, y, drawH, state, timeSec } = p;
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) return;

  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  const drawW = drawH * (nw / nh);
  const m = getSpriteMetrics(img);
  const flipX: 1 | -1 = p.flipX ?? 1;
  const profile: RigProfile = p.profile ?? "biped";
  const phase = p.phase ?? 0;
  const stride = p.stridePhase ?? timeSec * 11;
  const prog = Math.max(0, Math.min(1, p.actionProgress ?? 0));
  const reduced = Boolean(p.reducedMotion);

  // Death: grounded collapse into the floor plane around exact foot contact
  if (state === "death") {
    const ease = 1 - Math.pow(1 - prog, 2);
    const fade = Math.max(0, 1 - Math.pow(prog, 1.45));
    if (p.drawShadow !== false) {
      drawContactShadow(ctx, x, y, drawW * (1 + ease * 0.25), drawH, m, { alpha: fade * 0.85 * (p.shadowAlpha ?? 1) });
    }
    ctx.save();
    ctx.globalAlpha *= fade;
    ctx.translate(x, y + ease * 3);
    ctx.rotate(-flipX * ease * 1.18);
    ctx.scale(flipX * (1 + ease * 0.08), Math.max(0.55, 1 - ease * 0.34));
    ctx.drawImage(img, -drawW * 0.5, -drawH * m.footAnchorY, drawW, drawH);
    ctx.restore();
    return;
  }

  // Compute articulated motion parameters per state
  let leftLegDx = 0;
  let leftLegDy = 0;
  let leftLegRot = 0;
  let rightLegDx = 0;
  let rightLegDy = 0;
  let rightLegRot = 0;
  let leftLiftNorm = 0;
  let rightLiftNorm = 0;

  let hipDipY = 0;
  let torsoShearX = 0; // Negative tilts top forward (+X in facing space)
  let torsoScaleX = 1;
  let torsoScaleY = 1;
  let headShearX = 0;
  let headBobY = 0;

  const isQuad = profile === "quadruped";
  const isWinged = profile === "winged";
  const isProp = profile === "prop";

  if (!reduced && !isProp) {
    if (state === "walk" || state === "gallop") {
      const strideAmpX = drawW * (isQuad ? 0.095 : 0.085);
      const liftAmpY = drawH * (isQuad ? 0.048 : 0.042);
      const swingRad = isQuad ? 0.17 : 0.15;

      // Left / Front leg cycle
      const lSin = Math.sin(stride);
      const lCos = Math.cos(stride);
      leftLegDx = lSin * strideAmpX;
      leftLiftNorm = Math.max(0, lCos);
      leftLegDy = -leftLiftNorm * liftAmpY; // 0 during stance half -> firmly planted!
      leftLegRot = -lSin * swingRad;

      // Right / Rear leg cycle (exact opposite phase for biped, gallop phase for horse/wolf)
      const rPhase = stride + (isQuad ? Math.PI * 0.78 : Math.PI);
      const rSin = Math.sin(rPhase);
      const rCos = Math.cos(rPhase);
      rightLegDx = rSin * strideAmpX;
      rightLiftNorm = Math.max(0, rCos);
      rightLegDy = -rightLiftNorm * liftAmpY;
      rightLegRot = -rSin * swingRad;

      // Weight settles downward slightly on each footfall (never floating upward!)
      hipDipY = Math.abs(lSin) * drawH * 0.015;
      // Forward running lean + shoulder counter-swing
      torsoShearX = (isQuad ? -0.085 : -0.105) + rCos * 0.028;
      torsoScaleY = 1 - Math.abs(lSin) * 0.016;
      torsoScaleX = 1 + Math.abs(lSin) * 0.012;
      // Cape / crest billows behind with wind + gallop counter-rock
      headShearX = 0.075 + Math.sin(timeSec * 8.5 + phase) * 0.045;
      headBobY = Math.sin(stride * 2) * drawH * 0.008;
    } else if (state === "melee") {
      // 3-beat heavy strike: Wind-up (0..0.25) -> Explosive Strike (0.25..0.55) -> Follow-through (0.55..1.0)
      if (prog < 0.25) {
        const w = Math.sin((prog / 0.25) * Math.PI * 0.5);
        leftLegDx = -drawW * 0.03 * w;
        rightLegDx = drawW * 0.04 * w;
        hipDipY = drawH * 0.018 * w;
        torsoShearX = 0.19 * w; // Lean back to wind up
        torsoScaleY = 1 - 0.035 * w;
        headShearX = 0.08 * w;
      } else if (prog < 0.55) {
        const s = (prog - 0.25) / 0.30;
        const snap = 1 - Math.pow(1 - s, 3);
        leftLegDx = -drawW * 0.03 * (1 - snap) + drawW * 0.06 * snap;
        rightLegDx = drawW * 0.04 - drawW * 0.03 * snap;
        leftLegRot = -0.12 * snap;
        torsoShearX = 0.19 * (1 - snap) - 0.26 * snap; // Explosive forward strike shear
        torsoScaleX = 1 + 0.065 * snap;
        torsoScaleY = 1 - 0.02 * snap;
        headShearX = -0.09 * snap;
      } else {
        const r = (prog - 0.55) / 0.45;
        const ease = 1 - (r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2);
        leftLegDx = drawW * 0.06 * ease;
        leftLegRot = -0.12 * ease;
        torsoShearX = -0.26 * ease;
        torsoScaleX = 1 + 0.065 * ease;
        headShearX = -0.09 * ease;
      }
    } else if (state === "ranged" || state === "spell") {
      // Distinct brace/draw -> crisp recoil snap -> grounded recovery
      if (prog < 0.38) {
        const b = Math.sin((prog / 0.38) * Math.PI * 0.5);
        leftLegDx = -drawW * 0.025 * b;
        rightLegDx = drawW * 0.025 * b;
        torsoShearX = 0.13 * b;
        torsoScaleX = 1 + 0.03 * b;
        torsoScaleY = 1 - 0.018 * b;
        headShearX = 0.05 * b;
      } else {
        const r = (prog - 0.38) / 0.62;
        const snap = Math.sin(Math.min(1, r * 2.2) * Math.PI) * (1 - r);
        torsoShearX = (state === "spell" ? -0.14 : 0.08) * snap;
        headShearX = -0.06 * snap;
      }
    } else if (state === "hit") {
      // Feet stay braced on floor while upper body whips back from impact
      const kick = Math.sin(Math.min(1, prog * 2.6) * Math.PI * 0.5) * (1 - prog);
      leftLegDx = -drawW * 0.02 * kick;
      rightLegDx = drawW * 0.02 * kick;
      hipDipY = drawH * 0.014 * kick;
      torsoShearX = 0.24 * kick; // Whip backward
      headShearX = 0.14 * kick;
      torsoScaleX = 1 - 0.03 * kick;
    } else {
      // IDLE: Feet 100% pinned to ground (0px movement!), upper torso breathes & sways, cape trails in wind
      const breath = Math.sin(timeSec * 2.3 + phase);
      const sway = Math.cos(timeSec * 1.45 + phase * 1.3);
      const wind = Math.sin(timeSec * 3.1 + phase * 0.8);
      if (isWinged) {
        const wing = Math.sin(timeSec * 3.6 + phase);
        torsoScaleY = 1 + wing * 0.032;
        torsoScaleX = 1 - wing * 0.022;
        torsoShearX = sway * 0.028;
        headShearX = wind * 0.045;
        headBobY = -wing * drawH * 0.012;
      } else {
        torsoScaleY = 1 + breath * 0.018;
        torsoScaleX = 1 - breath * 0.009;
        torsoShearX = sway * 0.02;
        headShearX = wind * 0.036;
        headBobY = -breath * drawH * 0.005;
      }
    }
  }

  // Draw rich multi-layer AO contact shadow directly beneath the feet/hooves
  if (p.drawShadow !== false) {
    drawContactShadow(ctx, x, y, drawW, drawH, m, {
      leftOffsetX: leftLegDx * flipX,
      rightOffsetX: rightLegDx * flipX,
      leftLift: leftLiftNorm,
      rightLift: rightLiftNorm,
      alpha: p.shadowAlpha ?? 1,
    });
  }

  // Compute source/destination anatomical band coordinates
  const scaleX = drawW / nw;
  const scaleY = drawH / nh;
  const baseLeft = -drawW * 0.5;
  const baseTop = -drawH * m.footAnchorY;

  const srcTop = Math.max(0, Math.floor(m.topAnchorY * nh) - 2);
  const srcFoot = Math.min(nh, Math.ceil(m.footAnchorY * nh) + 1);
  const visSrcH = Math.max(8, srcFoot - srcTop);

  const legFrac = isQuad ? 0.36 : isWinged ? 0.22 : 0.34;
  const torsoFrac = isQuad ? 0.34 : 0.36;

  const srcHip = Math.max(srcTop + 4, Math.min(srcFoot - 4, Math.round(srcFoot - visSrcH * legFrac)));
  const srcShoulder = Math.max(srcTop + 3, Math.min(srcHip - 3, Math.round(srcHip - visSrcH * torsoFrac)));
  const midSrcX = Math.max(4, Math.min(nw - 4, Math.round(nw * ((m.leftAnchorX + m.rightAnchorX) * 0.5))));

  const hipLocalY = baseTop + srcHip * scaleY;
  const shoulderLocalY = baseTop + srcShoulder * scaleY;
  const midLocalX = baseLeft + midSrcX * scaleX;
  const seamOverlapSrc = 3; // Prevents any subpixel gap between animated strips

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, 1);

  if (p.hitFlash) {
    ctx.filter = "brightness(1.85) saturate(1.2)";
  }

  if (isProp) {
    ctx.drawImage(img, baseLeft, baseTop, drawW, drawH);
    ctx.restore();
    return;
  }

  // --- BAND 1: SPLIT LEFT & RIGHT LEGS (pinned at ground during idle, alternating stride during walk/gallop) ---
  const legSrcY = Math.max(0, srcHip - seamOverlapSrc);
  const legSrcH = Math.max(2, srcFoot - legSrcY);
  const legDstH = legSrcH * scaleY;
  const legDstTopRelHip = -seamOverlapSrc * scaleY;

  const drawHalfLeg = (
    isRight: boolean,
    dx: number,
    dy: number,
    rot: number,
  ) => {
    const sx = isRight ? Math.max(0, midSrcX - 2) : 0;
    const sw = isRight ? nw - sx : Math.min(nw, midSrcX + 2);
    const dstX = baseLeft + sx * scaleX - midLocalX;
    const dstW = sw * scaleX;

    ctx.save();
    ctx.translate(midLocalX + dx, hipLocalY + hipDipY * 0.35 + dy);
    if (rot !== 0) ctx.rotate(rot);
    ctx.drawImage(img, sx, legSrcY, sw, legSrcH, dstX, legDstTopRelHip, dstW, legDstH);
    ctx.restore();
  };

  // Draw the trailing leg behind and the leading leg in front
  if (leftLegDx <= rightLegDx) {
    drawHalfLeg(false, leftLegDx, leftLegDy, leftLegRot);
    drawHalfLeg(true, rightLegDx, rightLegDy, rightLegRot);
  } else {
    drawHalfLeg(true, rightLegDx, rightLegDy, rightLegRot);
    drawHalfLeg(false, leftLegDx, leftLegDy, leftLegRot);
  }

  // --- BAND 2: MID-TORSO & WEAPON (breathing, forward lean, melee shear, hit whip) ---
  const torsoSrcY = Math.max(0, srcShoulder - seamOverlapSrc);
  const torsoSrcH = Math.max(2, Math.min(nh - torsoSrcY, srcHip - torsoSrcY + seamOverlapSrc));
  const torsoDstH = torsoSrcH * scaleY;
  const torsoDstTopRelHip = (torsoSrcY - srcHip) * scaleY;

  ctx.save();
  ctx.translate(midLocalX, hipLocalY + hipDipY);
  ctx.transform(torsoScaleX, 0, torsoShearX, torsoScaleY, 0, 0);
  ctx.drawImage(img, 0, torsoSrcY, nw, torsoSrcH, baseLeft - midLocalX, torsoDstTopRelHip, drawW, torsoDstH);
  ctx.restore();

  // --- BAND 3: HEAD, CREST & CAPE (locked to deformed shoulder seam + independent wind/head motion) ---
  const torsoLocalH = (srcHip - srcShoulder) * scaleY;
  const shoulderShiftX = -torsoShearX * torsoLocalH;
  const shoulderLiveY = hipLocalY + hipDipY - torsoLocalH * torsoScaleY;

  const headSrcY = 0;
  const headSrcH = Math.max(2, Math.min(nh, srcShoulder + seamOverlapSrc));
  const headDstH = headSrcH * scaleY;
  const headDstTopRelShoulder = -srcShoulder * scaleY;

  ctx.save();
  ctx.translate(midLocalX + shoulderShiftX, shoulderLiveY + headBobY);
  ctx.transform(torsoScaleX, 0, torsoShearX * 0.65 + headShearX, 1, 0, 0);
  ctx.drawImage(img, 0, headSrcY, nw, headSrcH, baseLeft - midLocalX, headDstTopRelShoulder, drawW, headDstH);
  ctx.restore();

  if (p.hitFlash) {
    ctx.filter = "none";
  }
  ctx.restore();
}

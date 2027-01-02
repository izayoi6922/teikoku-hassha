import { T } from './tuning.js';
import { COLORS, clamp } from './defs.js';

export function isHakoneStage(state) {
  if (!state || state.stageType === 'train_car') return false;
  return state.doorSide === -1;
}

export function drawHakoneFloorAndTerrain(ctx, state) {
  const t = state.time || 0;
  const ht = state.hakoneTerrain || {};

  // Warm Ukiyo-e Washi Paper Ground (84% bright warm paper so combat silhouettes stay razor-sharp!)
  ctx.fillStyle = '#F3E9D6';
  ctx.fillRect(0, T.TOP_HUD_H, T.WORLD_W, T.WORLD_H - T.TOP_HUD_H);

  // Subtle woodblock stone/timber platform grid
  ctx.strokeStyle = 'rgba(92, 68, 44, 0.14)';
  ctx.lineWidth = 1.5;
  for (let gx = 120; gx < T.WORLD_W - 24; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, T.TOP_HUD_H);
    ctx.lineTo(gx, T.WORLD_H - T.WALL_PAD);
    ctx.stroke();
  }
  for (let gy = T.TOP_HUD_H + 56; gy < T.WORLD_H - T.WALL_PAD; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(112, gy);
    ctx.lineTo(T.WORLD_W - T.WALL_PAD, gy);
    ctx.stroke();
  }

  // Top Hakone station architectural frieze (Vermilion Torii / Timber Roof Eaves!)
  ctx.fillStyle = '#2B1F1A';
  ctx.fillRect(112, T.TOP_HUD_H, T.WORLD_W - 112 - T.WALL_PAD, 36);
  ctx.fillStyle = '#C8372D';
  ctx.fillRect(112, T.TOP_HUD_H + 28, T.WORLD_W - 112 - T.WALL_PAD, 8);
  // Decorative hanging paper lanterns along top eaves
  for (let lx = 180; lx < T.WORLD_W - 80; lx += 130) {
    ctx.fillStyle = '#FAF0DC';
    ctx.strokeStyle = '#090A0D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(lx, T.TOP_HUD_H + 20, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C8372D';
    ctx.fillRect(lx - 9, T.TOP_HUD_H + 17, 18, 5);
  }

  // 1. ST-02W: Footbath Slip Strip (投币足汤湿滑带 — 敌我冲刺与击飞 ×1.45!)
  if (ht.hasFootbath) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 195, 224, 0.16)';
    ctx.fillRect(295, 225, 370, 245);
    ctx.strokeStyle = '#00A8C6';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 6]);
    ctx.strokeRect(295, 225, 370, 245);
    ctx.setLineDash([]);
    // Animated warm hot-spring ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++) {
      const rx = 355 + r * 125;
      const ry = 310 + (r % 2) * 75;
      const rr = 14 + ((t * 22 + r * 11) % 24);
      ctx.globalAlpha = clamp(1 - rr / 40, 0.1, 0.75);
      ctx.beginPath();
      ctx.ellipse(rx, ry, rr, rr * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0E5B6E';
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♨ 足汤湿滑石板带 · 敌我滑步与击飞 ×1.45!!', 480, 246);
    ctx.restore();
  }

  // 2. ST-03W: Switchback Gravity Slope Arrows (蓝顺坡向左 ↔ 红逆坡向右!)
  if (ht.hasSwitchback) {
    const isLeftBlue = ht.switchbackDir === -1;
    const col = isLeftBlue ? 'rgba(0, 185, 235, 0.18)' : 'rgba(255, 46, 99, 0.18)';
    const strokeCol = isLeftBlue ? '#00B8EA' : '#FF2E63';
    ctx.save();
    const shift = ((t * 70) % 72) * ht.switchbackDir;
    ctx.fillStyle = col;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.5;
    for (let row = 0; row < 2; row++) {
      const cy = 235 + row * 220;
      for (let k = -1; k < 10; k++) {
        const cx = 180 + k * 76 + shift;
        if (cx < 140 || cx > T.WORLD_W - 60) continue;
        ctx.beginPath();
        if (isLeftBlue) {
          ctx.moveTo(cx + 18, cy - 22);
          ctx.lineTo(cx - 14, cy);
          ctx.lineTo(cx + 18, cy + 22);
          ctx.lineTo(cx + 4, cy + 22);
          ctx.lineTo(cx - 28, cy);
          ctx.lineTo(cx + 4, cy - 22);
        } else {
          ctx.moveTo(cx - 18, cy - 22);
          ctx.lineTo(cx + 14, cy);
          ctx.lineTo(cx - 18, cy + 22);
          ctx.lineTo(cx - 4, cy + 22);
          ctx.lineTo(cx + 28, cy);
          ctx.lineTo(cx - 4, cy - 22);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
    // Live Switchback slope plaque
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(T.WORLD_W * 0.5 - 150, T.TOP_HUD_H + 42, 300, 26);
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(T.WORLD_W * 0.5 - 150, T.TOP_HUD_H + 42, 300, 26);
    ctx.fillStyle = isLeftBlue ? COLORS.cyan : COLORS.magenta;
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      isLeftBlue
        ? `◀ 蓝顺坡向左 · 爆灌左门 (${Math.ceil(ht.switchbackTimer)}s)`
        : `▶ 红逆坡向右 · 弹反触发反坡超击飞 (${Math.ceil(ht.switchbackTimer)}s)`,
      T.WORLD_W * 0.5,
      T.TOP_HUD_H + 59
    );
    ctx.restore();
  }

  // 3. ST-04W & Volcanic Sulfur Geysers (High-Contrast Obsidian Vent + Violet-Magenta Charge + Crimson Danger + Teal-White Steam Pillar!)
  if (ht.geysers && ht.geysers.length > 0) {
    for (let i = 0; i < ht.geysers.length; i++) {
      const g = ht.geysers[i];
      ctx.save();
      ctx.translate(g.x, g.y);

      // Dark obsidian volcanic stone crater (unmistakable against cream washi floor & yellow beer puddles!)
      ctx.fillStyle = '#241E2B';
      ctx.strokeStyle = '#090A0D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing volcanic fissure core
      ctx.fillStyle = g.phase === 'red' || g.phase === 'erupt' ? '#FF2E63' : '#C84BFF';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      if (g.phase === 'yellow') {
        // Phase 1 Charging: HIGH-CONTRAST Electric Violet-Magenta Ring + Converging Target Circle (ZERO yellow-beer confusion!)
        const chargeProg = clamp(1 - g.timer / 1.05, 0, 1);
        ctx.fillStyle = 'rgba(138, 28, 212, 0.24)';
        ctx.beginPath();
        ctx.arc(0, 0, g.r, 0, Math.PI * 2);
        ctx.fill();

        // Thick black outer shadow + bright neon purple dashed perimeter
        ctx.strokeStyle = '#090A0D';
        ctx.lineWidth = 6;
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, g.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#E040FB';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.setLineDash([]);

        // Expanding inner pressure ring racing outward toward rim!
        ctx.strokeStyle = '#FAF8F2';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 14 + (g.r - 14) * chargeProg, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#090A0D';
        ctx.fillRect(-30, -g.r - 22, 60, 16);
        ctx.strokeStyle = '#E040FB';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-30, -g.r - 22, 60, 16);
        ctx.fillStyle = '#F5B8FF';
        ctx.font = '900 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♨ 硫磺蓄压', 0, -g.r - 10);
      } else if (g.phase === 'red') {
        // Phase 2 Imminent Eruption: Flashing Crimson-Black Danger Zone!
        const blink = Math.floor(t * 22) % 2 === 0;
        ctx.fillStyle = blink ? 'rgba(255, 30, 80, 0.44)' : 'rgba(180, 14, 60, 0.36)';
        ctx.beginPath();
        ctx.arc(0, 0, g.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#090A0D';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(0, 0, g.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = blink ? '#FFFFFF' : '#FF2E63';
        ctx.lineWidth = 3.8;
        ctx.stroke();

        // Bold high-contrast pill warning
        ctx.fillStyle = '#090A0D';
        ctx.fillRect(-44, -g.r - 24, 88, 19);
        ctx.strokeStyle = '#FF2E63';
        ctx.lineWidth = 2;
        ctx.strokeRect(-44, -g.r - 24, 88, 19);
        ctx.fillStyle = blink ? '#FFFFFF' : '#FF2E63';
        ctx.font = '900 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♨ 即将喷发!!', 0, -g.r - 11);
      } else if (g.phase === 'erupt') {
        // Towering black-outlined Volcanic Teal-White Steam Geyser + Crimson Base Shockwave!
        ctx.fillStyle = 'rgba(255, 46, 99, 0.36)';
        ctx.strokeStyle = '#090A0D';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, g.r * 1.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(232, 252, 255, 0.92)';
        ctx.strokeStyle = '#090A0D';
        ctx.lineWidth = 4;
        ctx.fillRect(-g.r * 0.68, -220, g.r * 1.36, 224);
        ctx.strokeRect(-g.r * 0.68, -220, g.r * 1.36, 224);
        ctx.fillStyle = 'rgba(180, 46, 255, 0.32)';
        ctx.fillRect(-g.r * 0.32, -216, g.r * 0.64, 218);
      }
      ctx.restore();
    }
  }

  // 4. ST-05W Right-Edge Boiling Onsen Cliff Rim!
  if (ht.hasBoilingRim) {
    const rx = T.WORLD_W - T.WALL_PAD - 72;
    const active = (ht.boilingSteamActive || 0) > 0;
    const warn = !active && (ht.boilingRimTimer || 9) < 1.1;
    ctx.save();
    ctx.fillStyle = active
      ? 'rgba(255, 72, 32, 0.32)'
      : warn
      ? 'rgba(255, 210, 30, 0.24)'
      : 'rgba(255, 122, 0, 0.12)';
    ctx.fillRect(rx, T.TOP_HUD_H + 36, 72, T.WORLD_H - T.WALL_PAD - T.TOP_HUD_H - 36);
    ctx.strokeStyle = active ? COLORS.magenta : '#D95D39';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx, T.TOP_HUD_H + 36);
    ctx.lineTo(rx, T.WORLD_H - T.WALL_PAD);
    ctx.stroke();
    ctx.fillStyle = active ? COLORS.magenta : '#9E2A2B';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(active ? '♨ 沸腾!!' : '♨ 汤池边', rx + 36, T.TOP_HUD_H + 56);
    ctx.restore();
  }
}

export function drawHakoneLeftTrain(ctx, state) {
  const doorX = T.WORLD_W - T.DOOR_ZONE_X; // 112px
  const y0 = T.TOP_HUD_H;
  const h = T.WORLD_H - T.WALL_PAD - y0;
  const t = state.time || 0;
  const swapping = state.trainSwapTimer > 0;

  ctx.save();
  // Yellow tactile boarding safety strip right beside the LEFT train doors!
  ctx.fillStyle = COLORS.yellow;
  ctx.fillRect(doorX, y0, 14, h);
  ctx.strokeStyle = '#090A0D';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(doorX, y0, 14, h);
  ctx.fillStyle = '#090A0D';
  for (let by = y0 + 12; by < y0 + h - 8; by += 18) {
    ctx.fillRect(doorX + 4, by, 6, 4);
  }

  // Vintage Vermilion & Cream Hakone Tozan Mountain Train fuselage on LEFT edge (x: 0..112)!
  const slideY = swapping ? -(1 - clamp(state.trainSwapTimer / 0.85, 0, 1)) * 580 : 0;
  ctx.translate(0, slideY);

  ctx.fillStyle = '#C8372D'; // Signature Hakone Tozan Vermilion!
  ctx.strokeStyle = '#090A0D';
  ctx.lineWidth = 3.5;
  ctx.fillRect(0, y0, doorX, h);
  ctx.strokeRect(0, y0, doorX, h);

  // Cream heritage stripe + dark timber roof overhang
  ctx.fillStyle = '#F7EFE0';
  ctx.fillRect(10, y0 + 8, 22, h - 16);
  ctx.fillStyle = '#2B1F1A';
  ctx.fillRect(0, y0, 12, h);

  // 3 Glowing Open Boarding Bays on the RIGHT face of the left train!
  const bayH = (h - 40) / 3;
  for (let b = 0; b < 3; b++) {
    const by = y0 + 16 + b * bayH;
    const openH = bayH - 22;
    ctx.fillStyle = swapping ? '#2B1F1A' : '#FFF4D2';
    ctx.fillRect(doorX - 36, by, 36, openH);
    ctx.strokeStyle = '#090A0D';
    ctx.lineWidth = 3;
    ctx.strokeRect(doorX - 36, by, 36, openH);

    if (!swapping) {
      // Animated left-pointing dunk arrows!
      const shift = (t * 48) % 20;
      ctx.fillStyle = COLORS.magenta;
      ctx.strokeStyle = '#090A0D';
      ctx.lineWidth = 3;
      ctx.font = '900 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('◀ ◀', doorX + 44 - shift * 0.5, by + openH * 0.5 + 6);
      ctx.fillText('◀ ◀', doorX + 44 - shift * 0.5, by + openH * 0.5 + 6);
    }
  }

  // Vintage Hakone destination plaque ("箱根湯本行")
  ctx.fillStyle = '#090A0D';
  ctx.fillRect(12, y0 + 18, 60, 44);
  ctx.strokeStyle = COLORS.yellow;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, y0 + 18, 60, 44);
  ctx.fillStyle = COLORS.yellow;
  ctx.font = '900 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('箱根登山', 42, y0 + 36);
  ctx.fillStyle = '#FAF8F2';
  ctx.font = '900 10px sans-serif';
  ctx.fillText('◀ 左门塞人', 42, y0 + 53);
  ctx.restore();
}

export function drawSt01HakoneGate(ctx, state) {
  const hg = state.hakoneGate;
  if (!hg) return;
  const t = state.time || 0;
  ctx.save();

  // Vintage vermilion Hakone Express peeking at left edge of ST-01!
  ctx.fillStyle = hg.boarded ? '#FF7A00' : '#C8372D';
  ctx.strokeStyle = '#090A0D';
  ctx.lineWidth = 3;
  ctx.fillRect(0, hg.y - hg.hh, T.WALL_PAD + 8, hg.hh * 2);
  ctx.strokeRect(0, hg.y - hg.hh, T.WALL_PAD + 8, hg.hh * 2);

  if (!hg.broken) {
    // Yellow-black hazard wooden barrier blocking the Hakone Express!
    const flash = hg.hitFlashTimer > 0;
    ctx.fillStyle = flash ? '#FFFFFF' : COLORS.yellow;
    ctx.fillRect(hg.x - hg.hw, hg.y - hg.hh, hg.hw * 2, hg.hh * 2);
    ctx.strokeRect(hg.x - hg.hw, hg.y - hg.hh, hg.hw * 2, hg.hh * 2);
    ctx.fillStyle = '#090A0D';
    for (let sy = hg.y - hg.hh + 10; sy < hg.y + hg.hh - 10; sy += 26) {
      ctx.fillRect(hg.x - hg.hw + 3, sy, hg.hw * 2 - 6, 10);
    }
    // Crisp unlock plaque
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(hg.x + 22, hg.y - 34, 152, 64);
    ctx.strokeStyle = COLORS.yellow;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(hg.x + 22, hg.y - 34, 152, 64);
    ctx.fillStyle = COLORS.yellow;
    ctx.font = '900 11.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`⛩ 箱根行 · 下行封锁 (${hg.hp}/${hg.maxHp})`, hg.x + 30, hg.y - 14);
    ctx.fillStyle = '#FAF8F2';
    ctx.font = '800 10px sans-serif';
    ctx.fillText('砸碎木板 + 塞1怪进左门', hg.x + 30, hg.y + 4);
    ctx.fillStyle = '#FF9F1C';
    ctx.fillText('→ 开启西行「箱根秘汤篇」!', hg.x + 30, hg.y + 20);
  } else if (!hg.boarded) {
    // Open blazing vermilion doorway beckoning 1 passenger!
    const pulse = 0.25 + Math.sin(t * 10) * 0.08;
    ctx.fillStyle = `rgba(255, 122, 0, ${pulse})`;
    ctx.fillRect(T.WALL_PAD, hg.y - hg.hh, 88, hg.hh * 2);
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(hg.x + 20, hg.y - 22, 148, 44);
    ctx.strokeStyle = '#FF7A00';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(hg.x + 20, hg.y - 22, 148, 44);
    ctx.fillStyle = COLORS.yellow;
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('◀ 塞1名乘客进左门!!', hg.x + 28, hg.y - 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 10px sans-serif';
    ctx.fillText('即可强制改道「箱根篇」!', hg.x + 28, hg.y + 14);
  } else {
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(hg.x + 18, hg.y - 16, 134, 30);
    ctx.strokeStyle = '#2EE58D';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(hg.x + 18, hg.y - 16, 134, 30);
    ctx.fillStyle = '#2EE58D';
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('♨ 已改道：箱根秘汤线!', hg.x + 26, hg.y + 3);
  }
  ctx.restore();
}

export function drawBlackEggs(ctx, state) {
  if (!state.blackEggs || state.blackEggs.length === 0) return;
  const t = state.time || 0;
  for (let i = 0; i < state.blackEggs.length; i++) {
    const egg = state.blackEggs[i];
    ctx.save();
    ctx.translate(egg.x, egg.y);
    // Floor danger ring (RED = hurts you! CYAN = friendly grenade!)
    if (egg.landed && !egg.blue) {
      const frac = 1 - clamp(egg.fuseTimer / egg.maxFuse, 0, 1);
      ctx.fillStyle = `rgba(255, 46, 99, ${0.14 + frac * 0.25})`;
      ctx.strokeStyle = COLORS.magenta;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = COLORS.yellow;
      ctx.beginPath();
      ctx.arc(0, 0, 76 * (1 - frac), 0, Math.PI * 2);
      ctx.stroke();
    }
    // Owakudani Boiled Black Egg (true tapered egg silhouette + white shell sheen + rising steam + crack!)
    ctx.translate(0, -(egg.z || 0));
    const fuseFrac = egg.landed ? 1 - clamp(egg.fuseTimer / egg.maxFuse, 0, 1) : 0;
    // Ground drop shadow while airborne
    if ((egg.z || 0) > 4) {
      ctx.save();
      ctx.translate(0, egg.z);
      ctx.fillStyle = 'rgba(9, 10, 13, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // True egg shape (narrower top, rounder bottom!)
    ctx.fillStyle = egg.blue ? COLORS.cyan : '#1B1D24';
    ctx.strokeStyle = egg.blue ? '#090A0D' : '#090A0D';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.bezierCurveTo(9, -21, 12, -9, 10, -2);
    ctx.bezierCurveTo(8, 3, -8, 3, -10, -2);
    ctx.bezierCurveTo(-12, -9, -9, -21, 0, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp glossy eggshell highlight on upper-left
    ctx.fillStyle = egg.blue ? '#FFFFFF' : 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-4, -13, 2.2, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    // Glowing golden-orange crack when about to pop (replaces Hollow Purple ring look!)
    if (!egg.blue && (egg.landed || fuseFrac > 0.1)) {
      ctx.strokeStyle = fuseFrac > 0.55 ? COLORS.yellow : '#FF7A00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(0, -7);
      ctx.lineTo(-2, -4);
      ctx.lineTo(4, -2);
      ctx.stroke();
    }
    // Two cute wisps of hot-spring steam rising off the boiled egg!
    if (!egg.blue) {
      const sw = Math.sin(t * 10 + egg.id) * 2.5;
      ctx.strokeStyle = 'rgba(250, 248, 242, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, -23);
      ctx.quadraticCurveTo(-5 + sw, -29, -2, -34);
      ctx.moveTo(4, -22);
      ctx.quadraticCurveTo(6 - sw, -28, 3, -33);
      ctx.stroke();
    }
    if (!egg.blue && egg.landed) {
      ctx.fillStyle = '#090A0D';
      ctx.fillRect(-20, -45, 40, 14);
      ctx.fillStyle = COLORS.yellow;
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(Math.floor(t * 14) % 2 === 0 ? '拍飞!!' : '黑蛋!', 0, -34);
    }
    ctx.restore();
  }
}

export function drawHakoneOverlays(ctx, state) {
  const t = state.time || 0;
  const ht = state.hakoneTerrain || {};

  // 1. Hakone Fog (translucent ink mist over right half when not cleared by Parry!)
  if (state.anomalyId === 'hakone_fog' && (ht.fogClearedTimer || 0) <= 0) {
    ctx.save();
    const grad = ctx.createLinearGradient(390, 0, T.WORLD_W, 0);
    grad.addColorStop(0, 'rgba(235, 240, 245, 0)');
    grad.addColorStop(0.35, 'rgba(225, 234, 242, 0.52)');
    grad.addColorStop(1, 'rgba(208, 220, 232, 0.72)');
    ctx.fillStyle = grad;
    ctx.fillRect(390, T.TOP_HUD_H, T.WORLD_W - 390, T.WORLD_H - T.TOP_HUD_H);
    ctx.restore();
  }

  // 2. Hydrangea Monsoon petals & rain
  if (state.anomalyId === 'hydrangea_rain') {
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 100, 210, 0.32)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 89 + t * 240) % (T.WORLD_W + 80)) - 40;
      const ry = ((i * 67 + t * 380) % (T.WORLD_H - T.TOP_HUD_H)) + T.TOP_HUD_H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Maple Festival drifting crimson maple leaves
  if (state.anomalyId === 'maple_festival') {
    ctx.save();
    ctx.fillStyle = '#D62828';
    for (let i = 0; i < 14; i++) {
      const mx = T.WORLD_W - ((i * 97 + t * 95) % (T.WORLD_W + 40));
      const my = T.TOP_HUD_H + ((i * 73 + t * 65 + Math.sin(t * 3 + i) * 18) % (T.WORLD_H - T.TOP_HUD_H - 30));
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Okami Phase 2 Signature Move: UKIYO-E ONSEN TSUNAMI WAVE (with floating wooden tubs & yellow rubber ducks!!)
  if (ht.onsenWave) {
    const w = ht.onsenWave;
    const y0 = T.TOP_HUD_H + 34;
    const h = T.WORLD_H - T.WALL_PAD - y0;
    ctx.save();
    // Deep indigo-cyan Ukiyo-e Great Wave body
    ctx.fillStyle = 'rgba(0, 140, 198, 0.78)';
    ctx.fillRect(w.x - w.halfW, y0, w.halfW * 2, h);
    ctx.strokeStyle = '#090A0D';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(w.x - w.halfW, y0, w.halfW * 2, h);
    // White cresting foam claws on leading left edge!
    ctx.fillStyle = '#FAF8F2';
    for (let fy = y0 + 18; fy < y0 + h - 10; fy += 38) {
      ctx.beginPath();
      ctx.arc(w.x - w.halfW + Math.sin(t * 14 + fy) * 4, fy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Floating yellow rubber ducks & mini tubs riding the wave!
    for (let d = 0; d < 3; d++) {
      const dy = y0 + 85 + d * 155 + Math.sin(t * 10 + d) * 8;
      ctx.fillStyle = COLORS.yellow;
      ctx.beginPath();
      ctx.arc(w.x + 4, dy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF7A00';
      ctx.fillRect(w.x - 9, dy - 2, 5, 4);
    }
    // Clear Parry Prompt right on crest!
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(w.x - 58, y0 + h * 0.5 - 16, 116, 30);
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(w.x - 58, y0 + h * 0.5 - 16, 116, 30);
    ctx.fillStyle = COLORS.cyan;
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌊 右键破浪弹反!!', w.x, y0 + h * 0.5 + 3);
    ctx.restore();
  }
}

function drawTriggerHead(ctx, y, r, dir, hairCol, faceCol = '#F5F0E2', shades = false, glassesCol = null) {
  // Angular Trigger jawline polygon (matches scoop/standee anime style!)
  ctx.fillStyle = faceCol;
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, y - r * 0.55);
  ctx.lineTo(r * 0.96, y - r * 0.62);
  ctx.lineTo(r * 0.84, y + r * 0.58);
  ctx.lineTo(dir * r * 0.15, y + r * 1.02);
  ctx.lineTo(-r * 0.82, y + r * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spiky Trigger hair silhouette
  ctx.fillStyle = hairCol;
  ctx.beginPath();
  ctx.moveTo(-r * 1.05, y - r * 0.2);
  ctx.lineTo(-r * 0.85, y - r * 1.12);
  ctx.lineTo(-r * 0.1, y - r * 1.02);
  ctx.lineTo(r * 0.45, y - r * 1.2);
  ctx.lineTo(r * 1.05, y - r * 0.3);
  ctx.lineTo(r * 0.35, y - r * 0.58);
  ctx.lineTo(-r * 0.35, y - r * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (shades) {
    ctx.fillStyle = '#0B0E14';
    ctx.fillRect(-r * 0.72, y - r * 0.28, r * 1.44, r * 0.44);
    ctx.fillStyle = glassesCol || COLORS.yellow;
    ctx.fillRect(-r * 0.56, y - r * 0.2, r * 0.46, r * 0.24);
    ctx.fillRect(r * 0.12, y - r * 0.2, r * 0.46, r * 0.24);
  } else {
    ctx.fillStyle = '#0B0E14';
    ctx.fillRect(dir * r * 0.08 - 4, y - r * 0.12, 3.5, 4.5);
    ctx.fillRect(dir * r * 0.45 - 2, y - r * 0.12, 3.5, 4.5);
  }
}

function drawStridingFeet(ctx, time, id, shoeCol = '#0B0E14', isGeta = false) {
  const step = Math.sin(time * 10 + (id || 0)) * 4.5;
  ctx.fillStyle = shoeCol;
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = 2.2;
  if (isGeta) {
    ctx.fillRect(-13, -5 + step * 0.5, 11, 6);
    ctx.strokeRect(-13, -5 + step * 0.5, 11, 6);
    ctx.fillRect(2, -5 - step * 0.5, 11, 6);
    ctx.strokeRect(2, -5 - step * 0.5, 11, 6);
  } else {
    ctx.beginPath();
    ctx.ellipse(-7, -2 + step * 0.4, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -2 - step * 0.4, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMuscularArm(ctx, sx, sy, ex, ey, hx, hy, armW, skinCol, tattooCol = null) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Thick black Trigger outer ink silhouette
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = armW + 5.5;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  // Muscular fill
  ctx.strokeStyle = skinCol;
  ctx.lineWidth = armW;
  ctx.stroke();
  // Optional Ukiyo-e upper-arm sleeve tattoo band!
  if (tattooCol) {
    ctx.strokeStyle = tattooCol;
    ctx.lineWidth = armW - 1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (ex - sx) * 0.72, sy + (ey - sy) * 0.72);
    ctx.stroke();
    if (tattooCol === '#164A72') {
      ctx.strokeStyle = '#FAF8F2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + (ex - sx) * 0.42, sy + (ey - sy) * 0.42, 3.2, Math.PI, 0);
      ctx.stroke();
    }
  }
  // Blocky clenched anime fist!
  ctx.fillStyle = skinCol;
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(hx, hy, armW * 0.68, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawGiantCedarTub(ctx, x, y, rot = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // Foaming turquoise hot-spring water rim inside top of tub
  ctx.fillStyle = '#32C8E8';
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -16, 26, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tapered massive hinoki cedar tub body
  ctx.fillStyle = '#C67D3B';
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-27, -16);
  ctx.lineTo(27, -16);
  ctx.lineTo(22, 18);
  ctx.lineTo(-22, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Vertical cedar stave lines
  ctx.strokeStyle = '#7A441C';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -14);
  ctx.lineTo(-10, 16);
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 16);
  ctx.moveTo(12, -14);
  ctx.lineTo(10, 16);
  ctx.stroke();
  // Twin bold gold metal hoops
  ctx.fillStyle = COLORS.yellow;
  ctx.strokeStyle = '#0B0E14';
  ctx.lineWidth = 2;
  ctx.fillRect(-26, -6, 52, 5.5);
  ctx.strokeRect(-26, -6, 52, 5.5);
  ctx.fillRect(-24, 6, 48, 5.5);
  ctx.strokeRect(-24, 6, 48, 5.5);
  ctx.restore();
}

export function drawHakoneEnemyBody(ctx, e, drawY, time) {
  const dir = e.facingX >= 0 ? 1 : -1;
  const flash = e.hitFlashTimer > 0;

  ctx.save();
  ctx.translate(e.x, drawY);
  ctx.scale(e.squashX || 1, e.squashY || 1);

  if (e.kind === 'yukata_curler') {
    // STRICT 50ms RED-DANGER vs CYAN-WEAPON VISUAL DISTINCTION + High-Detail Onsen Yukata Standee!
    const isBlue = Boolean(e.curlerBlue);
    const sliding = e.aiState === 'attack' || Math.hypot(e.vx || 0, e.vy || 0) > 220;
    if (isBlue) {
      ctx.save();
      ctx.strokeStyle = COLORS.cyan;
      ctx.lineWidth = 3.8;
      ctx.setLineDash([12, 6]);
      ctx.beginPath();
      ctx.arc(0, -24, 31, time * 8, time * 8 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (sliding) {
      // Crisp sliding water/splash streaks at geta base
      ctx.strokeStyle = isBlue ? COLORS.cyan : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-dir * 12, -3);
      ctx.lineTo(-dir * 34, -3);
      ctx.moveTo(-dir * 10, -8);
      ctx.lineTo(-dir * 26, -11);
      ctx.stroke();
    }
    drawStridingFeet(ctx, time, e.id, '#A66A36', true);

    const robeCol = flash ? '#FFFFFF' : isBlue ? COLORS.cyan : '#D64526';
    const sleeveCol = flash ? '#FFFFFF' : isBlue ? '#009EC4' : '#A9321A';
    // Wide draped Japanese Yukata sleeves (振袖) behind torso!
    ctx.fillStyle = sleeveCol;
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, -38);
    ctx.lineTo(-24, -20);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -38);
    ctx.lineTo(24, -20);
    ctx.lineTo(14, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tapered flared Yukata kimono body + traditional stripe/hem pattern!
    ctx.fillStyle = robeCol;
    ctx.beginPath();
    ctx.moveTo(-18, -5);
    ctx.lineTo(-14, -39);
    ctx.lineTo(14, -39);
    ctx.lineTo(18, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!flash) {
      ctx.strokeStyle = 'rgba(250, 248, 242, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -36);
      ctx.lineTo(-11, -7);
      ctx.moveTo(9, -36);
      ctx.lineTo(11, -7);
      ctx.stroke();
      ctx.strokeStyle = '#0B0E14';
      ctx.lineWidth = 2.4;
    }
    // Crisp White Crossed Y-Collar (半衿)
    ctx.fillStyle = '#FAF8F2';
    ctx.beginPath();
    ctx.moveTo(-9, -39);
    ctx.lineTo(0, -25);
    ctx.lineTo(9, -39);
    ctx.lineTo(4, -39);
    ctx.lineTo(0, -31);
    ctx.lineTo(-4, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gold Obi Sash + Hanging Side Knot Tail!
    ctx.fillStyle = isBlue ? '#FFFFFF' : COLORS.yellow;
    ctx.fillRect(-15.5, -23, 31, 7.5);
    ctx.strokeRect(-15.5, -23, 31, 7.5);
    ctx.beginPath();
    ctx.moveTo(-dir * 10, -15.5);
    ctx.lineTo(-dir * 16, -6);
    ctx.lineTo(-dir * 8, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small ceramic hot-sake tokkuri flask held in front hand!
    ctx.fillStyle = '#FAF8F2';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(dir * 18, -22, 4.5, 6.5, dir * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C8372D';
    ctx.fillRect(dir * 16, -24, 4, 3);

    drawTriggerHead(ctx, -48, 11.5, dir, '#0B0E14', '#F5F0E2', false);
    // Drunk rosy cheeks!
    ctx.fillStyle = 'rgba(255, 46, 99, 0.55)';
    ctx.beginPath();
    ctx.arc(dir * 5, -45, 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Twisted white hachimaki headband + knotted tail!
    ctx.fillStyle = '#FAF8F2';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2;
    ctx.fillRect(-11.5, -56, 23, 4.5);
    ctx.strokeRect(-11.5, -56, 23, 4.5);
    ctx.beginPath();
    ctx.moveTo(-dir * 11, -54);
    ctx.lineTo(-dir * 18, -50);
    ctx.lineTo(-dir * 14, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isBlue) {
      ctx.fillStyle = COLORS.cyan;
      ctx.strokeStyle = '#0B0E14';
      ctx.lineWidth = 3;
      ctx.font = '900 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('滑!! 拍飞!', 0, -66);
      ctx.fillText('滑!! 拍飞!', 0, -66);
    }
    ctx.restore();
    return true;
  }

  if (e.kind === 'tripod_railfan') {
    // High-Detail Railway Photographer (3-leg Tripod + Huge White L-Lens + Utility Vest + Blazing Shutter Flash!)
    const flashBurst = (e.railfanFlashTimer || 0) > 0;
    if (flashBurst) {
      const ft = clamp(e.railfanFlashTimer / 0.22, 0, 1);
      const ang = Math.atan2(e.attackDirY || 0, e.attackDirX || dir);
      ctx.save();
      ctx.translate(0, -26);
      ctx.rotate(ang);
      ctx.globalAlpha = 0.35 + ft * 0.55;
      ctx.fillStyle = '#FFF7B8';
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.arc(0, 0, 178, -0.76, 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.cyan;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    drawStridingFeet(ctx, time, e.id, '#1F242D', false);
    // Bulky Multi-Pocket Olive Photographer Utility Vest + White Tee Underneath
    ctx.fillStyle = flash ? '#FFFFFF' : '#324438';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-19, -5);
    ctx.lineTo(-17, -41);
    ctx.lineTo(17, -41);
    ctx.lineTo(19, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Center undershirt + zipper + 4 cargo pockets + diagonal black camera neck strap
    ctx.fillStyle = '#E8E4D8';
    ctx.fillRect(-3.5, -40, 7, 33);
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2;
    ctx.strokeRect(-3.5, -40, 7, 33);
    ctx.fillStyle = '#4F6656';
    ctx.fillRect(-14, -34, 8.5, 9);
    ctx.strokeRect(-14, -34, 8.5, 9);
    ctx.fillRect(5.5, -34, 8.5, 9);
    ctx.strokeRect(5.5, -34, 8.5, 9);
    ctx.fillRect(-15, -21, 9.5, 11);
    ctx.strokeRect(-15, -21, 9.5, 11);
    ctx.fillRect(5.5, -21, 9.5, 11);
    ctx.strokeRect(5.5, -21, 9.5, 11);
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-13, -40);
    ctx.lineTo(13, -10);
    ctx.stroke();

    // Head + Backward Railfan Baseball Cap + Cyan Glinting Glasses!
    drawTriggerHead(ctx, -50, 11.5, dir, '#181C22', '#F5F0E2', true, '#00D1FF');
    ctx.fillStyle = '#1E2A47';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -55, 11.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Backward cap brim sticking out behind head!
    ctx.fillStyle = COLORS.yellow;
    ctx.fillRect(dir > 0 ? -19 : 7, -57, 12, 4.5);
    ctx.strokeRect(dir > 0 ? -19 : 7, -57, 12, 4.5);

    if (!e.shieldBroken) {
      // Heavy 3-Legged Black Metallic Tripod w/ Yellow Locking Collars!
      ctx.strokeStyle = '#0B0E14';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(dir * 19, -35);
      ctx.lineTo(dir * 7, 1);
      ctx.moveTo(dir * 19, -35);
      ctx.lineTo(dir * 19, 2);
      ctx.moveTo(dir * 19, -35);
      ctx.lineTo(dir * 31, 1);
      ctx.stroke();
      ctx.fillStyle = COLORS.yellow;
      ctx.fillRect(dir * 15, -22, 8, 4);
      ctx.strokeRect(dir * 15, -22, 8, 4);

      // Camera DSLR Body + Huge White Telephoto "Big White" L-Lens + Crimson Ring + Top Flash!
      ctx.fillStyle = '#141822';
      ctx.strokeStyle = '#0B0E14';
      ctx.lineWidth = 2.4;
      ctx.fillRect(dir > 0 ? 8 : -20, -45, 12, 13);
      ctx.strokeRect(dir > 0 ? 8 : -20, -45, 12, 13);
      // Giant white telephoto barrel
      ctx.fillStyle = '#FAF8F2';
      ctx.fillRect(dir > 0 ? 18 : -36, -44, 18, 11);
      ctx.strokeRect(dir > 0 ? 18 : -36, -44, 18, 11);
      // Iconic Canon-style crimson lens ring + hood!
      ctx.fillStyle = COLORS.magenta;
      ctx.fillRect(dir > 0 ? 29 : -32, -44, 3.5, 11);
      ctx.fillStyle = '#0B0E14';
      ctx.fillRect(dir > 0 ? 35 : -41, -46, 6, 15);
      // Top hot-shoe speedlight flash unit (blinks bright yellow/red during windup!)
      const warnBlink = e.aiState === 'windup' && Math.floor(time * 22) % 2 === 0;
      ctx.fillStyle = flashBurst ? '#FFFFFF' : warnBlink ? COLORS.yellow : COLORS.magenta;
      ctx.fillRect(dir > 0 ? 11 : -19, -53, 8, 8);
      ctx.strokeRect(dir > 0 ? 11 : -19, -53, 8, 8);
    }
    if (e.aiState === 'windup') {
      ctx.fillStyle = '#0B0E14';
      ctx.fillRect(-26, -77, 52, 15);
      ctx.fillStyle = Math.floor(time * 18) % 2 === 0 ? COLORS.yellow : COLORS.magenta;
      ctx.font = '900 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('📸 对焦!!', 0, -66);
    }
    ctx.restore();
    return true;
  }

  if (e.kind === 'selfie_tourist') {
    // High-Detail Resort Tourist (Straw Hat w/ Ribbon + Shades + 免税 Shopping Bag + Animated Swinging Selfie Stick!)
    drawStridingFeet(ctx, time, e.id, '#FF2E63', false);
    // Resort hoodie/jacket w/ vertical floral/stripe accent + crossbody bag strap
    ctx.fillStyle = flash ? '#FFFFFF' : '#7B3E7E';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-15, -5);
    ctx.lineTo(-13, -38);
    ctx.lineTo(13, -38);
    ctx.lineTo(15, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // White resort tee & colorful collar scarf
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(-5, -36, 10, 26);
    ctx.strokeStyle = COLORS.yellow;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -37);
    ctx.lineTo(10, -14);
    ctx.stroke();

    // Bright Duty-Free "免税" Shopping Bag with handles on off-hand!
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = COLORS.yellow;
    const bagX = dir > 0 ? -25 : 11;
    ctx.fillRect(bagX, -25, 14, 18);
    ctx.strokeRect(bagX, -25, 14, 18);
    ctx.fillStyle = '#E63946';
    ctx.fillRect(bagX, -19, 14, 6);
    ctx.beginPath();
    ctx.arc(bagX + 7, -25, 4, Math.PI, 0);
    ctx.stroke();

    // Head + Shades + Wide-Brim Vacation Straw Hat w/ Magenta Ribbon!
    drawTriggerHead(ctx, -47, 10.5, dir, '#3B1E3D', '#F5F0E2', true, '#FF2E63');
    ctx.fillStyle = '#F2CF7E';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.2;
    // Hat brim
    ctx.beginPath();
    ctx.ellipse(0, -54, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hat crown + ribbon
    ctx.beginPath();
    ctx.arc(0, -54, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.magenta;
    ctx.fillRect(-10.5, -56.5, 21, 3.2);

    if (!e.stickBroken) {
      // Dynamic Animated Telescoping Selfie Stick + Glowing Smartphone!
      const stickAng =
        e.aiState === 'windup'
          ? -dir * 0.95
          : e.aiState === 'attack'
          ? dir * 0.65
          : -dir * 0.22;
      ctx.save();
      ctx.translate(dir * 10, -28);
      ctx.rotate(stickAng);
      ctx.strokeStyle = '#0B0E14';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * 60, -8);
      ctx.stroke();
      ctx.strokeStyle = '#E6ECF5';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // Glowing smartphone clamped at tip!
      ctx.fillStyle = '#0B0E14';
      ctx.fillRect(dir > 0 ? 54 : -65, -17, 11, 17);
      ctx.fillStyle = COLORS.cyan;
      ctx.fillRect(dir > 0 ? 56 : -63, -15, 7, 13);
      if (e.aiState === 'attack') {
        ctx.strokeStyle = COLORS.magenta;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, 62, dir > 0 ? -0.9 : Math.PI - 0.3, dir > 0 ? 0.3 : Math.PI + 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  if (e.kind === 'onsen_monkey') {
    // Japanese Snow Macaque (Hakone Onsen Monkey — upright furry body, big round ears, heart-shaped red face!)
    const hop = Math.abs(Math.sin(time * 10 + e.id)) * 6;
    const furCol = flash ? '#FFFFFF' : e.monkeyAlpha ? '#6B3A1E' : '#9B643D';
    const bellyCol = flash ? '#FFFFFF' : '#EED5B7';
    ctx.translate(0, -hop);
    if (e.monkeyAlpha) ctx.scale(1.24, 1.24);
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;

    // Curled furry S-tail behind body
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-dir * 8, -14);
    ctx.bezierCurveTo(-dir * 26, -14, -dir * 28, -34, -dir * 16, -32);
    ctx.stroke();
    ctx.strokeStyle = furCol;
    ctx.lineWidth = 3.6;
    ctx.stroke();
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;

    // Little hopping legs
    const legOff = Math.sin(time * 12 + e.id) * 3;
    ctx.fillStyle = furCol;
    ctx.beginPath();
    ctx.ellipse(-6, -4 + legOff * 0.4, 5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6, -4 - legOff * 0.4, 5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Upright rounded macaque torso + warm cream belly patch!
    ctx.fillStyle = furCol;
    ctx.beginPath();
    ctx.ellipse(0, -17, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bellyCol;
    ctx.beginPath();
    ctx.ellipse(dir * 2, -16, 7.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic BIG ROUND MONKEY EARS (left & right — instant 50ms monkey readability!)
    for (const side of [-1, 1]) {
      ctx.fillStyle = furCol;
      ctx.beginPath();
      ctx.arc(side * 12.5, -34, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F28B7D';
      ctx.beginPath();
      ctx.arc(side * 12.5, -34, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fluffy round monkey head
    ctx.fillStyle = furCol;
    ctx.beginPath();
    ctx.arc(0, -34, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Japanese Snow Macaque signature RED heart/mask face + cheek puff!
    ctx.fillStyle = flash ? '#FFFFFF' : '#EC6B5A';
    ctx.beginPath();
    ctx.arc(dir * 1.5 - 3.5, -35, 5.2, 0, Math.PI * 2);
    ctx.arc(dir * 1.5 + 3.5, -35, 5.2, 0, Math.PI * 2);
    ctx.ellipse(dir * 2, -30.5, 7.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive mischievous eyes + grinning mouth
    ctx.fillStyle = '#0B0E14';
    ctx.beginPath();
    ctx.arc(dir * 2 - 3.2, -35, 1.9, 0, Math.PI * 2);
    ctx.arc(dir * 2 + 3.8, -35, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(dir * 2.5, -30.5, 3.2, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Little raised paw holding a black egg when winding up!
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.4;
    ctx.fillStyle = furCol;
    if (e.aiState === 'windup') {
      ctx.beginPath();
      ctx.arc(dir * 14, -26, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1B1D24';
      ctx.beginPath();
      ctx.ellipse(dir * 16, -34, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(dir * 11, -18, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cute folded white onsen towel on head (Alpha Leader wears a blazing Gold Crown!)
    ctx.fillStyle = e.monkeyAlpha ? COLORS.yellow : '#FAF8F2';
    ctx.fillRect(-8, -49, 16, 6);
    ctx.strokeRect(-8, -49, 16, 6);
    ctx.fillStyle = '#C8372D';
    ctx.fillRect(-8, -46, 16, 2);
    if (e.monkeyAlpha) {
      ctx.fillStyle = COLORS.yellow;
      ctx.beginPath();
      ctx.moveTo(-6, -49);
      ctx.lineTo(-3, -57);
      ctx.lineTo(0, -51);
      ctx.lineTo(3, -57);
      ctx.lineTo(6, -49);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  if (e.kind === 'tour_guide') {
    // High-Detail Japanese Bus Tour Guide (Crimson Uniform + Scarf + Waist Amp + Peaked Cap + Jousting Flag!)
    const jousting = e.tourAttackKind === 'flag_poke' && (e.aiState === 'windup' || e.aiState === 'attack');
    drawStridingFeet(ctx, time, e.id, '#0B0E14', false);
    ctx.fillStyle = flash ? '#FFFFFF' : '#C8293B';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-15.5, -5);
    ctx.lineTo(-13, -39);
    ctx.lineTo(13, -39);
    ctx.lineTo(15.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp white blouse lapel + golden bow-tie scarf + double-breasted gold buttons + waist megaphone pack!
    ctx.fillStyle = '#FAF8F2';
    ctx.beginPath();
    ctx.moveTo(-7, -39);
    ctx.lineTo(0, -26);
    ctx.lineTo(7, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.yellow;
    ctx.fillRect(-3.5, -35, 7, 13);
    ctx.fillRect(-7, -20, 3, 3);
    ctx.fillRect(4, -20, 3, 3);
    // Waist megaphone amplifier pack
    ctx.fillStyle = '#181C24';
    ctx.fillRect(-dir * 16, -21, 9, 10);
    ctx.strokeRect(-dir * 16, -21, 9, 10);

    drawTriggerHead(ctx, -48, 10.5, dir, '#0B0E14', '#F5F0E2', false);
    // Tilted Japanese Bus-Guide Peaked Cap w/ Gold Emblem!
    ctx.fillStyle = '#C8293B';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -55);
    ctx.lineTo(-9, -63);
    ctx.lineTo(11, -61);
    ctx.lineTo(12, -55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.yellow;
    ctx.fillRect(-11, -57, 22, 3);
    // Silver whistle at mouth when rallying!
    if (e.aiState === 'windup' && e.tourAttackKind !== 'flag_poke') {
      ctx.fillStyle = '#E6ECF5';
      ctx.fillRect(dir * 9, -46, 6, 3.5);
      ctx.strokeStyle = COLORS.yellow;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(dir * 16, -44, 6 + Math.sin(time * 24) * 3, -0.7, 0.7);
      ctx.stroke();
    }

    // Tall Fluttering Pennant Flag — TILTS HORIZONTAL LIKE A LANCE DURING JOUST THRUST!
    ctx.save();
    ctx.translate(dir * 12, -26);
    if (jousting) {
      ctx.rotate(dir > 0 ? Math.PI * 0.48 : -Math.PI * 0.48);
    }
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -56);
    ctx.stroke();
    // Flag pennant with crimson trim + gold emblem
    ctx.fillStyle = jousting ? COLORS.magenta : COLORS.yellow;
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(dir * 38, -44 + Math.sin(time * 14) * 4);
    ctx.lineTo(0, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden spear finial ball at top of flagpole
    ctx.fillStyle = jousting ? COLORS.yellow : '#FAF8F2';
    ctx.beginPath();
    ctx.arc(0, -58, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (e.kind === 'ekiden_pacer') {
    // High-Detail Hakone Ekiden Relay Runner (Bib 02 + Flowing Red Tasuki Tail + Headband!)
    drawStridingFeet(ctx, time * 1.4, e.id, '#E63946', false);
    ctx.fillStyle = flash ? '#FFFFFF' : '#FAF8F2';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-13.5, -5);
    ctx.lineTo(-12, -37);
    ctx.lineTo(12, -37);
    ctx.lineTo(13.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Navy side panels + bib number 02
    ctx.fillStyle = '#1E2A47';
    ctx.fillRect(-12, -36, 4, 29);
    ctx.fillRect(8, -36, 4, 29);
    ctx.fillStyle = '#0B0E14';
    ctx.font = '900 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('02', 0, -17);
    // Flowing vermilion tasuki sash + fluttering tail!
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-10, -35);
    ctx.lineTo(10, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-dir * 10, -28);
    ctx.quadraticCurveTo(-dir * 28, -36 + Math.sin(time * 18) * 6, -dir * 38, -22);
    ctx.stroke();
    drawTriggerHead(ctx, -46, 10, dir, '#0B0E14', '#F5F0E2', false);
    // White runner headband
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-10.5, -53, 21, 4.5);
    ctx.strokeRect(-10.5, -53, 21, 4.5);
    ctx.fillStyle = COLORS.yellow;
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 3;
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('🎽接棒员!', 0, -63);
    ctx.fillText('🎽接棒员!', 0, -63);
    ctx.restore();
    return true;
  }

  if (e.isEkidenBoss) {
    // MID BOSS: HAKONE EKIDEN CAPTAIN (Crisp Trigger Athletic Standee w/ Flowing Red Relay Sash!)
    drawStridingFeet(ctx, time * 1.5, e.id, '#FFD21E', false);
    // Broad athletic tapered runner torso
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E2A47';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.lineTo(-24, -58);
    ctx.lineTo(24, -58);
    ctx.lineTo(18, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bib number patch
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(-10, -40, 20, 15);
    ctx.fillStyle = '#0B0E14';
    ctx.font = '900 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('01', 0, -29);
    // Blazing Vermilion Relay Sash (襷) + flowing animated tail!
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-20, -56);
    ctx.lineTo(20, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-dir * 18, -44);
    ctx.quadraticCurveTo(-dir * 46, -56 + Math.sin(time * 18) * 9, -dir * 66, -36);
    ctx.stroke();
    drawTriggerHead(ctx, -70, 15, dir, '#0B0E14', '#F5F0E2', false);
    // Crisp White Marathon Headband with rising sun dot!
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -79, 32, 7);
    ctx.strokeRect(-16, -79, 32, 7);
    ctx.fillStyle = '#E63946';
    ctx.beginPath();
    ctx.arc(0, -75.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (e.isOkamiBoss) {
    // FINALE BOSS: 大涌谷秘汤 · 浮世绘番长 (Yakuza Bathhouse Boss w/ Sculpted Muscular Arms & Dynamic Giant Tub Posing!)
    const p2 = e.bossPhase === 2;
    const isWindup = e.aiState === 'windup';
    const isAttack = e.aiState === 'attack';
    const armSkin = flash ? '#FFFFFF' : '#F0C9A4';
    const armTattoo = flash ? null : p2 ? '#164A72' : '#8B1E2D';
    const swing = Math.sin(time * 8 + e.id) * 6;
    drawStridingFeet(ctx, time, e.id, '#B8743B', true);

    // Back muscular arm (raises overhead during windup, swings boldly in stride!)
    if (isWindup) {
      drawMuscularArm(ctx, -dir * 28, -68, -dir * 42, -96, -dir * 16, -118, 10.5, armSkin, armTattoo);
    } else if (isAttack) {
      drawMuscularArm(ctx, -dir * 28, -68, -dir * 44, -56, -dir * 38, -32, 10.5, armSkin, armTattoo);
    } else {
      drawMuscularArm(ctx, -dir * 28, -68, -dir * 42, -48 - swing * 0.4, -dir * 36, -26 - swing, 10.5, armSkin, armTattoo);
    }

    // Muscular bare calves above wooden geta
    ctx.fillStyle = flash ? '#FFFFFF' : '#EFC6A0';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.6;
    ctx.fillRect(-14, -18, 10, 14);
    ctx.strokeRect(-14, -18, 10, 14);
    ctx.fillRect(4, -18, 10, 14);
    ctx.strokeRect(4, -18, 10, 14);

    // Iconic Pure-White Red-Trimmed Waist Bath Towel wrapped tightly around hips!
    ctx.fillStyle = flash ? '#FFFFFF' : '#FAF8F2';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-25, -14);
    ctx.lineTo(-22, -39);
    ctx.lineTo(22, -39);
    ctx.lineTo(25, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C8372D';
    ctx.fillRect(-23, -24, 46, 5.5);
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(dir * 16 - 5, -36, 10, 13);
    ctx.strokeRect(dir * 16 - 5, -36, 10, 13);

    // Broad Inverted-Triangle Muscular Bancho Upper Torso!
    ctx.fillStyle = flash ? '#FFFFFF' : '#F0C9A4';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-22, -39);
    ctx.lineTo(-32, -74);
    ctx.lineTo(32, -74);
    ctx.lineTo(22, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // UKIYO-E FULL CHEST/SHOULDER TATTOOS (Indigo Hokusai Waves + Vermilion Koi!)
    if (!flash) {
      ctx.fillStyle = '#164A72';
      if (p2) {
        ctx.beginPath();
        ctx.moveTo(-29, -71);
        ctx.lineTo(-4, -71);
        ctx.lineTo(-4, -43);
        ctx.lineTo(-20, -43);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(29, -71);
        ctx.lineTo(4, -71);
        ctx.lineTo(4, -43);
        ctx.lineTo(20, -43);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FAF8F2';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(-16, -58, 7, Math.PI, 0);
        ctx.arc(16, -58, 7, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#E63946';
        ctx.beginPath();
        ctx.ellipse(dir * 14, -55, 7.5, 4.5, dir * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 248, 242, 0.8)';
        ctx.lineWidth = 2.4;
        const steamOff = Math.sin(time * 8) * 3;
        ctx.beginPath();
        ctx.moveTo(-26, -74);
        ctx.quadraticCurveTo(-32 + steamOff, -86, -24, -96);
        ctx.moveTo(26, -74);
        ctx.quadraticCurveTo(32 - steamOff, -86, 24, -96);
        ctx.stroke();
      } else {
        ctx.fillRect(-10, -68, 20, 24);
        ctx.strokeStyle = '#FAF8F2';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -56, 7, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#8B1E2D';
        ctx.strokeStyle = '#0B0E14';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-34, -74);
        ctx.lineTo(-10, -74);
        ctx.lineTo(-13, -36);
        ctx.lineTo(-32, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(34, -74);
        ctx.lineTo(10, -74);
        ctx.lineTo(13, -36);
        ctx.lineTo(32, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = COLORS.yellow;
        ctx.fillRect(-13, -72, 4, 34);
        ctx.fillRect(9, -72, 4, 34);
      }
    }

    // Fierce Bancho Head + Neatly Folded White Onsen Towel on Top!
    drawTriggerHead(ctx, -87, 15.5, dir, '#0B0E14', '#F0C9A4', true, COLORS.yellow);
    ctx.fillStyle = '#FAF8F2';
    ctx.strokeStyle = '#0B0E14';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-13, -109, 26, 8);
    ctx.strokeRect(-13, -109, 26, 8);
    ctx.fillStyle = '#C8372D';
    ctx.fillRect(-12, -106, 24, 2.8);

    // DYNAMIC GIANT CEDAR BATH TUB + SCULPTED MUSCULAR FRONT ARM GRIPPING IT!
    if (isWindup) {
      // Overhead trembling heave before giant smash!
      const jitter = Math.sin(time * 55) * 2.5;
      drawGiantCedarTub(ctx, dir * 4 + jitter, -128, -dir * 0.14, 1.15);
      drawMuscularArm(ctx, dir * 28, -68, dir * 44, -96, dir * 22, -118, 11, armSkin, armTattoo);
    } else if (isAttack) {
      // Full violent forward smash follow-through with manga motion arc!
      drawGiantCedarTub(ctx, dir * 48, -36, dir * 0.42, 1.18);
      drawMuscularArm(ctx, dir * 28, -68, dir * 46, -54, dir * 36, -34, 11, armSkin, armTattoo);
      ctx.strokeStyle = COLORS.yellow;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(dir * 18, -58, 52, dir > 0 ? -1.1 : Math.PI - 0.5, dir > 0 ? 0.5 : Math.PI + 1.1);
      ctx.stroke();
    } else {
      // Imposing Yakuza shoulder-hoist stride — giant bath tub perched high on his muscular shoulder!
      drawGiantCedarTub(ctx, dir * 34, -92 + swing * 0.25, -dir * 0.22, 1.1);
      drawMuscularArm(ctx, dir * 28, -68, dir * 48, -60, dir * 38, -80 + swing * 0.25, 11, armSkin, armTattoo);
    }
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}

export function drawSkinAccentsOnPlayer(ctx, skin, x, drawY, facingX, time) {
  if (!skin || skin.id === 'default') return;
  const dir = facingX >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(x, drawY);

  // 1. Onsen Haori: iconic neatly folded white hot-spring towel balanced on top of cap! (Zero glare!)
  if (skin.hasHeadTowel) {
    ctx.fillStyle = '#FAF8F2';
    ctx.strokeStyle = '#090A0D';
    ctx.lineWidth = 2;
    ctx.fillRect(-9, -62, 18, 6);
    ctx.strokeRect(-9, -62, 18, 6);
    ctx.fillStyle = '#C8372D';
    ctx.fillRect(-9, -59, 18, 2);
  }
  // 2. Umbrella Coat: crisp translucent cyan rain-cape collar!
  if (skin.hasRainCollar) {
    ctx.fillStyle = 'rgba(0, 209, 255, 0.45)';
    ctx.strokeStyle = '#00D1FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -36);
    ctx.lineTo(14, -36);
    ctx.lineTo(18, -22);
    ctx.lineTo(-18, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // 3. Night King: sleek gold lapel trim!
  if (skin.goldTrim) {
    ctx.strokeStyle = COLORS.yellow;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -35);
    ctx.lineTo(0, -18);
    ctx.lineTo(10, -35);
    ctx.stroke();
  }
  // 4. God EX Gloves: crisp crimson visor glint (restrained, zero screen glare!)
  if (skin.crimsonVisor) {
    ctx.fillStyle = COLORS.magenta;
    ctx.fillRect(dir * 2 - 6, -47, 12, 3.5);
    ctx.fillStyle = COLORS.yellow;
    ctx.fillRect(dir * 12, -23, 5, 5);
  }
  ctx.restore();
}

// Canvas rendering: the qanat channel, three stone terraces of beds,
// crops drawn recognisably at every stage, and the gardener with the
// tool in hand beside the selected bed.

import { CROPS, cropStage, growthShare } from '../data/crops.js';
import { bedRect } from '../state/gardenState.js';
import { currentSeason, currentWeather } from '../state/gardenState.js';

const SEASON_TINT = {
  Spring: 'rgba(150, 200, 110, 0.10)',
  Summer: 'rgba(240, 200, 90, 0.12)',
  Autumn: 'rgba(220, 140, 60, 0.14)',
  Winter: 'rgba(170, 200, 235, 0.18)',
};

function soilColour(moisture) {
  const dry = [196, 160, 110];
  const wet = [96, 64, 38];
  const t = moisture / 100;
  const mix = dry.map((v, i) => Math.round(v + (wet[i] - v) * t));
  return `rgb(${mix[0]}, ${mix[1]}, ${mix[2]})`;
}

function drawQanat(ctx, state, time) {
  ctx.fillStyle = '#8d8577';
  ctx.fillRect(0, 0, 820, 48);
  ctx.fillStyle = '#6f675a';
  ctx.fillRect(0, 40, 820, 8);
  ctx.fillStyle = '#5aa7c7';
  ctx.fillRect(0, 12, 820, 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 14]);
  ctx.lineDashOffset = state.shotFrozen ? 0 : -time * 40;
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(820, 22);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '700 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('QANAT CHANNEL', 10, 10);
  ctx.textAlign = 'right';
  ctx.fillText(`Tank ${Math.round(state.tank)}/${state.tankMax}`, 810, 10);
}

function drawTerraceEdge(ctx, terrace) {
  const y = 60 + terrace * 158;
  ctx.fillStyle = '#9a8f7a';
  ctx.fillRect(14, y, 792, 10);
  ctx.fillStyle = '#7d7260';
  for (let x = 20; x < 800; x += 34) ctx.fillRect(x, y + 2, 22, 3);
  ctx.fillStyle = 'rgba(253,246,227,0.85)';
  ctx.font = '700 11px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  const names = ['UPPER TERRACE', 'MIDDLE TERRACE', 'LOWER TERRACE'];
  ctx.fillText(names[terrace], 18, y - 4);
}

function leaf(ctx, x, y, size, colour, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, x, y, scale) {
  const s = scale * (0.55 + stage * 0.16);
  ctx.strokeStyle = '#3f6b2f';
  ctx.lineWidth = 2.5;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.arc(x + dx * scale, y, 2.6 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 16 * s);
  ctx.stroke();
  leaf(ctx, x - 4 * s, y - 10 * s, 13 * s, crop.colour, -0.6);
  leaf(ctx, x + 4 * s, y - 12 * s, 13 * s, crop.colour, 0.6);
  if (stage >= 2) {
    leaf(ctx, x, y - 16 * s, 15 * s, crop.colour, 0);
    leaf(ctx, x - 7 * s, y - 6 * s, 11 * s, crop.colour, -0.9);
    leaf(ctx, x + 7 * s, y - 6 * s, 11 * s, crop.colour, 0.9);
  }
  if (stage === 3) {
    ctx.fillStyle = '#f2d492';
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 20 * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) drawMatureCrop(ctx, crop, x, y, s);
}

function drawMatureCrop(ctx, crop, x, y, s) {
  if (crop.id === 'mint') {
    ctx.fillStyle = '#eef6e6';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 22 * s, 3.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'cucumber') {
    ctx.fillStyle = '#3f7d33';
    for (const dx of [-9, 9]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - 12 * s, 3.6 * s, 8 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'eggplant') {
    ctx.fillStyle = '#6d3fa0';
    for (const dx of [-8, 8]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - 11 * s, 5 * s, 8.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'rice') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2.2;
    for (const dx of [-9, -3, 3, 9]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y - 14 * s);
      ctx.quadraticCurveTo(x + dx * s, y - 26 * s, x + (dx + 4) * s, y - 30 * s);
      ctx.stroke();
    }
  } else if (crop.id === 'tea') {
    ctx.fillStyle = '#f6ead2';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 21 * s, 3.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'saffron') {
    for (const dx of [-9, 0, 9]) {
      ctx.fillStyle = '#9b5de5';
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - 20 * s, 4.6 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d7263d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y - 24 * s);
      ctx.lineTo(x + dx * s, y - 29 * s);
      ctx.stroke();
    }
  }
}

function drawBed(ctx, state, bed, time) {
  const rect = bedRect(bed.id);
  ctx.fillStyle = soilColour(bed.moisture);
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#6f4a26';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70, 45, 20, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 1; row <= 3; row += 1) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, rect.y + row * 30);
    ctx.lineTo(rect.x + rect.w - 10, rect.y + row * 30);
    ctx.stroke();
  }
  if (bed.cropId) {
    const crop = CROPS[bed.cropId];
    const stage = cropStage(crop, bed.growth);
    const popScale = 1 + bed.pop * 0.12;
    const spots = [
      [0.26, 0.34], [0.5, 0.3], [0.74, 0.34],
      [0.26, 0.66], [0.5, 0.62], [0.74, 0.66],
    ];
    for (const [fx, fy] of spots) {
      drawPlant(ctx, crop, stage, rect.x + rect.w * fx, rect.y + rect.h * fy + 12, popScale);
    }
    ctx.fillStyle = 'rgba(253,246,227,0.92)';
    ctx.font = '700 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    const label = stage === 4 ? `${crop.name} — ready!` : crop.name;
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 16);
    const share = growthShare(crop, bed.growth);
    ctx.fillStyle = 'rgba(40,30,15,0.45)';
    ctx.fillRect(rect.x + 14, rect.y + rect.h - 12, rect.w - 28, 5);
    ctx.fillStyle = stage === 4 ? '#f7d774' : '#d9a441';
    ctx.fillRect(rect.x + 14, rect.y + rect.h - 12, (rect.w - 28) * share, 5);
  } else {
    ctx.fillStyle = 'rgba(253,246,227,0.75)';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
  }
  ctx.fillStyle = 'rgba(74,144,196,0.9)';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 6, (rect.w - 16) * (bed.moisture / 100), 3);
  if (bed.id === state.selectedBed) {
    ctx.strokeStyle = '#f7d774';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 5]);
    ctx.lineDashOffset = state.shotFrozen ? 0 : -time * 18;
    ctx.beginPath();
    ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawWateringCan(ctx, x, y, copper) {
  ctx.fillStyle = copper ? '#b87333' : '#4a90c4';
  ctx.beginPath();
  ctx.roundRect(x, y, 30, 20, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 6);
  ctx.lineTo(x + 44, y - 2);
  ctx.lineTo(x + 46, y + 3);
  ctx.lineTo(x + 30, y + 12);
  ctx.fill();
  ctx.strokeStyle = copper ? '#8a5426' : '#35688c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 8, y + 4, 7, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
}

function drawGardener(ctx, state) {
  const rect = bedRect(state.selectedBed);
  const x = rect.x + rect.w - 30;
  const y = rect.y + rect.h - 4;
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.roundRect(x - 14, y - 44, 28, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 54, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(x, y - 61, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e6f6a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 36);
  ctx.lineTo(x + 24, y - 24);
  ctx.stroke();
  if (state.tool === 'water') {
    drawWateringCan(ctx, x + 16, y - 30, state.unlocks.copperCan);
  } else if (state.tool === 'plant') {
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.roundRect(x + 16, y - 28, 20, 17, 4);
    ctx.fill();
    ctx.fillStyle = CROPS[state.seedChoice].colour;
    ctx.beginPath();
    ctx.arc(x + 26, y - 28, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.tool === 'harvest') {
    ctx.fillStyle = '#b98a4e';
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 26);
    ctx.lineTo(x + 42, y - 26);
    ctx.lineTo(x + 37, y - 9);
    ctx.lineTo(x + 19, y - 9);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7d7260';
    ctx.beginPath();
    ctx.roundRect(x + 16, y - 28, 20, 18, 3);
    ctx.fill();
  }
}

export function drawGarden(ctx, state, particles, time) {
  ctx.fillStyle = '#a8c686';
  ctx.fillRect(0, 0, 820, 560);
  ctx.fillStyle = SEASON_TINT[currentSeason(state)];
  ctx.fillRect(0, 0, 820, 560);
  drawQanat(ctx, state, time);
  for (let terrace = 0; terrace < 3; terrace += 1) drawTerraceEdge(ctx, terrace);
  for (const bed of state.beds) drawBed(ctx, state, bed, time);
  drawGardener(ctx, state);
  if (currentWeather(state) === 'frost') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 40; i += 1) {
      const fx = (i * 197) % 820;
      const fy = 60 + ((i * 89) % 480);
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  particles.draw(ctx);
}

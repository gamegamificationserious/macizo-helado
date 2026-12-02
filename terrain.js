"use strict";

const checkpoints = [[.59,.73],[.68,.61],[.76,.62],[.83,.42],[.92,.28]];

function drawTerrain(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  const sky = ctx.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, "#152934");
  sky.addColorStop(.65, "#304d5a");
  sky.addColorStop(1, "#66838c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const columns = 91;
  const rows = 50;
  const peaks = [
    [.38,.27,.57, .15,.24], [.54,.18,.76,.10,.17],
    [.73,.19,.98,.12,.23], [.87,.31,.85,.105,.2],
    [1.05,.3,.72,.13,.26], [.61,.69,.45,.17,.27], [.98,.83,.46,.13,.25]
  ];

  function model(x, y) {
    const rock = peaks.reduce((max, [px, py, peak, sx, sy]) =>
      Math.max(max, peak * Math.exp(-Math.hypot((x-px)/sx, (y-py)/sy))), 0);
    return Math.max(0, rock + .065*Math.sin(28*x+10*y) + .039*Math.sin(58*x-23*y)
      + .022*Math.sin(99*x+37*y) + .014*Math.cos(142*x-39*y));
  }

  const grid = Array.from({length: rows + 1}, (_, row) =>
    Array.from({length: columns + 1}, (_, column) => {
      const x = column / columns * 1.2 - .1;
      const y = row / rows;
      const z = model(x, y);
      return [width*(.65+(x-.65)*(.76+.48*y)), height*(.50+.53*y-.56*z), z];
    })
  );
  ctx.lineWidth = .45;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = grid[row][column];
      const b = grid[row][column+1];
      const c = grid[row+1][column+1];
      const d = grid[row+1][column];
      const slope = (b[2]-a[2])*11 + (d[2]-a[2])*5;
      const light = Math.max(19, Math.min(76, 28 + a[2]*34 + slope*39));
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      for (const point of [b,c,d]) ctx.lineTo(point[0], point[1]);
      ctx.closePath();
      ctx.fillStyle = `hsl(201 24% ${light}%)`;
      ctx.fill();
      ctx.strokeStyle = `hsl(193 32% ${light + 16}% / .5)`;
      ctx.stroke();
    }
  }

  ctx.strokeStyle = "#a5c2cb29";
  ctx.lineWidth = 1;
  for (let row = 2; row < rows; row += 4) {
    ctx.beginPath();
    grid[row].forEach(([x,y], column) => column ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.stroke();
  }

  ctx.fillStyle = "#ecf8ff44";
  for (let i = 0; i < 72; i++) {
    const x = ((i * 281 + 157) % 997) / 997 * width;
    const y = ((i * 307 + 119) % 991) / 991 * height;
    ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
  }

  ctx.beginPath();
  checkpoints.forEach(([x,y], i) => i ? ctx.lineTo(x*width,y*height) : ctx.moveTo(x*width,y*height));
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4,5]);
  ctx.strokeStyle = "#ffb37bdf";
  ctx.stroke();
}

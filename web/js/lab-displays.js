export const displays = {
  19: { center: [0, 1.33, 0.217], width: 0.603, height: 0.61 },
  5: { center: [0, 0.515, 0.531], width: 0.684, height: 0.267 },
  6: { center: [0, 1.207, 0.621], width: 1.17, height: 0.68 },
  7: { center: [0, 1.822, 0.287], width: 0.649, height: 0.797 },
  8: { center: [0, 0.689, 0.606], width: 0.569, height: 0.569 },
  10: { center: [0, 1.656, 0.128], width: 1.247, height: 2.188 },
  11: { center: [0, 0.216, 0.894], width: 0.363, height: 0.197 },
  13: { center: [9e-3, 0.684, 0.537], width: 0.577, height: 0.577 },
  14: { center: [0, 1.073, 0.895], width: 1.192, height: 0.76 },
  15: { center: [0, 0, 0.538], width: 0.768, height: 0.768 },
};
const tau = Math.PI * 2;
export function ramp(t, a, b) {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
}
export function drawDisplay(c, id, t, reflection) {
  const { width, height } = c.canvas;
  c.setTransform(width / 100, 0, 0, height / 100, 0, 0);
  c.clearRect(0, 0, 100, 100);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.globalAlpha = ramp(t, 0, 0.06) * (1 - ramp(t, 0.95, 1));
  function disk(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function box(x, y, w, h, r, color) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
    c.fillStyle = color;
    c.fill();
  }
  function line(points, color, size = 2) {
    c.beginPath();
    c.lineWidth = size;
    c.strokeStyle = color;
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  function letters(value, color, size, y) {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(value, 50, y);
  }
  function roundScreen(color) {
    disk(50, 50, 49, color);
    c.clip();
  }
  function check(y, color) {
    line([36, y, 46, y + 8, 66, y - 11], color, 6);
  }
  switch (id) {
    case 19: {
      box(0, 0, 100, 100, 2, '#10233c');
      box(80, 6, 14, 7, 1.8, '#b2e8ff');
      box(81, 7, 12, 5, 1, '#196da2');
      box(82, 8, 9, 3, 0.5, '#c8fcff');
      for (let i = 0; i < 4; i++) box(5 + i * 3, 12 - i * 2, 1.9, 2 + i * 2, 0.45, '#a9e7ff');
      for (let i = 0; i < 28; i++) {
        const a = 0.5 + 0.5 * Math.sin(t * 36 + i * 0.93);
        const h =
          2 +
          (9 + 60 * Math.pow(Math.sin((i / 27) * Math.PI), 3) * a) *
            (0.6 + 0.4 * Math.sin(t * 11 + i * 0.22));
        box(3 + i * 3.45, 57 - h / 2, 2.5, h, 1.25, '#44edff');
      }
      break;
    }
    case 5: {
      const accent = t < 0.19 ? '#9eccff' : t < 0.55 ? '#49ffac' : '#ff4861';
      box(0, 0, 100, 100, 6, '#081825');
      for (let i = 10; i < 100; i += 10) line([i, 5, i, 95], '#173144', 0.55);
      for (let i = 20; i < 100; i += 20) line([2, i, 98, i], '#173144', 0.65);
      const trace = [];
      for (let x = 2; x <= 96; x++) {
        const p = ((100 - x) / 100 + t * 6) % 1;
        const peak = (offset, w) => Math.exp(-(((p - offset) / w) ** 2));
        const signal = peak(0.43, 0.039) - 0.49 * peak(0.5, 0.058) + 0.23 * peak(0.73, 0.09);
        trace.push(x, 51 + Math.sin(5 * tau * t + x * 0.14) * 4 - signal * (t < 0.55 ? 35 : 48));
      }
      line(trace, accent, 2.9);
      break;
    }
    case 6: {
      const rise = ramp(t, 0.08, 0.34) * (1 - ramp(t, 0.66, 0.77));
      c.globalAlpha *= rise;
      c.translate(0, 15 * (1 - rise) + 2 * Math.sin(t * tau * 2));
      const cloud = '#deeefe';
      disk(27, 57, 16, cloud);
      disk(50, 41, 24, cloud);
      disk(75, 55, 18, cloud);
      box(20, 48, 63, 27, 13, cloud);
      disk(49, 45, 14, '#2254b2');
      disk(55, 41, 13, cloud);
      disk(20, 85, 5, cloud);
      disk(10, 94, 2.6, cloud);
      break;
    }
    case 7: {
      const open = ramp(t, 0.62, 0.72);
      const accent = open > 0.5 ? '#52ffba' : '#b1d7ff';
      box(0, 0, 100, 100, 5, '#101b2e');
      for (let i = 0; i < 3; i++) disk(25 + i * 25, 81, 5, t > 0.13 + i * 0.13 ? '#58ffbc' : '#50667a');
      c.save();
      c.translate(35, 42);
      c.rotate(-open * 0.81);
      c.beginPath();
      c.lineWidth = 6;
      c.strokeStyle = accent;
      c.moveTo(0, 0);
      c.lineTo(0, -12);
      c.bezierCurveTo(0, -32, 30, -32, 30, -12);
      c.lineTo(30, -1);
      c.stroke();
      c.restore();
      box(26, 37, 48, 27, 5, accent);
      if (open > 0.5) check(52, '#0e392d');
      else disk(50, 49, 4, '#163148');
      break;
    }
    case 8: {
      if (t < 0.29) break;
      roundScreen('#0a1835');
      if (t < 0.56) {
        box(15, 45, 70, 10, 2, '#314d79');
        box(15, 45, 70 * ramp(t, 0.29, 0.56), 10, 2, '#68eaff');
      } else {
        c.fillStyle = '#297fff';
        c.fillRect(0, 0, 100, 100);
        const scroll = (t - 0.56) * 208;
        for (let i = 0; i < 4; i++) {
          const x = i * 56 - scroll;
          box(x, 35 - (i % 2) * 11, 23, 6, 3, '#f4fbff');
          box(x + 7, 30 - (i % 2) * 11, 9, 7, 3, '#f4fbff');
          disk(x + 18, 84, 27, '#074aca');
          disk(x, 85, 19, '#0e3174');
        }
        box(0, 77, 100, 23, 0, '#33cf92');
        for (let i = 0; i < 7; i++) box(i * 21 - (scroll % 21), 84, 10, 5, 0, '#1a9f79');
        const jump = 16 * Math.max(0, Math.sin((t - 0.58) * Math.PI * 3.7));
        box(34, 58 - jump, 17, 19, 6, '#123252');
        box(38, 65 - jump, 11, 11, 3, '#fff');
        disk(47, 63 - jump, 1.8, '#fff');
        box(49, 65 - jump, 5, 4, 1, '#ffcf56');
        if (t < 0.774) disk(90 - scroll, 48, 5, '#ffe74d');
      }
      break;
    }
    case 10: {
      c.beginPath();
      c.ellipse(50, 50, 49.4, 49.4, 0, 0, tau);
      c.clip();
      const silver = c.createLinearGradient(0, 0, 78, 99);
      silver.addColorStop(0, '#c1dcf4');
      silver.addColorStop(0.55, '#f2faff');
      silver.addColorStop(1, '#81abcb');
      c.fillStyle = silver;
      c.fillRect(0, 0, 100, 100);
      c.save();
      c.globalAlpha *= ramp(t, 0.2, 0.31) * (1 - ramp(t, 0.79, 0.94));
      if (reflection?.complete && reflection.naturalWidth > 0) {
        c.translate(100, 0);
        c.scale(-1, 1);
        c.drawImage(reflection, -22, 11, 144, 82);
      }
      c.restore();
      const offset = 143 * ramp(t, 0.12, 0.84) - 30;
      line([offset + 20, 0, offset - 17, 100], '#ffffff4f', 9);
      line([offset + 32, 0, offset - 5, 100], '#ffffff46', 2);
      break;
    }
    case 11: {
      box(0, 0, 100, 100, 8, '#081d22');
      letters((5 * (1 - t)).toFixed(1), '#75ffc4', 55, 54);
      break;
    }
    case 13: {
      roundScreen('#207ac6');
      const fill = ramp(t, 0.23, 0.72);
      if (fill > 0.99) check(53, '#d0ffff');
      else {
        c.strokeStyle = '#c8ffff';
        c.lineWidth = 9;
        c.beginPath();
        c.arc(50, 50, 35, -Math.PI / 2, -Math.PI / 2 + Math.max(0.01, fill) * tau);
        c.stroke();
      }
      break;
    }
    case 14: {
      box(0, 0, 100, 100, 16, '#0d153c');
      c.clip();
      const open = ramp(t, 0.06, 0.26) * (1 - ramp(t, 0.85, 0.99));
      c.translate(50, 50);
      c.scale(open * 0.68, open);
      for (let i = 13; i >= 1; i--) {
        const distance = (i + ((t * 14) % 1)) / 14;
        const radius = 97 * distance * distance + 0.3;
        c.save();
        c.rotate(-t * 3 + distance * 3);
        box(
          -radius,
          -radius,
          radius * 2,
          radius * 2,
          radius * 0.16,
          ['#2446ae', '#7025ab', '#45dffc', '#0c215a'][i % 4],
        );
        c.restore();
      }
      disk(0, 0, 5, '#f7ffff');
      for (let i = 0; i < 22; i++) {
        const r = 6 + 76 * ((i * 0.379 + t * 1.27) % 1);
        disk(r * Math.cos(i * 2.4), r * Math.sin(i * 2.4), 0.017 * r + 0.28, '#f4ffff');
      }
      break;
    }
    case 15: {
      roundScreen('#0b644e');
      const date = /* @__PURE__ */ new Date();
      if (t >= 0.59) date.setDate(date.getDate() - 1);
      c.save();
      c.translate(0, t < 0.59 ? 80 * ramp(t, 0.47, 0.59) : -80 * (1 - ramp(t, 0.59, 0.7)));
      box(20, 21, 60, 57, 6, '#dffef3');
      box(20, 21, 60, 13, 5, '#57e2c5');
      for (const x of [34, 62]) box(x, 15, 5, 13, 2, '#fafff9');
      letters(String(date.getDate()), '#086152', 37, 57);
      c.restore();
      break;
    }
  }
  c.restore();
}

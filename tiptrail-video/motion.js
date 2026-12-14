// All trajectories use timeline seconds, including when rendering out of order.
const tau = Math.PI * 2;
function place(x, y, scale, rotation, paint) {
  g.save();
  g.translate(x, y);
  g.rotate(rotation);
  g.scale(scale, scale);
  paint();
  g.restore();
}
function fade(alpha, paint) {
  g.save();
  g.globalAlpha *= clamp(alpha);
  paint();
  g.restore();
}
function dot(x, y, r, color) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fillStyle = color;
  g.fill();
}
function ink(path, color, width, progress = 1, length = 1600) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = g.lineCap = "round";
  if (progress < 1) g.setLineDash([length * clamp(progress), length * 2]);
  g.stroke(typeof path === "string" ? new Path2D(path) : path);
  g.restore();
}
function pulse(x, y, t) {
  const age = t % 1;
  fade(1 - age, () => {
    g.beginPath();
    g.arc(x, y, 11 + age * 32, 0, tau);
    g.strokeStyle = red;
    g.lineWidth = 2;
    g.stroke();
  });
  dot(x, y, 11, red);
  dot(x, y, 4, white);
}
function lineOfWords(text, x, y, size, u, color = white) {
  g.save();
  g.font = size + "px Inter";
  g.letterSpacing = -0.052 * size + "px";
  for (const w of text.split(" ")) {
    reveal(w, x, y, size, u, color);
    x += g.measureText(w + " ").width;
    u -= 0.09;
  }
  g.restore();
}
// Project a twisted band of fine lines with a single travelling orange edge.
function band(t, x, y, w, h, tilt) {
  place(x, y, 1, tilt, () => {
    for (let j = 0; j < 37; j++) {
      const v = j / 36 - 0.5,
        p = new Path2D();
      for (let i = 0; i <= 110; i++) {
        const q = i / 110,
          phase = q * 7 + t * 0.86;
        const z = Math.cos(phase * 0.89 + t * 0.34);
        p.lineTo(
          (q - 0.5) * w + v * h * 0.52 * z,
          h *
            (0.32 * Math.sin(phase) +
              v * Math.sin(phase * 1.12) +
              0.08 * Math.cos(phase * 2.1)),
        );
      }
      ink(
        p,
        j === 0 ? red : "rgba(240,239,236," + (0.08 + 0.3 * (1 - j / 36)) + ")",
        j === 0 ? 3 : 1.25,
      );
    }
  });
}
function signature(u) {
  const sign =
    "M-161 52 C-55 -65 -11 -179 -66 -110 C-106 -61 -194 145 -90 54 S0 -36 -30 23 S36 -42 26 7 S67 -24 76 0 Q90 16 155 -38";
  ink(sign, white, 9, smooth(u / 1.35), 710);
  ink("M-113 108 Q-40 72 161 67", red, 7, ease((u - 1.04) / 0.68), 285);
}
function ring(t) {
  for (let i = 0; i < 100; i++) {
    const a = (i * tau) / 100 + t * 0.14,
      r = 260 + 10 * Math.sin(a * 5 - t * 2),
      l = i % 5 === 0 ? 24 : 8;
    ink(
      "M" +
        r * Math.cos(a) +
        " " +
        r * Math.sin(a) +
        "l" +
        l * Math.cos(a) +
        " " +
        l * Math.sin(a),
      i % 5 === 0 ? "#8a8a8a" : "#434343",
      2,
    );
  }
}
function orbit(t) {
  for (let j = 0; j < 3; j++) {
    place(0, 0, 1, 0.43 * Math.sin(t * 0.82 + j * 0.5) + j * 0.95, () => {
      let p = new Path2D(),
        a = t * (0.85 + j * 0.23) + j * 2.4;
      p.ellipse(0, 0, 385, 190, 0, 0, tau);
      ink(p, "#484848", 1.6);
      let trail = new Path2D();
      trail.ellipse(0, 0, 385, 190, 0, a - 1.05, a);
      ink(trail, j === 0 ? red : "#bcbcbc", 3);
      dot(
        385 * Math.cos(a),
        190 * Math.sin(a),
        j === 0 ? 10 : 6,
        j === 0 ? red : white,
      );
    });
  }
}
function chat(u) {
  // The three typing dots hand off to the quoted boast.
  const send = smooth((u - 1.35) / 0.6),
    rise = smooth((u - 3.55) / 1.5);
  place(
    1400 + 65 * rise,
    517 - 90 * rise + 14 * Math.sin(u * 2),
    ease(u / 0.66),
    -0.09 + 0.06 * Math.sin(u),
    () => {
      let w = 130 + 168 * send,
        h = 75 + 77 * send;
      rect(-w, -h, w * 2, h * 2, 67, red);
      g.fill(
        new Path2D(
          "M" + (w - 126) + " " + (h - 5) + "q60 49 105 51q-39 -41 -26 -99Z",
        ),
      );
      fade(1 - send, () => {
        for (let i = -1; i < 2; i++)
          dot(52 * i, 12 * Math.sin(7 * u - i * 1.5), 14, black);
      });
      fade(send, () => type("5×", 0, 81, 230, black, "center", -0.08));
    },
  );
}
function peak(u) {
  const xy = (q) => [
    1095 + 660 * q,
    720 -
      467 * Math.exp(-Math.pow((q - 0.43) * 5, 2)) -
      98 * q +
      23 * Math.sin(q * 31) +
      11 * Math.cos(q * 66),
  ];
  const end = 0.43 * ease(u / 1.55) + 0.57 * smooth((u - 1.6) / 2.6);
  let p = new Path2D();
  for (let i = 0; i <= 120; i++) {
    let q = i / 120,
      [x, y] = xy(q);
    if (q <= end) p.lineTo(x, y);
    if (i % 3 === 0)
      for (let k = 800; k > y; k -= 16)
        dot(x, k, 2.1, q <= end ? "#626262" : "#292929");
  }
  ink(p, white, 5);
  const [x, y] = xy(end);
  ink("M" + x + " " + y + "V818", red, 2);
  pulse(x, y, u);
  fade(smooth((u - 1) / 0.5), () =>
    type("Paper peak", 1370, 178, 32, gray, "center"),
  );
  fade(smooth((u - 3.6) / 0.5), () =>
    type("Today?", 1740, 850, 36, red, "right"),
  );
}
function integration(i, t, u, left) {
  const [key, name, one, two, note] = [
    [
      "gecko",
      "CoinGecko",
      "Find the token.",
      "Read its price history.",
      "Data powered by CoinGecko API",
    ],
    [
      "jupiter",
      "Jupiter",
      "Quote the full position.",
      "See the return in USDC.",
      "A quote can differ from an actual sale.",
    ],
    [
      "solana",
      "Solana",
      "Mobile Wallet Adapter",
      "Connect and sign a message.",
      "The tip stays on your phone.",
    ],
  ][i - 4];
  const enter = ease(u / 0.9),
    exit = smooth(1 - left / 0.55);
  fade(smooth((t - 18) / 0.6) * smooth((35 - t) / 0.55), () => {
    place(1410, 529, 0.96 + 0.035 * Math.sin(t * 1.6), 0, () => {
      ring(t);
      orbit(t);
    });
    type("How it’s built", 150, 242, 38, red);
    for (let j = 0; j < 3; j++) {
      const x = 154 + 164 * j;
      rect(x, 288, 145, 4, 2, "#525252");
      rect(
        x,
        288,
        145 * (j < i - 4 ? 1 : j === i - 4 ? u / (u + left) : 0),
        4,
        2,
        red,
      );
    }
  });
  fade((1 - exit) * enter, () => {
    place(0, -55 * exit, 1, 0, () => {
      reveal(name, 142, 495, 146, u);
      lineOfWords(one, 150, 626, 64, u - 0.63);
      lineOfWords(two, 150, 706, 64, u - 1.62, gray);
      reveal(note, 152, 890, 33, u - 2.44, gray);
    });
    place(
      1410 + 400 * (1 - enter) - 220 * exit,
      529 + 14 * Math.sin(t * 1.8),
      (0.63 + 0.37 * enter) * (1 - 0.38 * exit),
      0,
      () => {
        dot(0, 0, 218, black);
        let size = (i === 6 ? 600 : 321) * (1 + 0.046 * Math.sin(u * 1.44));
        g.globalCompositeOperation = "lighten";
        g.drawImage(assets[key], -size / 2, -size / 2, size, size);
      },
    );
  });
}
function stepIcon(n, u) {
  if (n === 0) {
    const d = ease(u / 1.18) * 68;
    for (const v of [-d, d]) {
      rect(-112 + v, -124 + v, 224, 248, 28, v < 0 ? white : red);
      for (let j = 0; j < 3; j++)
        rect(-74 + v, -48 + v + j * 39, j === 2 ? 84 : 144, 10, 5, black);
    }
  } else if (n === 1) {
    const r = 136,
      s = new Path2D();
    s.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + tau * ease(u / 1.26));
    ink(s, white, 10);
    ink("M-72 3L-17 59L87 -57", red, 21, smooth((u - 0.46) / 0.69), 240);
  } else if (n === 2) {
    for (let j = 0; j < 10; j++) {
      const h =
        (70 + 190 * Math.exp(-((j - 3) ** 2) / 4) + 20 * Math.sin(3 * u + j)) *
        ease((u - j * 0.08) / 0.9);
      rect(-157 + j * 33, 126 - h, 21, h, 6, j === 9 || j === 3 ? red : white);
    }
  } else signature(u);
}
function story(i, t, u, left) {
  const out = smooth(left / 0.4);
  if (i >= 4 && i <= 6) {
    integration(i, t, u, left);
    return;
  }
  fade(i === 13 ? 1 : out, () => {
    if (i === 0) {
      fade(0.86, () => band(t, 1620, 485, 1480, 570, -0.95));
      place(125, 0, 1 + 0.015 * u, 0, () => {
        lineOfWords("What is that tip", 0, 488, 141, u + 0.38);
        lineOfWords("really worth?", 0, 643, 149, u - 0.32, red);
      });
    } else if (i === 1) {
      chat(u);
      reveal("The hype", 153, 292, 39, u, red);
      lineOfWords("Every group chat", 147, 460, 103, u);
      lineOfWords("has that friend.", 147, 572, 103, u - 0.49, gray);
      lineOfWords("“It did 5×.”", 148, 764, 131, u - 2.22, red);
    } else if (i === 2) {
      peak(u);
      reveal("The problem", 150, 294, 39, u, red);
      lineOfWords("A peak is history.", 145, 464, 103, u);
      lineOfWords("What could $500", 150, 648, 76, u - 1.36, gray);
      lineOfWords("sell for now?", 150, 730, 76, u - 1.87);
    } else if (i === 3 || i === 12) {
      const close = i === 12;
      fade(0.51, () => band(t, 1030, close ? 255 : 830, 2530, 311, -0.18));
      const w = 1480 + 102 * ease(u / 3.7);
      word(960 - w / 2, close ? 314 : 394, w, u);
      lineOfWords(
        close
          ? "Check the last tip before you trust the next."
          : "Follow a Solana tip from chat to quote.",
        165,
        close ? 785 : 319,
        65,
        u - 0.52,
      );
    } else if (i === 7) {
      workflow(t, u);
    } else if (i === 10 || i === 11) {
      future(i, t, u);
    } else {
      fade(0.6, () => band(t, 1120, 145, 2400, 300, 0.11));
      word(147, 180, 945, u + 0.39);
      lineOfWords("Check the last tip", 143, 581, 83, u);
      lineOfWords("before you trust the next.", 143, 682, 83, u - 0.34, gray);
      reveal("github.com/shane2512/TipTrial", 148, 865, 43, u - 0.89);
      ["repo", "apk"].forEach((name, k) => {
        const x = 1220 + k * 304;
        g.drawImage(assets[name], x, 400, 253, 253);
        type(k ? "APK v0.2.0" : "GitHub", x + 127, 718, 35, white, "center");
      });
    }
  });
}
function sweep(t) {
  for (const at of [3, 9, 14, 18, 35, 161, 166]) {
    if (Math.abs(t - at) > 0.37) continue;
    const a = smooth((t - at + 0.37) / 0.74);
    place(-800 + 3650 * a, 540, 1, 0.27, () => {
      rect(-394, -820, 771, 1640, 0, red);
      rect(-435, -820, 13, 1640, 0, white);
    });
  }
}
function workflow(t, u) {
  const n = Math.min(3, Math.floor(u / 2.4)),
    v = u - n * 2.4;
  type("How it works", 152, 242, 38, red);
  const pos = n - 1 + smooth(v / 0.54);
  for (let j = 0; j < 4; j++) {
    const y = 400 + 143 * j,
      a = 1 - clamp(Math.abs(pos - j));
    fade((0.34 + 0.66 * a) * ease((u - j * 0.1) / 0.8), () => {
      type("0" + (j + 1), 158, y, 39, a > 0.45 ? red : white);
      type(
        [
          "Copy a tip.",
          "Confirm the details.",
          "Compare the quote.",
          "Sign the record.",
        ][j],
        255 + 32 * a,
        y,
        74 + 10 * a,
      );
    });
  }
  const y = 420 + 143 * pos;
  rect(151, y, 866, 2, 1, "#4a4a4a");
  rect(151, y, 866 * clamp(v / 2.4), 3, 1, red);
  place(1440, 539, 1 + 0.03 * Math.cos(u * 2), 0, () => {
    ring(t);
    const a = (u * tau) / 9.6 - Math.PI / 2;
    pulse(270 * Math.cos(a), 270 * Math.sin(a), u);
    fade(ease(v / 0.38) * (n === 3 ? 1 : smooth((2.4 - v) / 0.36)), () =>
      stepIcon(n, v),
    );
  });
}
function future(i, t, u) {
  const plane = i === 10;
  type("Future integrations", 151, 253, 38, red);
  lineOfWords(
    plane ? "From a chat link" : "From a signature",
    146,
    467,
    108,
    u,
  );
  lineOfWords(
    plane ? "to a saved tip." : "to a shared record.",
    146,
    585,
    108,
    u - 0.58,
    gray,
  );
  reveal(
    plane
      ? "An idea for Telegram import"
      : "An idea for verifying a record in a browser",
    153,
    801,
    45,
    u - 1.6,
  );
  place(1460, 525, 1, 0, () => {
    if (plane) {
      const q = ease(u / 2.16),
        drift = smooth((u - 3.45) / 1.55);
      const path = new Path2D();
      path.moveTo(-466, 321);
      path.bezierCurveTo(-3, 369, -364, -8, -260, 58);
      path.quadraticCurveTo(-195, 118, -101, 86);
      g.setLineDash([11, 13]);
      fade(q, () => ink(path, "#888", 3));
      g.setLineDash([]);
      place(
        -355 * (1 - q) + 501 * drift,
        240 * (1 - q) - 542 * drift + 18 * Math.cos(u * 2),
        0.45 + 0.6 * q,
        0.65 * (1 - q) + 0.08 * Math.sin(u * 2),
        () => {
          g.fillStyle = white;
          g.fill(new Path2D("M-212 21L194 -161L119 180L-34 72Z"));
          g.fillStyle = red;
          g.fill(new Path2D("M-95 54L144 -119L-34 72L-72 153Z"));
          g.fillStyle = "#9a280e";
          g.fill(new Path2D("M-72 153L-34 72L5 100Z"));
        },
      );
    } else {
      place(
        0,
        10 * Math.sin(u * 2),
        0.82 + 0.18 * ease(u / 0.8),
        -0.07 + 0.035 * u,
        () => {
          rect(-247, -185, 494, 370, 30, "#555");
          rect(-244, -182, 488, 364, 27, black);
          for (let j = 0; j < 3; j++)
            dot(-209 + j * 23, -149, 6, j === 0 ? red : gray);
          rect(-243, -119, 486, 2, 0, "#555");
          place(0, 11, 0.92, 0, () => signature(u - 0.45));
          place(203, 137, ease((u - 2.22) / 0.64), 0, () => {
            dot(0, 0, 76, red);
            ink(
              "M-32 0L-9 23L36 -25",
              black,
              11,
              smooth((u - 2.5) / 0.44),
              101,
            );
          });
        },
      );
    }
  });
}

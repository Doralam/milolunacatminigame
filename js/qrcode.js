/* ==========================================================================
   Luna & Milo's Snack Catch v8 — Pure-JS ISO/IEC 18004 QR Code Encoder
   Byte mode, Versions 1-6, Error Correction Level M (fallback L up to V6).
   Exposes global.PixelQRCode = { encode, drawToCanvas }.
   ========================================================================== */
(function (global) {
  'use strict';

  // GF(256) with primitive polynomial 0x11D (x^8 + x^4 + x^3 + x^2 + 1)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let g = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], EXP[i]);
      }
      g = next;
    }
    return g;
  }

  function rsComputeEC(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Array(ecLen).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem.shift();
      rem.push(0);
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // Exact ISO/IEC 18004 Table 9 specs for Versions 1-6 (Level M & L fallback)
  const SPECS_M = [
    null,
    { version: 1, size: 21, ecBits: 0, blocks: 1, dataPerBlock: 16, ecPerBlock: 10, align: [] },
    { version: 2, size: 25, ecBits: 0, blocks: 1, dataPerBlock: 28, ecPerBlock: 16, align: [6, 18] },
    { version: 3, size: 29, ecBits: 0, blocks: 1, dataPerBlock: 44, ecPerBlock: 26, align: [6, 22] },
    { version: 4, size: 33, ecBits: 0, blocks: 2, dataPerBlock: 32, ecPerBlock: 18, align: [6, 26] },
    { version: 5, size: 37, ecBits: 0, blocks: 2, dataPerBlock: 43, ecPerBlock: 24, align: [6, 30] },
    { version: 6, size: 41, ecBits: 0, blocks: 4, dataPerBlock: 27, ecPerBlock: 16, align: [6, 34] }
  ];

  const SPECS_L = [
    null,
    { version: 1, size: 21, ecBits: 1, blocks: 1, dataPerBlock: 19, ecPerBlock: 7,  align: [] },
    { version: 2, size: 25, ecBits: 1, blocks: 1, dataPerBlock: 34, ecPerBlock: 10, align: [6, 18] },
    { version: 3, size: 29, ecBits: 1, blocks: 1, dataPerBlock: 55, ecPerBlock: 15, align: [6, 22] },
    { version: 4, size: 33, ecBits: 1, blocks: 1, dataPerBlock: 80, ecPerBlock: 20, align: [6, 26] },
    { version: 5, size: 37, ecBits: 1, blocks: 1, dataPerBlock: 108, ecPerBlock: 26, align: [6, 30] },
    { version: 6, size: 41, ecBits: 1, blocks: 2, dataPerBlock: 68, ecPerBlock: 18, align: [6, 34] }
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const enc = unescape(encodeURIComponent(str));
    const out = [];
    for (let i = 0; i < enc.length; i++) out.push(enc.charCodeAt(i));
    return out;
  }

  function pickSpec(byteLen, preferEC) {
    const order = preferEC === 'L' ? [SPECS_L] : [SPECS_M, SPECS_L];
    for (const table of order) {
      for (let v = 1; v <= 6; v++) {
        const s = table[v];
        const totalData = s.blocks * s.dataPerBlock;
        // Byte mode header (4 bits) + len (8 bits for V1-9) = 12 bits -> 2 bytes reserved
        if (byteLen <= totalData - 2) return s;
      }
    }
    throw new Error(`QR payload too long (${byteLen} bytes)`);
  }

  function buildCodewords(bytes, spec) {
    const totalData = spec.blocks * spec.dataPerBlock;
    const bits = [];
    const pushBits = (val, count) => {
      for (let i = count - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    // Byte mode indicator 0100 + 8-bit length
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    // Up to 4 terminator zero bits
    const maxBits = totalData * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);

    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }

    // Pad with alternating 0xEC, 0x11
    const pads = [0xEC, 0x11];
    let pIdx = 0;
    while (dataBytes.length < totalData) {
      dataBytes.push(pads[pIdx % 2]);
      pIdx += 1;
    }

    // Split into blocks & compute RS EC
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = dataBytes.slice(b * spec.dataPerBlock, (b + 1) * spec.dataPerBlock);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEC(slice, spec.ecPerBlock));
    }

    // Interleave data codewords, then EC codewords
    const finalBytes = [];
    for (let i = 0; i < spec.dataPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i]);
    }
    return finalBytes;
  }

  function createMatrix(size) {
    const m = [];
    const rsv = [];
    for (let r = 0; r < size; r++) {
      m.push(new Int8Array(size));
      rsv.push(new Uint8Array(size));
    }
    return { m, rsv, size };
  }

  function setModule(grid, r, c, val, reserve) {
    if (r < 0 || c < 0 || r >= grid.size || c >= grid.size) return;
    grid.m[r][c] = val ? 1 : 0;
    if (reserve) grid.rsv[r][c] = 1;
  }

  function placeFinder(grid, topR, leftC) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = topR + dr;
        const c = leftC + dc;
        if (r < 0 || c < 0 || r >= grid.size || c >= grid.size) continue;
        if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
          const outer = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setModule(grid, r, c, outer || inner ? 1 : 0, true);
        } else {
          // Separator (white)
          setModule(grid, r, c, 0, true);
        }
      }
    }
  }

  function placeAlignment(grid, centerR, centerC) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dist = Math.max(Math.abs(dr), Math.abs(dc));
        setModule(grid, centerR + dr, centerC + dc, dist !== 1 ? 1 : 0, true);
      }
    }
  }

  function reserveFormatAreas(grid) {
    const s = grid.size;
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        grid.rsv[8][i] = 1;
        grid.rsv[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      grid.rsv[8][s - 1 - i] = 1;
    }
    for (let i = 0; i < 7; i++) {
      grid.rsv[s - 1 - i][8] = 1;
    }
    // Dark module at (4*v + 9, 8) === (size - 8, 8)
    setModule(grid, s - 8, 8, 1, true);
  }

  function setupBaseMatrix(spec) {
    const grid = createMatrix(spec.size);
    const s = spec.size;

    placeFinder(grid, 0, 0);
    placeFinder(grid, 0, s - 7);
    placeFinder(grid, s - 7, 0);

    // Alignment patterns (skipping overlaps with finders)
    for (const r of spec.align) {
      for (const c of spec.align) {
        if ((r === 6 && c === 6) || (r === 6 && c === s - 7) || (r === s - 7 && c === 6)) continue;
        placeAlignment(grid, r, c);
      }
    }

    // Timing patterns
    for (let i = 8; i < s - 8; i++) {
      const bit = i % 2 === 0 ? 1 : 0;
      if (!grid.rsv[6][i]) setModule(grid, 6, i, bit, true);
      if (!grid.rsv[i][6]) setModule(grid, i, 6, bit, true);
    }

    reserveFormatAreas(grid);
    return grid;
  }

  function placeDataBits(grid, codewords) {
    const totalBits = codewords.length * 8;
    let bitIdx = 0;
    let upward = true;
    for (let rightCol = grid.size - 1; rightCol >= 1; rightCol -= 2) {
      if (rightCol === 6) rightCol -= 1; // Skip vertical timing column
      for (let step = 0; step < grid.size; step++) {
        const r = upward ? (grid.size - 1 - step) : step;
        for (let offset = 0; offset < 2; offset++) {
          const c = rightCol - offset;
          if (grid.rsv[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx += 1;
          }
          grid.m[r][c] = bit;
        }
      }
      upward = !upward;
    }
  }

  function maskCondition(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function computeFormatBits(ecBits, maskId) {
    const data5 = (ecBits << 3) | maskId;
    let rem = data5 << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= (0x537 << (i - 10));
    }
    return ((data5 << 10) | rem) ^ 0x5412;
  }

  function writeFormatBits(grid, ecBits, maskId) {
    const bits = computeFormatBits(ecBits, maskId);
    const s = grid.size;
    // Bit 14 (MSB) -> bit 0 (LSB)
    const getB = (idx) => (bits >> idx) & 1;

    // Copy 1: top-left around finder
    grid.m[8][0] = getB(14);
    grid.m[8][1] = getB(13);
    grid.m[8][2] = getB(12);
    grid.m[8][3] = getB(11);
    grid.m[8][4] = getB(10);
    grid.m[8][5] = getB(9);
    grid.m[8][7] = getB(8);
    grid.m[8][8] = getB(7);
    grid.m[7][8] = getB(6);
    grid.m[5][8] = getB(5);
    grid.m[4][8] = getB(4);
    grid.m[3][8] = getB(3);
    grid.m[2][8] = getB(2);
    grid.m[1][8] = getB(1);
    grid.m[0][8] = getB(0);

    // Copy 2: bottom-left & top-right
    for (let i = 0; i < 7; i++) {
      grid.m[s - 1 - i][8] = getB(14 - i);
    }
    for (let i = 0; i < 8; i++) {
      grid.m[8][s - 8 + i] = getB(7 - i);
    }
  }

  function penaltyScore(grid) {
    const m = grid.m;
    const s = grid.size;
    let score = 0;

    // Rule 1: Runs of >= 5 same-color modules
    const checkRun = (getCell) => {
      for (let i = 0; i < s; i++) {
        let prev = getCell(i, 0);
        let run = 1;
        for (let j = 1; j < s; j++) {
          const cur = getCell(i, j);
          if (cur === prev) {
            run += 1;
          } else {
            if (run >= 5) score += 3 + (run - 5);
            prev = cur;
            run = 1;
          }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
    };
    checkRun((r, c) => m[r][c]);
    checkRun((c, r) => m[r][c]);

    // Rule 2: 2x2 solid blocks
    for (let r = 0; r < s - 1; r++) {
      for (let c = 0; c < s - 1; c++) {
        const v = m[r][c];
        if (m[r][c + 1] === v && m[r + 1][c] === v && m[r + 1][c + 1] === v) {
          score += 3;
        }
      }
    }

    // Rule 3: Finder-like 1:1:3:1:1 pattern with 4 light modules on either side
    const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    const matchPattern = (getCell) => {
      for (let i = 0; i < s; i++) {
        for (let j = 0; j <= s - 11; j++) {
          let ok1 = true;
          let ok2 = true;
          for (let k = 0; k < 11; k++) {
            const v = getCell(i, j + k);
            if (v !== p1[k]) ok1 = false;
            if (v !== p2[k]) ok2 = false;
            if (!ok1 && !ok2) break;
          }
          if (ok1 || ok2) score += 40;
        }
      }
    };
    matchPattern((r, c) => m[r][c]);
    matchPattern((c, r) => m[r][c]);

    // Rule 4: Dark module balance around 50%
    let dark = 0;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) dark += m[r][c];
    }
    const pct = (dark * 100) / (s * s);
    const fivePctSteps = Math.floor(Math.abs(pct - 50) / 5);
    score += fivePctSteps * 10;

    return score;
  }

  function cloneWithMask(baseGrid, codewords, ecBits, maskId) {
    const s = baseGrid.size;
    const g = createMatrix(s);
    for (let r = 0; r < s; r++) {
      g.m[r].set(baseGrid.m[r]);
      g.rsv[r].set(baseGrid.rsv[r]);
    }
    placeDataBits(g, codewords);
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (!g.rsv[r][c] && maskCondition(maskId, r, c)) {
          g.m[r][c] ^= 1;
        }
      }
    }
    writeFormatBits(g, ecBits, maskId);
    return g;
  }

  function encode(text, options) {
    const str = String(text || '');
    const bytes = utf8Bytes(str);
    const preferEC = (options && options.ecLevel) || 'M';
    const spec = pickSpec(bytes.length, preferEC);
    const codewords = buildCodewords(bytes, spec);
    const base = setupBaseMatrix(spec);

    let bestGrid = null;
    let bestMask = 0;
    let bestPenalty = Infinity;

    for (let maskId = 0; maskId < 8; maskId++) {
      const candidate = cloneWithMask(base, codewords, spec.ecBits, maskId);
      const p = penaltyScore(candidate);
      if (p < bestPenalty) {
        bestPenalty = p;
        bestMask = maskId;
        bestGrid = candidate;
      }
    }

    const modules = [];
    for (let r = 0; r < spec.size; r++) {
      modules.push(Array.from(bestGrid.m[r]));
    }
    return {
      version: spec.version,
      ecLevel: spec.ecBits === 0 ? 'M' : 'L',
      mask: bestMask,
      size: spec.size,
      modules
    };
  }

  function drawToCanvas(ctx, text, x, y, boxSize, opts) {
    const qr = encode(text, opts);
    const size = qr.size;
    // Pure white quiet zone (>= 3–4 modules combined with white outer card padding)
    const padTarget = (opts && typeof opts.pad === 'number') ? opts.pad : 16;
    const cell = Math.max(1, Math.floor((boxSize - padTarget) / size));
    const drawSize = cell * size;
    const ox = Math.round(x + (boxSize - drawSize) / 2);
    const oy = Math.round(y + (boxSize - drawSize) / 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(boxSize), Math.round(boxSize));

    ctx.fillStyle = (opts && opts.color) || '#1A1A1A';
    for (let r = 0; r < size; r++) {
      const row = qr.modules[r];
      for (let c = 0; c < size; c++) {
        if (row[c]) {
          ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
        }
      }
    }
    ctx.restore();
    return qr;
  }

  global.PixelQRCode = {
    encode,
    drawToCanvas
  };
})(typeof window !== 'undefined' ? window : globalThis);

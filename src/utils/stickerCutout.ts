// Automatic background removal utility for creating custom stickers from gallery photos

export interface StickerCutoutOptions {
  /** Color distance threshold (0 - 150). Higher removes more background shades. Default ~46 */
  tolerance?: number;
  /** Max output dimension in pixels. Default 320 */
  maxSize?: number;
}

/**
 * Loads an image File/DataURL, performs automatic corner-seeded flood-fill & chroma
 * background removal with soft edge feathering, and returns a transparent PNG DataURL.
 */
export async function createStickerFromImage(
  imageSrc: string,
  options: StickerCutoutOptions = {}
): Promise<string> {
  const tolerance = options.tolerance ?? 48;
  const maxSize = options.maxSize ?? 320;

  const img = await loadImage(imageSrc);
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return imageSrc;

  ctx.drawImage(img, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Sample average border/corner background color
  const sampleCoords: [number, number][] = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
    [0, Math.floor(height / 2)],
    [width - 1, Math.floor(height / 2)],
  ];

  // Flood-fill from all border pixels whose color matches any edge seed within tolerance
  const visited = new Uint8Array(width * height);
  const bgMask = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const colorDist = (idxA: number, rB: number, gB: number, bB: number) => {
    const dr = data[idxA] - rB;
    const dg = data[idxA + 1] - gB;
    const db = data[idxA + 2] - bB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  // Use the top-left / dominant corner color as primary background reference
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const [sx, sy] of sampleCoords) {
    const idx = (sy * width + sx) * 4;
    sumR += data[idx];
    sumG += data[idx + 1];
    sumB += data[idx + 2];
  }
  const refR = sumR / sampleCoords.length;
  const refG = sumG / sampleCoords.length;
  const refB = sumB / sampleCoords.length;

  const seedPixel = (x: number, y: number) => {
    const pos = y * width + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (colorDist(idx, refR, refG, refB) <= tolerance * 1.45) {
      visited[pos] = 1;
      bgMask[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < width; x++) {
    seedPixel(x, 0);
    seedPixel(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    seedPixel(0, y);
    seedPixel(width - 1, y);
  }

  const dirs = [-1, 1, -width, width];
  while (head < tail) {
    const pos = queue[head++];
    const px = pos % width;
    const py = Math.floor(pos / width);
    const pIdx = pos * 4;
    const pr = data[pIdx];
    const pg = data[pIdx + 1];
    const pb = data[pIdx + 2];

    for (const d of dirs) {
      const nx = d === -1 ? px - 1 : d === 1 ? px + 1 : px;
      const ny = d === -width ? py - 1 : d === width ? py + 1 : py;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const nPos = ny * width + nx;
      if (visited[nPos]) continue;

      const nIdx = nPos * 4;
      const distRef = colorDist(nIdx, refR, refG, refB);
      const distNeighbor = colorDist(nIdx, pr, pg, pb);
      if (distRef <= tolerance * 1.35 || distNeighbor <= tolerance * 0.55) {
        visited[nPos] = 1;
        bgMask[nPos] = 1;
        queue[tail++] = nPos;
      }
    }
  }

  // Apply alpha removal + gentle 1px edge anti-aliasing feather
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pos = y * width + x;
      const idx = pos * 4;
      if (bgMask[pos] === 1) {
        data[idx + 3] = 0;
      } else {
        // Count transparent neighbors for smooth sticker edges
        let bgNeighbors = 0;
        if (x > 0 && bgMask[pos - 1]) bgNeighbors++;
        if (x < width - 1 && bgMask[pos + 1]) bgNeighbors++;
        if (y > 0 && bgMask[pos - width]) bgNeighbors++;
        if (y < height - 1 && bgMask[pos + width]) bgNeighbors++;
        if (bgNeighbors > 0) {
          data[idx + 3] = Math.round(data[idx + 3] * (1 - bgNeighbors * 0.14));
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Crop transparent padding tightly around the sticker subject
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let hasOpaque = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 20) {
        hasOpaque = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!hasOpaque) {
    return canvas.toDataURL('image/png');
  }

  const pad = 6;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return canvas.toDataURL('image/png');

  outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return outCanvas.toDataURL('image/png');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

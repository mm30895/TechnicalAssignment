const { createCanvas, loadImage } = require('canvas');

/**
 * Compares two images pixel-by-pixel and returns whether they match within a given tolerance.
 *
 * @async
 * @param {string} img1Path - Path to the first image file.
 * @param {string} img2Path - Path to the second image file.
 * @param {number} [tolerance=0] - Allowed percentage of mismatched pixels (0 for pixel-perfect).
 * @returns {Promise<boolean>} - Returns true if images match within the tolerance, false otherwise.
 * @throws {Error} If images are not the same size.
 */
async function compareImages(img1Path, img2Path, tolerance = 0) {
  const img1 = await loadImage(img1Path);
  const img2 = await loadImage(img2Path);

  if (img1.width !== img2.width || img1.height !== img2.height) {
    throw new Error('Images must be the same size for comparison');
  }

  const width = img1.width;
  const height = img1.height;

  // Draw both images to canvases
  const canvas1 = createCanvas(width, height);
  const canvas2 = createCanvas(width, height);
  const ctx1 = canvas1.getContext('2d');
  const ctx2 = canvas2.getContext('2d');

  ctx1.drawImage(img1, 0, 0, width, height);
  ctx2.drawImage(img2, 0, 0, width, height);

  const data1 = ctx1.getImageData(0, 0, width, height).data;
  const data2 = ctx2.getImageData(0, 0, width, height).data;

  let diffPixels = 0;
  const totalPixels = width * height;
  //console.log(`color1: ${data1[0]}, ${data1[1]}, ${data1[2]}, ${data1[3]} `);
  //console.log(`color2: ${data2[0]}, ${data2[1]}, ${data2[2]}, ${data2[3]} `);

  // Compare pixel-by-pixel
  for (let i = 0; i < data1.length; i += 4) {
    const r1 = data1[i], g1 = data1[i + 1], b1 = data1[i + 2], a1 = data1[i + 3];
    const r2 = data2[i], g2 = data2[i + 1], b2 = data2[i + 2], a2 = data2[i + 3];

    // Euclidean distance in RGBA space
    const diff =
      Math.sqrt(
        (r1 - r2) ** 2 +
        (g1 - g2) ** 2 +
        (b1 - b2) ** 2 +
        (a1 - a2) ** 2
      );
    // If color distance exceeds 5 (slight noise tolerance), count as mismatch
    if (diff > 5) diffPixels++;
  }

  const mismatchPercentage = (diffPixels / totalPixels) * 100;
  //console.log(`Mismatch Percentage: ${mismatchPercentage.toFixed(2)}%`);

  // Match or not based on tolerance threshold
  return mismatchPercentage <= tolerance;
}

module.exports = { compareImages };

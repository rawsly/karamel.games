/** In-place, four-connected fill. Transparent pixels are visually white. */
export function bucketPaint(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  color: string,
) {
  if (
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    x < 0 ||
    y < 0 ||
    x >= width ||
    y >= height ||
    pixels.length !== width * height * 4
  )
    return
  const rgb = (index: number) => {
    const alpha = pixels[index + 3] / 255
    return [0, 1, 2].map((offset) =>
      Math.round(pixels[index + offset] * alpha + 255 * (1 - alpha)),
    )
  }
  const replacement = [1, 3, 5].map((offset) =>
    parseInt(color.slice(offset, offset + 2), 16),
  )
  const target = rgb((y * width + x) * 4)
  if (replacement.every((value, i) => value === target[i])) return
  const visited = new Uint8Array(width * height)
  const queue = new Int32Array(width * height)
  let head = 0,
    tail = 0
  function enqueue(pixel: number) {
    if (visited[pixel]) return
    visited[pixel] = 1
    const index = pixel * 4
    const alpha = pixels[index + 3] / 255
    for (let channel = 0; channel < 3; channel++) {
      const value = pixels[index + channel] * alpha + 255 * (1 - alpha)
      if (Math.abs(value - target[channel]) > 32) return
    }
    queue[tail++] = pixel
  }
  enqueue(y * width + x)
  while (head < tail) {
    const pixel = queue[head++]
    const index = pixel * 4
    pixels[index] = replacement[0]
    pixels[index + 1] = replacement[1]
    pixels[index + 2] = replacement[2]
    pixels[index + 3] = 255
    const column = pixel % width
    if (column > 0) enqueue(pixel - 1)
    if (column < width - 1) enqueue(pixel + 1)
    if (pixel >= width) enqueue(pixel - width)
    if (pixel < width * (height - 1)) enqueue(pixel + width)
  }
}

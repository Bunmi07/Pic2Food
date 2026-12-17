/**
 * The fried-rice bowl and the stone-counter speckles for the Welcome scene.
 *
 * The shapes are generated once, with the same fixed seed as the design
 * reference, so the bowl looks the same on every visit. This file only
 * builds path strings. The colors live on the SVG components next to it.
 */

export type BowlArt = {
  grains: string
  chicken: string
  carrots: string
  peas: string
  scallions: string
  sesame: string
  speckles: string
}

function buildBowlArt(): BowlArt {
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const inBowl = (radiusX: number, radiusY: number) => {
    const angle = random() * Math.PI * 2
    const distance = Math.sqrt(random())
    return [120 + Math.cos(angle) * radiusX * distance, 124 + Math.sin(angle) * radiusY * distance]
  }
  const fixed = (value: number) => value.toFixed(1)

  let grains = ''
  for (let index = 0; index < 170; index += 1) {
    const [x, y] = inBowl(68, 60)
    const angle = random() * Math.PI
    const dx = Math.cos(angle) * 3.2
    const dy = Math.sin(angle) * 3.2
    const nx = -Math.sin(angle) * 1.3
    const ny = Math.cos(angle) * 1.3
    grains += `M${fixed(x - dx)} ${fixed(y - dy)}Q${fixed(x + nx)} ${fixed(y + ny)} ${fixed(x + dx)} ${fixed(y + dy)}Q${fixed(x - nx)} ${fixed(y - ny)} ${fixed(x - dx)} ${fixed(y - dy)}Z`
  }

  const blobs = (count: number, radiusX: number, radiusY: number, width: number, height: number) => {
    let path = ''
    for (let index = 0; index < count; index += 1) {
      const [x, y] = inBowl(radiusX, radiusY)
      const angle = random() * Math.PI
      const points = [
        [-width, -height],
        [width, -height * 0.8],
        [width * 0.9, height],
        [-width * 0.8, height * 0.9],
      ].map(([px, py]) => [
        x + px * Math.cos(angle) - py * Math.sin(angle),
        y + px * Math.sin(angle) + py * Math.cos(angle),
      ])
      path += `M${points.map((point) => `${fixed(point[0])} ${fixed(point[1])}`).join('L')}Z`
    }
    return path
  }

  const dots = (count: number, radiusX: number, radiusY: number, radius: number) => {
    let path = ''
    for (let index = 0; index < count; index += 1) {
      const [x, y] = inBowl(radiusX, radiusY)
      path += `M${fixed(x - radius)} ${fixed(y)}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`
    }
    return path
  }

  let scallions = ''
  for (let index = 0; index < 12; index += 1) {
    const [x, y] = inBowl(60, 52)
    scallions += `M${fixed(x - 2.4)} ${fixed(y)}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0`
  }

  let speckles = ''
  for (let index = 0; index < 90; index += 1) {
    const x = random() * 300
    const y = random() * 300
    const radius = 0.6 + random() * 1.2
    speckles += `M${fixed(x - radius)} ${fixed(y)}a${fixed(radius)} ${fixed(radius)} 0 1 0 ${fixed(2 * radius)} 0a${fixed(radius)} ${fixed(radius)} 0 1 0 ${fixed(-2 * radius)} 0Z`
  }

  return {
    grains,
    chicken: blobs(9, 58, 50, 7, 5),
    carrots: blobs(16, 62, 54, 2.8, 2.8),
    peas: dots(22, 62, 54, 2.8),
    scallions,
    sesame: dots(14, 56, 48, 0.9),
    speckles,
  }
}

/** Built once at load. The Welcome scene must not regenerate these per frame. */
export const bowlArt = buildBowlArt()

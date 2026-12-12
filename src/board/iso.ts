/** Isometric projection shared by the world renderer, fit logic and jump. */

const A = Math.cos(Math.PI / 6); // 0.866...
const B = Math.sin(Math.PI / 6); // 0.5

export interface Pt {
  x: number;
  y: number;
}

/** world (x, y) → screen (x, y) on the isometric ground plane */
export function project(x: number, y: number): Pt {
  return { x: (x - y) * A, y: (x + y) * B };
}

/** screen (x, y) on the ground plane → world (x, y) */
export function unproject(sx: number, sy: number): Pt {
  return { x: sx / (2 * A) + sy / (2 * B), y: -sx / (2 * A) + sy / (2 * B) };
}

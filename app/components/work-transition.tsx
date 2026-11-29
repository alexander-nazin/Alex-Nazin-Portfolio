'use client'
import { useEffect, useRef } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'

/**
 * Services -> Projects transition.
 *
 * A full-screen dark layer (#212121, same as Services) carries the word WORK.
 * W, R and K are solid letters; the O is a green ring whose inside is a true cut-out
 * (SVG mask) of the dark layer, so the real Projects section pinned underneath shows
 * through it.
 *
 * Phase 1 (rise): the layer scrolls up naturally after the last Services card, so the
 * word rises from the bottom until it sits in the middle of the screen.
 * Phase 2 (zoom): the layer is pinned and scales from the centre of the O until the ring
 * clears every screen corner, then it is hidden and Projects scrolls on normally.
 */

export interface WorkGeometry {
  vw: number
  vh: number
  fontSize: number
  family: string
  baseline: number
  xW: number
  xR: number
  xK: number
  cx: number
  cy: number
  ringRadius: number // radius of the ring's stroke centre line
  stroke: number
  holeRadius: number // radius of the cut-out (meets the ring's stroke centre)
  maxScale: number // scale at which the ring's inner edge clears every screen corner
}

const LETTER_SPACING_EM = -0.02
export const WORK_TEXT_COLOR = '#f2f2f0'
export const WORK_RING_COLOR = '#729E84'

/** Measure stroke thickness of the font's O by scanning a rendered glyph. */
function measureOStroke(font: string, fontSize: number): number {
  const size = Math.ceil(fontSize * 1.6)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return fontSize * 0.12
  ctx.font = font
  ctx.fillStyle = '#000'
  ctx.textBaseline = 'alphabetic'
  const m = ctx.measureText('O')
  const x = fontSize * 0.2 + m.actualBoundingBoxLeft
  const y = fontSize * 0.2 + m.actualBoundingBoxAscent
  ctx.fillText('O', x, y)
  const data = ctx.getImageData(0, 0, size, size).data
  const ink = (px: number, py: number) => data[(py * size + px) * 4 + 3] > 127

  // Horizontal run at the vertical centre (side stems)
  const midY = Math.round(y - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  let side = 0
  for (let px = 0, inRun = false; px < size; px++) {
    if (ink(px, midY)) { inRun = true; side++ } else if (inRun) break
  }
  // Vertical run at the horizontal centre (top bowl)
  const midX = Math.round(x + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2)
  let top = 0
  for (let py = 0, inRun = false; py < size; py++) {
    if (ink(midX, py)) { inRun = true; top++ } else if (inRun) break
  }
  const avg = (side + top) / 2
  return avg > 0 ? avg : fontSize * 0.12
}

export function computeWorkGeometry(vw: number, vh: number, isMobile: boolean): WorkGeometry | null {
  const family = getComputedStyle(document.body).getPropertyValue('--font-heading').trim()
  if (!family) return null
  const fontSize = isMobile ? Math.min(vw * 0.3, vh * 0.3) : Math.min(vw * 0.24, vh * 0.42)
  const font = `700 ${fontSize}px ${family}`
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return null
  ctx.font = font

  const mW = ctx.measureText('W')
  const mO = ctx.measureText('O')
  const mR = ctx.measureText('R')
  const mK = ctx.measureText('K')
  const ls = LETTER_SPACING_EM * fontSize

  // Visible width: from W's ink to K's ink
  const advance = mW.width + ls + mO.width + ls + mR.width + ls
  const inkLeft = -mW.actualBoundingBoxLeft
  const inkRight = advance + mK.actualBoundingBoxRight
  const xW = (vw - (inkRight - inkLeft)) / 2 - inkLeft
  const xO = xW + mW.width + ls
  const xR = xO + mO.width + ls
  const xK = xR + mR.width + ls

  // Vertical: centre the O's ink box on the screen
  const oAscent = mO.actualBoundingBoxAscent
  const oDescent = mO.actualBoundingBoxDescent
  const cy = vh / 2
  const baseline = cy + (oAscent - oDescent) / 2

  // The ring uses the O's height (incl. overshoot) so it sits on the same baseline/cap line
  const cx = xO + (mO.actualBoundingBoxRight - mO.actualBoundingBoxLeft) / 2
  const outerRadius = (oAscent + oDescent) / 2
  const stroke = measureOStroke(font, fontSize)
  const ringRadius = outerRadius - stroke / 2
  const holeRadius = ringRadius
  const innerRadius = outerRadius - stroke

  const farthest = Math.max(
    Math.hypot(cx, cy),
    Math.hypot(vw - cx, cy),
    Math.hypot(cx, vh - cy),
    Math.hypot(vw - cx, vh - cy)
  )
  const maxScale = (farthest / innerRadius) * 1.04

  return {
    vw, vh, fontSize, family, baseline, xW, xR, xK, cx, cy,
    ringRadius, stroke, holeRadius, maxScale,
  }
}

/** Eased zoom progress shared by the dark layer and the Projects parallax. */
export function easeZoom(p: number) {
  const c = Math.min(1, Math.max(0, p))
  return Math.pow(c, 1.35)
}

interface Props {
  geometry: WorkGeometry | null
  /** 0 -> 1 while the layer rises from the bottom of the screen to its pinned position */
  riseProgress: MotionValue<number>
  /** 0 -> 1 across the pinned zoom */
  zoomProgress: MotionValue<number>
  reduceMotion: boolean
}

export default function WorkTransition({ geometry, riseProgress, zoomProgress, reduceMotion }: Props) {
  const maxScale = geometry?.maxScale ?? 20

  // Zoom in log space so it feels like constant forward motion, accelerating slightly
  // The layer is removed once the ring has cleared the screen
  const layerVisibility = useTransform(zoomProgress, (p) => (p >= 0.999 ? 'hidden' : 'visible'))
  const layerOpacity = useTransform(zoomProgress, (p) => (reduceMotion ? 1 - p : 1))

  // The word is always solid; while rising it travels a little extra distance and settles
  const wordY = useTransform(riseProgress, [0.3, 1], reduceMotion ? [0, 0] : [70, 0])

  // Zoom by shrinking the SVG viewBox around the centre of the O (log space, slight ease-in).
  // The browser re-renders the vectors at every step, so letters and ring stay sharp,
  // unlike a CSS scale which magnifies an already-rasterised layer.
  const svgRef = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (!geometry) return
    const apply = (p: number) => {
      const svg = svgRef.current
      if (!svg) return
      const s = reduceMotion ? 1 : Math.pow(maxScale, easeZoom(p))
      const w = geometry.vw / s
      const h = geometry.vh / s
      const x = geometry.cx - geometry.cx / s
      const y = geometry.cy - geometry.cy / s
      svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`)
    }
    apply(zoomProgress.get())
    return zoomProgress.on('change', apply)
  }, [geometry, maxScale, reduceMotion, zoomProgress])

  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      style={{ visibility: layerVisibility, opacity: layerOpacity }}
    >
      {geometry ? (
        <svg
          ref={svgRef}
          width={geometry.vw}
          height={geometry.vh}
          viewBox={`0 0 ${geometry.vw} ${geometry.vh}`}
          preserveAspectRatio="none"
          className="absolute inset-0 block"
        >
          <defs>
            <mask id="work-o-window" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000">
              <rect x="-100000" y="-100000" width="200000" height="200000" fill="white" />
              <motion.circle
                cx={geometry.cx}
                cy={geometry.cy}
                r={geometry.holeRadius}
                fill="black"
                style={{ y: wordY }}
              />
            </mask>
          </defs>

          {/* Solid dark layer with only the O cut out */}
          <rect x="0" y="0" width={geometry.vw} height={geometry.vh} fill="#212121" mask="url(#work-o-window)" />

          <motion.g style={{ y: wordY }}>
            <g
              fill={WORK_TEXT_COLOR}
              fontFamily={geometry.family}
              fontWeight={700}
              fontSize={geometry.fontSize}
            >
              <text x={geometry.xW} y={geometry.baseline}>W</text>
              <text x={geometry.xR} y={geometry.baseline}>R</text>
              <text x={geometry.xK} y={geometry.baseline}>K</text>
            </g>
            <circle
              cx={geometry.cx}
              cy={geometry.cy}
              r={geometry.ringRadius}
              fill="none"
              stroke={WORK_RING_COLOR}
              strokeWidth={geometry.stroke}
            />
          </motion.g>
        </svg>
      ) : (
        <div className="absolute inset-0 bg-[#212121]" />
      )}
    </motion.div>
  )
}

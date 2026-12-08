/**
 * CONSTRUCTION CANVAS — the multi-cursor drawing engine.
 *
 * The intro measures real DOM rectangles and hands them here as timed tasks.
 * Independent cursors travel to their assigned element, trace its outline,
 * drop nodes and reveal the real element when the path is complete.
 *
 * Nothing here captures pointer input; the canvas is decorative.
 */

import { useEffect, useRef } from 'react'

export type BuildColor = 'acid' | 'cyan' | 'white' | 'amber'
export type BuildKind =
  | 'frame'
  | 'brackets'
  | 'text'
  | 'line'
  | 'vline'
  | 'orbit'

export interface BuildPoint {
  x: number
  y: number
}

export interface BuildTask {
  id: string
  /** Each path is drawn as one continuous stroke. Paths are joined with a pen lift. */
  paths: BuildPoint[][]
  /** Absolute `performance.now()` timestamp when tracing should begin. */
  startAt: number
  duration: number
  color: BuildColor
  label: string
  kind: BuildKind
  /** CSS selector(s) whose real DOM elements are revealed on completion. */
  reveal?: string
}

/**
 * One element's outline, shared by all cursors that draw a piece of it. The
 * element is revealed only when every piece has been traced.
 */
interface TaskGroup {
  id: string
  remaining: number
  reveal?: string
}

interface RuntimeTask extends BuildTask {
  claimed: boolean
  completed: boolean
  lengths: number[]
  total: number
  group?: TaskGroup
}

interface Cursor {
  x: number
  y: number
  color: BuildColor
  label: string
  task: RuntimeTask | null
  trail: BuildPoint[]
  phase: number
  homeX: number
  homeY: number
  travelFrom: BuildPoint
  claimedAt: number
  lastPoint: BuildPoint | null
  lastPath: number
}

interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  color: BuildColor
  born: number
}

interface Node {
  x: number
  y: number
  radius: number
  alpha: number
  color: BuildColor
}

interface ConstructionCanvasProps {
  tasks: BuildTask[]
  complete: boolean
}

const RGB: Record<BuildColor, string> = {
  acid: '255, 77, 46',
  cyan: '47, 75, 255',
  white: '26, 20, 15',
  amber: '255, 183, 3',
}

const CURSOR_COLORS: BuildColor[] = ['acid', 'cyan', 'white', 'acid', 'cyan', 'white']

function pathLength(path: BuildPoint[]): number {
  let total = 0
  for (let index = 1; index < path.length; index += 1) {
    total += Math.hypot(path[index].x - path[index - 1].x, path[index].y - path[index - 1].y)
  }
  return total
}

function withMetrics(task: BuildTask): RuntimeTask {
  const lengths = task.paths.map(pathLength)
  const total = lengths.reduce((sum, value) => sum + value, 0)
  return { ...task, claimed: false, completed: false, lengths, total }
}

function tipAt(task: RuntimeTask, distance: number): { point: BuildPoint; pathIndex: number } {
  let remaining = distance
  for (let index = 0; index < task.paths.length; index += 1) {
    const path = task.paths[index]
    const length = task.lengths[index]
    if (remaining <= length && path.length > 0) {
      let travelled = 0
      for (let pointIndex = 1; pointIndex < path.length; pointIndex += 1) {
        const from = path[pointIndex - 1]
        const to = path[pointIndex]
        const segment = Math.hypot(to.x - from.x, to.y - from.y)
        if (travelled + segment >= remaining) {
          const ratio = segment === 0 ? 0 : (remaining - travelled) / segment
          return {
            point: {
              x: from.x + (to.x - from.x) * ratio,
              y: from.y + (to.y - from.y) * ratio,
            },
            pathIndex: index,
          }
        }
        travelled += segment
      }
      return { point: path[path.length - 1], pathIndex: index }
    }
    remaining -= length
  }

  const lastPath = task.paths[task.paths.length - 1] ?? []
  return {
    point: lastPath[lastPath.length - 1] ?? { x: 0, y: 0 },
    pathIndex: Math.max(0, task.paths.length - 1),
  }
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Cut one polyline into `count` contiguous pieces of roughly equal arc length.
 * Neighbouring pieces share their boundary point, so the outline stays closed.
 */
function slicePath(path: BuildPoint[], count: number): BuildPoint[][] {
  if (count <= 1 || path.length < 2) return [path]
  const step = pathLength(path) / count
  if (step <= 0) return [path]

  const pieces: BuildPoint[][] = []
  let current: BuildPoint[] = [path[0]]
  let travelled = 0
  let target = step

  for (let index = 1; index < path.length; index += 1) {
    let from = path[index - 1]
    const to = path[index]
    let segment = Math.hypot(to.x - from.x, to.y - from.y)

    while (pieces.length < count - 1 && travelled + segment >= target && segment > 0) {
      const ratio = (target - travelled) / segment
      const cut = {
        x: from.x + (to.x - from.x) * ratio,
        y: from.y + (to.y - from.y) * ratio,
      }
      current.push(cut)
      pieces.push(current)
      current = [cut]
      segment = Math.hypot(to.x - cut.x, to.y - cut.y)
      from = cut
      travelled = target
      target += step
    }

    travelled += segment
    current.push(to)
  }

  if (current.length > 1) pieces.push(current)
  return pieces
}

/**
 * Split one element's outline into `parts` pieces of similar length, so several
 * cursors can trace it at once. Each piece keeps the element's colour and label.
 */
function splitOutline(task: BuildTask, parts: number): BuildTask[] {
  if (parts <= 1) return [task]

  const lengths = task.paths.map(pathLength)
  const total = lengths.reduce((sum, value) => sum + value, 0)
  if (total < 40) return [task]

  const budget = total / parts
  const chunks: BuildPoint[][] = []
  task.paths.forEach((path, index) => {
    const count = Math.max(1, Math.ceil(lengths[index] / budget))
    chunks.push(...slicePath(path, count))
  })

  // Walk the chunks in order and close a group whenever it reaches its share.
  const groups: BuildPoint[][][] = []
  let current: BuildPoint[][] = []
  let filled = 0
  chunks.forEach((chunk) => {
    const length = pathLength(chunk)
    if (current.length && filled + length / 2 > budget && groups.length < parts - 1) {
      groups.push(current)
      current = []
      filled = 0
    }
    current.push(chunk)
    filled += length
  })
  if (current.length) groups.push(current)

  return groups.map((paths, index) => ({
    ...task,
    id: `${task.id}#${index}`,
    paths,
  }))
}

/**
 * Decide how many cursors each element in a batch gets, so the whole batch
 * uses every available cursor. Longer outlines get the spare cursors first.
 */
function cursorShares(lengths: number[], cursorTotal: number): number[] {
  const count = lengths.length
  if (count === 0) return []
  const base = Math.max(1, Math.floor(cursorTotal / count))
  let spare = Math.max(0, cursorTotal - base * count)

  const shares = lengths.map(() => base)
  const longestFirst = lengths
    .map((length, index) => ({ length, index }))
    .sort((a, b) => b.length - a.length)
  for (const { index } of longestFirst) {
    if (spare <= 0) break
    shares[index] += 1
    spare -= 1
  }
  return shares
}

export default function ConstructionCanvas({ tasks, complete }: ConstructionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const runtimeRef = useRef<RuntimeTask[]>([])
  const completeRef = useRef(complete)
  const cursorCountRef = useRef(6)

  useEffect(() => {
    completeRef.current = complete
  }, [complete])

  useEffect(() => {
    // Ids of elements already queued. A piece belongs to its element's group.
    const seen = new Set(runtimeRef.current.map((task) => task.group?.id ?? task.id))
    const fresh = tasks.filter((task) => !seen.has(task.id))
    if (!fresh.length) return

    // Every element in this batch is traced by several cursors together, so the
    // whole batch uses all cursors instead of leaving most of them idle.
    const shares = cursorShares(
      fresh.map((task) => task.paths.reduce((sum, path) => sum + pathLength(path), 0)),
      cursorCountRef.current,
    )

    fresh.forEach((task, index) => {
      const pieces = splitOutline(task, shares[index])
      const group: TaskGroup = { id: task.id, remaining: pieces.length, reveal: task.reveal }
      pieces.forEach((piece) => {
        const runtime = withMetrics({ ...piece, reveal: undefined })
        runtime.group = group
        runtimeRef.current.push(runtime)
      })
    })
  }, [tasks])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 1
    let height = 1
    let dpr = 1
    let raf = 0
    let lastDraw = 0
    let lastFrame = 0
    let cancelled = false

    const cursors: Cursor[] = []
    const segments: Segment[] = []
    const nodes: Node[] = []

    const makeCursor = (index: number): Cursor => {
      const fromLeft = index % 2 === 0
      return {
        x: fromLeft ? -48 : width + 48,
        y: height * (0.18 + index * 0.14),
        color: CURSOR_COLORS[index % CURSOR_COLORS.length],
        label: `C${index + 1}`,
        task: null,
        trail: [],
        phase: index * 1.7,
        homeX: width * (0.2 + (index % 3) * 0.28),
        homeY: height * (0.3 + Math.floor(index / 3) * 0.28),
        travelFrom: { x: 0, y: 0 },
        claimedAt: 0,
        lastPoint: null,
        lastPath: -1,
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 1.7)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const desired = width < 640 ? 3 : width < 1180 ? 5 : 6
      cursorCountRef.current = desired
      if (cursors.length < desired) {
        for (let index = cursors.length; index < desired; index += 1) {
          cursors.push(makeCursor(index))
        }
      } else if (cursors.length > desired) {
        cursors.length = desired
      }

      cursors.forEach((cursor, index) => {
        cursor.homeX = width * (0.18 + (index % 3) * 0.3)
        cursor.homeY = height * (0.28 + Math.floor(index / 3) * 0.32)
      })
    }

    const claimTasks = (now: number) => {
      const pool = runtimeRef.current
      cursors.forEach((cursor) => {
        if (cursor.task) return
        let candidate: RuntimeTask | null = null
        for (const task of pool) {
          if (task.claimed || task.completed) continue
          if (task.startAt - now > 800) continue
          if (!candidate || task.startAt < candidate.startAt) candidate = task
        }
        if (!candidate) return

        candidate.claimed = true
        cursor.task = candidate
        cursor.claimedAt = now
        cursor.color = candidate.color
        cursor.travelFrom = { x: cursor.x, y: cursor.y }
        cursor.lastPoint = null
        cursor.lastPath = -1
        cursor.trail = [{ x: cursor.x, y: cursor.y }]
      })
    }

    const update = (now: number, dt: number) => {
      claimTasks(now)

      cursors.forEach((cursor, index) => {
        const task = cursor.task
        if (!task) {
          // Idle drift while waiting for the next construction task.
          const drift = now * 0.00042 + cursor.phase
          const targetX = cursor.homeX + Math.cos(drift) * 46
          const targetY = cursor.homeY + Math.sin(drift * 1.27) * 34
          const dx = targetX - cursor.x
          const dy = targetY - cursor.y
          const distance = Math.hypot(dx, dy)
          if (distance > 1) {
            const speed = 0.22 * dt
            cursor.x += (dx / distance) * Math.min(distance, speed)
            cursor.y += (dy / distance) * Math.min(distance, speed)
          }
          cursor.color = CURSOR_COLORS[index % CURSOR_COLORS.length]
          cursor.trail.push({ x: cursor.x, y: cursor.y })
          if (cursor.trail.length > 14) cursor.trail.shift()
          return
        }

        if (now < task.startAt) {
          const travel = Math.max(1, task.startAt - cursor.claimedAt)
          const progress = easeOut(Math.min(1, (now - cursor.claimedAt) / travel))
          const goal = task.paths[0]?.[0] ?? { x: cursor.x, y: cursor.y }
          cursor.x = cursor.travelFrom.x + (goal.x - cursor.travelFrom.x) * progress
          cursor.y = cursor.travelFrom.y + (goal.y - cursor.travelFrom.y) * progress
          cursor.trail.push({ x: cursor.x, y: cursor.y })
          if (cursor.trail.length > 20) cursor.trail.shift()
          return
        }

        if (!cursor.lastPoint) {
          const start = task.paths[0]?.[0] ?? { x: cursor.x, y: cursor.y }
          cursor.x = start.x
          cursor.y = start.y
          cursor.lastPoint = start
          cursor.lastPath = 0
          cursor.trail.push(start)
        }

        const progress = Math.min(1, (now - task.startAt) / Math.max(1, task.duration))
        const eased = easeInOut(progress)
        const tip = tipAt(task, task.total * eased)

        if (tip.pathIndex === cursor.lastPath && cursor.lastPoint) {
          const distance = Math.hypot(tip.point.x - cursor.lastPoint.x, tip.point.y - cursor.lastPoint.y)
          if (distance > 0.6) {
            if (segments.length > 950) segments.shift()
            segments.push({
              x1: cursor.lastPoint.x,
              y1: cursor.lastPoint.y,
              x2: tip.point.x,
              y2: tip.point.y,
              color: task.color,
              born: now,
            })
          }
        }

        cursor.x = tip.point.x
        cursor.y = tip.point.y
        cursor.lastPoint = tip.point
        cursor.lastPath = tip.pathIndex
        cursor.trail.push({ x: cursor.x, y: cursor.y })
        if (cursor.trail.length > 24) cursor.trail.shift()

        if (progress >= 1) {
          task.completed = true
          task.claimed = true
          cursor.lastPoint = null
          cursor.lastPath = -1
          cursor.task = null

          task.paths.forEach((path) => {
            const samples = path.length > 4 ? [0, Math.floor(path.length / 3), Math.floor((path.length * 2) / 3), path.length - 1] : path.map((_, i) => i)
            samples.forEach((sampleIndex) => {
              const point = path[sampleIndex]
              if (!point) return
              if (nodes.length > 120) nodes.shift()
              nodes.push({ x: point.x, y: point.y, radius: 0, alpha: 0.9, color: task.color })
            })
          })

          // Reveal the real element only when the last piece of its outline is
          // done, so it appears once the whole shape has been drawn.
          const group = task.group
          const reveal = group ? group.reveal : task.reveal
          if (group) group.remaining -= 1
          if (reveal && (!group || group.remaining <= 0)) {
            document.querySelectorAll<HTMLElement>(reveal).forEach((element) => {
              element.classList.add('is-built')
            })
          }
        }
      })

      for (let index = nodes.length - 1; index >= 0; index -= 1) {
        const node = nodes[index]
        node.radius += dt * 0.024
        node.alpha -= dt * 0.00062
        if (node.alpha <= 0) nodes.splice(index, 1)
      }
    }

    const drawGrid = () => {
      const step = 64
      ctx.strokeStyle = 'rgba(26, 20, 15, 0.026)'
      ctx.lineWidth = 1
      for (let x = 0; x <= width; x += step) {
        ctx.beginPath()
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, height)
        ctx.stroke()
      }
      for (let y = 0; y <= height; y += step) {
        ctx.beginPath()
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(width, y + 0.5)
        ctx.stroke()
      }

      // Major ticks every fourth line.
      ctx.strokeStyle = 'rgba(26, 20, 15, 0.045)'
      for (let x = 0; x <= width; x += step * 4) {
        ctx.beginPath()
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, height)
        ctx.stroke()
      }
      for (let y = 0; y <= height; y += step * 4) {
        ctx.beginPath()
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(width, y + 0.5)
        ctx.stroke()
      }
    }

    const drawFrameChrome = (now: number, isComplete: boolean) => {
      ctx.save()
      ctx.strokeStyle = 'rgba(255, 77, 46, 0.28)'
      ctx.lineWidth = 1
      const corner = 20
      const pad = 14
      ctx.beginPath()
      ctx.moveTo(pad, pad + corner)
      ctx.lineTo(pad, pad)
      ctx.lineTo(pad + corner, pad)
      ctx.moveTo(width - pad - corner, pad)
      ctx.lineTo(width - pad, pad)
      ctx.lineTo(width - pad, pad + corner)
      ctx.moveTo(pad, height - pad - corner)
      ctx.lineTo(pad, height - pad)
      ctx.lineTo(pad + corner, height - pad)
      ctx.moveTo(width - pad - corner, height - pad)
      ctx.lineTo(width - pad, height - pad)
      ctx.lineTo(width - pad, height - pad - corner)
      ctx.stroke()

      ctx.font = '500 7px "Manrope", system-ui, sans-serif'
      ctx.fillStyle = 'rgba(26, 20, 15, 0.3)'
      ctx.fillText(`0,0 / ${Math.round(width)}×${Math.round(height)}`, pad + 4, pad + 16)

      if (isComplete) {
        const pulse = (Math.sin(now * 0.005) + 1) / 2
        ctx.strokeStyle = `rgba(255, 77, 46, ${0.14 + pulse * 0.28})`
        ctx.lineWidth = 1
        ctx.strokeRect(8, 8, width - 16, height - 16)

        const scanY = ((now * 0.18) % (height + 240)) - 120
        const gradient = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60)
        gradient.addColorStop(0, 'rgba(255, 77, 46, 0)')
        gradient.addColorStop(0.5, 'rgba(255, 77, 46, 0.12)')
        gradient.addColorStop(1, 'rgba(255, 77, 46, 0)')
        ctx.fillStyle = gradient
        ctx.fillRect(8, scanY - 60, width - 16, 120)

        ctx.font = '600 9px "Manrope", system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillStyle = `rgba(255, 77, 46, ${0.45 + pulse * 0.4})`
        ctx.fillText('BUILD COMPLETE', width / 2, 38)
        ctx.textAlign = 'left'
      }
      ctx.restore()
    }

    const drawCursor = (cursor: Cursor, now: number) => {
      const rgb = RGB[cursor.color]
      const task = cursor.task
      const drawing = Boolean(task && now >= task.startAt)
      const pulse = 1 + Math.sin(now * 0.006 + cursor.phase) * 0.12
      const radius = (drawing ? 9.5 : 8) * pulse

      if (cursor.trail.length > 1) {
        for (let index = 1; index < cursor.trail.length; index += 1) {
          const alpha = (index / cursor.trail.length) * 0.28
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(cursor.trail[index - 1].x, cursor.trail[index - 1].y)
          ctx.lineTo(cursor.trail[index].x, cursor.trail[index].y)
          ctx.stroke()
        }
      }

      if (task) {
        const goal = task.paths[0]?.[0]
        if (goal && now < task.startAt) {
          ctx.save()
          ctx.strokeStyle = `rgba(${rgb}, 0.24)`
          ctx.lineWidth = 1
          ctx.setLineDash([3, 6])
          ctx.lineDashOffset = -now * 0.02
          ctx.beginPath()
          ctx.moveTo(cursor.x, cursor.y)
          ctx.lineTo(goal.x, goal.y)
          ctx.stroke()
          ctx.restore()
        }

        if (goal) {
          ctx.save()
          ctx.strokeStyle = `rgba(${rgb}, ${drawing ? 0.5 : 0.34})`
          ctx.lineWidth = 1
          const bracket = drawing ? 8 : 6
          ctx.beginPath()
          ctx.moveTo(goal.x - bracket, goal.y - bracket + 4)
          ctx.lineTo(goal.x - bracket, goal.y - bracket)
          ctx.lineTo(goal.x - bracket + 4, goal.y - bracket)
          ctx.moveTo(goal.x + bracket - 4, goal.y - bracket)
          ctx.lineTo(goal.x + bracket, goal.y - bracket)
          ctx.lineTo(goal.x + bracket, goal.y - bracket + 4)
          ctx.moveTo(goal.x - bracket, goal.y + bracket - 4)
          ctx.lineTo(goal.x - bracket, goal.y + bracket)
          ctx.lineTo(goal.x - bracket + 4, goal.y + bracket)
          ctx.moveTo(goal.x + bracket - 4, goal.y + bracket)
          ctx.lineTo(goal.x + bracket, goal.y + bracket)
          ctx.lineTo(goal.x + bracket, goal.y + bracket - 4)
          ctx.stroke()
          ctx.restore()
        }
      }

      ctx.fillStyle = `rgba(${rgb}, 0.12)`
      ctx.beginPath()
      ctx.arc(cursor.x, cursor.y, radius * 2.2, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = `rgba(${rgb}, 0.72)`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cursor.x, cursor.y, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.fillStyle = `rgba(${rgb}, 0.98)`
      ctx.beginPath()
      ctx.arc(cursor.x, cursor.y, 2.4, 0, Math.PI * 2)
      ctx.fill()

      // Crosshair ticks
      ctx.strokeStyle = `rgba(${rgb}, 0.45)`
      ctx.beginPath()
      ctx.moveTo(cursor.x - radius - 5, cursor.y)
      ctx.lineTo(cursor.x - radius - 1, cursor.y)
      ctx.moveTo(cursor.x + radius + 1, cursor.y)
      ctx.lineTo(cursor.x + radius + 5, cursor.y)
      ctx.moveTo(cursor.x, cursor.y - radius - 5)
      ctx.lineTo(cursor.x, cursor.y - radius - 1)
      ctx.moveTo(cursor.x, cursor.y + radius + 1)
      ctx.lineTo(cursor.x, cursor.y + radius + 5)
      ctx.stroke()

      ctx.font = '600 8px "Manrope", system-ui, sans-serif'
      ctx.fillStyle = `rgba(${rgb}, 0.85)`
      ctx.fillText(cursor.label, cursor.x + radius + 7, cursor.y - 4)
      if (task) {
        ctx.font = '500 6.5px "Manrope", system-ui, sans-serif'
        ctx.fillStyle = `rgba(${rgb}, 0.5)`
        ctx.fillText(drawing ? task.label : 'MOVING', cursor.x + radius + 7, cursor.y + 6)
      }
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      drawGrid()

      // Completed strokes fade slowly so construction reads as a trail.
      for (let index = segments.length - 1; index >= 0; index -= 1) {
        const segment = segments[index]
        const age = now - segment.born
        if (age > 3200) {
          segments.splice(index, 1)
          continue
        }
        const alpha = 0.62 * (1 - age / 3200)
        ctx.strokeStyle = `rgba(${RGB[segment.color]}, ${alpha})`
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.moveTo(segment.x1, segment.y1)
        ctx.lineTo(segment.x2, segment.y2)
        ctx.stroke()
      }

      nodes.forEach((node) => {
        const rgb = RGB[node.color]
        ctx.strokeStyle = `rgba(${rgb}, ${node.alpha * 0.7})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = `rgba(${rgb}, ${node.alpha})`
        ctx.beginPath()
        ctx.arc(node.x, node.y, Math.max(0.8, node.radius * 0.2), 0, Math.PI * 2)
        ctx.fill()
      })

      cursors.forEach((cursor) => drawCursor(cursor, now))
      drawFrameChrome(now, completeRef.current)
    }

    const loop = (now: number) => {
      if (cancelled) return
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 30) return
      const dt = lastFrame ? Math.min(50, now - lastFrame) : 16
      lastFrame = now
      lastDraw = now
      update(now, dt)
      draw(now)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()
    raf = requestAnimationFrame(loop)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="construction-canvas" aria-hidden="true" />
}

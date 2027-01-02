'use client'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

type SparklesProps = {
	className?: string
	/** Rayon des points, en pixels CSS. */
	minSize: number
	maxSize: number
	particleColor: string
	/** Nombre de points pour 400 × 400 pixels CSS. */
	particleDensity: number
}

type Point = {
	x: number
	y: number
	radius: number
	/** Pixels CSS par seconde. */
	vx: number
	vy: number
	opacity: number
	/** Variation d'opacité par seconde : le signe s'inverse à chaque extrême. */
	twinkle: number
}

const MIN_OPACITY = 0.1
const MAX_OPACITY = 1
const MIN_SPEED = 3
const MAX_SPEED = 30
const MAX_TWINKLE = 2.4

const between = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Points scintillants qui dérivent lentement, en canvas 2D. Remplit son parent, qui doit avoir une taille.
 * Immobile si le visiteur demande moins d'animations ; à l'arrêt hors de l'écran (et onglet caché : le navigateur
 * n'appelle plus requestAnimationFrame).
 */
export function SparklesCore({ className, minSize, maxSize, particleColor, particleDensity }: SparklesProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		const context = canvas?.getContext('2d')
		if (!canvas || !context) return

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
		const points: Point[] = []
		let width = 0
		let height = 0
		let ratio = 0
		let visible = false
		let frame = 0
		let lastTime: number | undefined

		const createPoint = (): Point => {
			const angle = Math.random() * 2 * Math.PI
			const speed = between(MIN_SPEED, MAX_SPEED)
			return {
				x: Math.random() * width,
				y: Math.random() * height,
				radius: between(minSize, maxSize),
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed,
				opacity: between(MIN_OPACITY, MAX_OPACITY),
				twinkle: between(-MAX_TWINKLE, MAX_TWINKLE),
			}
		}

		const draw = () => {
			context.clearRect(0, 0, width, height)
			for (const { x, y, radius, opacity } of points) {
				context.globalAlpha = opacity
				context.beginPath()
				context.arc(x, y, radius, 0, 2 * Math.PI)
				context.fill()
			}
		}

		const move = (seconds: number) => {
			for (const point of points) {
				point.opacity += point.twinkle * seconds
				if (point.opacity <= MIN_OPACITY || point.opacity >= MAX_OPACITY) {
					point.opacity = Math.min(MAX_OPACITY, Math.max(MIN_OPACITY, point.opacity))
					point.twinkle = -point.twinkle
				}

				point.x += point.vx * seconds
				point.y += point.vy * seconds
				// Sorti d'un côté, le point rentre par le côté opposé, à une hauteur (ou une largeur) tirée au hasard.
				const { radius } = point
				if (point.x < -radius || point.x > width + radius) {
					point.x = point.x < 0 ? width + radius : -radius
					point.y = Math.random() * height
				} else if (point.y < -radius || point.y > height + radius) {
					point.y = point.y < 0 ? height + radius : -radius
					point.x = Math.random() * width
				}
			}
		}

		const resize = () => {
			const previousWidth = width
			const previousHeight = height
			width = canvas.offsetWidth
			height = canvas.offsetHeight
			ratio = window.devicePixelRatio
			// Pixels entiers, comme l'attribut du canvas. Changer la taille vide le canvas et remet ses réglages à zéro.
			canvas.width = Math.floor(width * ratio)
			canvas.height = Math.floor(height * ratio)
			context.setTransform(ratio, 0, 0, ratio, 0, 0)
			context.fillStyle = particleColor

			for (const point of points) {
				point.x *= width / previousWidth
				point.y *= height / previousHeight
			}
			const count = Math.floor((particleDensity * width * height) / 400 ** 2)
			points.length = Math.min(points.length, count)
			while (points.length < count) points.push(createPoint())
			draw()
		}

		const animate = (time: number) => {
			frame = requestAnimationFrame(animate)
			// Fenêtre passée sur un écran d'une autre densité.
			if (window.devicePixelRatio !== ratio) resize()
			const elapsed = time - (lastTime ?? time)
			lastTime = time
			// Plus d'une seconde sans image (onglet revenu au premier plan) : on reprend là où on en était.
			if (elapsed > 1000) return
			move(elapsed / 1000)
			draw()
		}

		const update = () => {
			cancelAnimationFrame(frame)
			lastTime = undefined
			if (visible && !reducedMotion.matches) frame = requestAnimationFrame(animate)
		}

		// Prévenu une première fois dès l'observation : c'est lui qui crée et dessine les points.
		const resizeObserver = new ResizeObserver(resize)
		resizeObserver.observe(canvas)
		const intersectionObserver = new IntersectionObserver(entries => {
			visible = entries.at(-1)?.isIntersecting ?? false
			update()
		})
		intersectionObserver.observe(canvas)
		reducedMotion.addEventListener('change', update)
		// « ?. » : sans Element.animate (navigateur ancien), pas de fondu, mais la page ne doit pas tomber pour un décor.
		if (!reducedMotion.matches) canvas.animate?.({ opacity: [0, 1] }, { duration: 1000, easing: 'ease-out' })

		return () => {
			cancelAnimationFrame(frame)
			resizeObserver.disconnect()
			intersectionObserver.disconnect()
			reducedMotion.removeEventListener('change', update)
		}
	}, [minSize, maxSize, particleColor, particleDensity])

	return (
		<div aria-hidden="true" className={cn('pointer-events-none', className)}>
			<canvas ref={canvasRef} className="h-full w-full" />
		</div>
	)
}

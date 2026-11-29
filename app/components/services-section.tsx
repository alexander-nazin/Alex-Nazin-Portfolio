'use client'
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
  useAnimationControls,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion'
import { useRef, useState, useEffect, useCallback } from 'react'
import { isLenisSyncEvent } from './scroll-sync'
import {
  Search,
  Target,
  LayoutGrid,
  Network,
  FileCheck,
  TrendingUp,
  FileText,
  PanelsTopLeft,
  MousePointerClick,
  ListChecks,
  ClipboardList,
  Users,
  MonitorPlay,
  Blocks,
  Video,
  Film,
  Presentation,
  Palette,
  type LucideIcon,
} from 'lucide-react'

const EASE = [0.16, 1, 0.3, 1] as const
const WIPE_DURATION = 0.5
// Sticky offset of the stacked cards on desktop
const DESKTOP_STICKY_TOP = 60

interface IncludedItem {
  icon: LucideIcon
  title: string
  description: string
}

interface Service {
  num: string
  title: string
  description: string
  included: IncludedItem[]
  bg: string
  textColor: string
  descColor: string
  itemTitleColor: string
  itemDescColor: string
  numColor: string
  iconBg: string
  iconColor: string
  gridColor: string
}

const SERVICES: Service[] = [
  {
    num: '01',
    title: 'Learning Strategy & Methodology',
    description:
      'Every project starts with understanding the people and the problem. I run a needs analysis, define what learners should actually do differently, and choose the right approach and format. Then I map out the full course architecture and learning flow, so every piece has a clear purpose.',
    included: [
      { icon: Search, title: 'Needs & audience analysis', description: 'Stakeholder and SME interviews, learner profiles' },
      { icon: Target, title: 'Performance goals', description: 'What learners should actually do differently' },
      { icon: LayoutGrid, title: 'Approach & format', description: 'eLearning, video, blended, microlearning or games' },
      { icon: Network, title: 'Course architecture', description: 'Modules, learning flow and assessment strategy' },
      { icon: FileCheck, title: 'Design document', description: 'A clear blueprint signed off before production starts' },
      { icon: TrendingUp, title: 'Evaluation strategy', description: "How we'll measure real change after launch" },
    ],
    bg: '#f2f2f0',
    textColor: '#212121',
    descColor: 'rgba(33,33,33,0.6)',
    itemTitleColor: 'rgba(33,33,33,0.8)',
    itemDescColor: 'rgba(33,33,33,0.5)',
    numColor: 'rgba(33,33,33,0.06)',
    iconBg: 'rgba(33,33,33,0.06)',
    iconColor: '#517360',
    gridColor: 'rgba(33,33,33,0.04)',
  },
  {
    num: '02',
    title: 'Content Development',
    description:
      'This is where complex knowledge turns into clear, engaging learning. I write scripts, storyboards and interaction designs for videos, eLearning modules, simulations and other training products. I work closely with your subject matter experts to make sure every detail is accurate – and easy to follow.',
    included: [
      { icon: FileText, title: 'Video scripts', description: 'Narration, on-screen text, presenter-led or animated' },
      { icon: PanelsTopLeft, title: 'Storyboards', description: 'Every screen, visual and interaction mapped out' },
      { icon: MousePointerClick, title: 'Interaction design', description: 'Branching scenarios, simulations, gamified modules' },
      { icon: ListChecks, title: 'Assessments', description: 'Knowledge checks and scenario-based questions' },
      { icon: ClipboardList, title: 'Job aids & microlearning', description: 'Quick-reference guides, checklists, short refreshers' },
      { icon: Users, title: 'Live session content', description: 'Workshop plans, activities and facilitator guides' },
    ],
    bg: '#729E84',
    textColor: '#212121',
    descColor: 'rgba(33,33,33,0.72)',
    itemTitleColor: 'rgba(33,33,33,0.82)',
    itemDescColor: 'rgba(33,33,33,0.6)',
    numColor: 'rgba(255,255,255,0.12)',
    iconBg: 'rgba(255,255,255,0.14)',
    iconColor: '#212121',
    gridColor: 'rgba(255,255,255,0.06)',
  },
  {
    num: '03',
    title: 'Production',
    description:
      'I bring it all to life – interactive eLearning, games and simulations, training videos, animations and presentations. I combine leading production tools like Articulate 360, Adobe Creative Cloud and Vyond with the latest AI tools for video, images and interactive content, to deliver high production value on tight timelines. Everything stays consistent with your brand and polished down to the last detail.',
    included: [
      { icon: MonitorPlay, title: 'Interactive eLearning', description: 'Storyline and Rise modules, games, simulations' },
      { icon: Blocks, title: 'Custom learning tools', description: 'Web-based games and tools with an editor, so your team can update content' },
      { icon: Video, title: 'Training video', description: 'Presenter-led, how-to and footage-based' },
      { icon: Film, title: 'Animation', description: 'Vyond, motion graphics and AI video in a range of visual styles' },
      { icon: Presentation, title: 'Presentations', description: 'From design refreshes to full, well-structured decks' },
      { icon: Palette, title: 'Visual design', description: 'Templates, infographics, mailers and learning UI' },
    ],
    bg: '#f7f5f2',
    textColor: '#212121',
    descColor: 'rgba(33,33,33,0.62)',
    itemTitleColor: 'rgba(33,33,33,0.82)',
    itemDescColor: 'rgba(33,33,33,0.55)',
    numColor: 'rgba(33,33,33,0.06)',
    iconBg: 'rgba(114,158,132,0.1)',
    iconColor: '#517360',
    gridColor: 'rgba(33,33,33,0.04)',
  },
]

// Clip-path states for the wipe. inset(top right bottom left)
const CLIP_FULL = 'inset(0% 0% 0% 0%)'
const CLIP_HIDDEN_RIGHT = 'inset(0% 100% 0% 0%)' // revealed from the left edge
const CLIP_HIDDEN_LEFT = 'inset(0% 0% 0% 100%)' // revealed from the right edge

const PANEL_PADDING_DESKTOP =
  'pt-8 pb-8 pl-8 pr-8 md:pt-10 md:pb-10 md:pl-12 md:pr-12 lg:pt-12 lg:pb-12 lg:pl-16 lg:pr-16 xl:pt-14 xl:pb-14 xl:pl-20 xl:pr-20 2xl:pl-24 2xl:pr-24'
const PANEL_PADDING_MOBILE = 'pt-6 pb-6 px-6'

const TEXT_BUTTON_CLASS =
  'group inline-flex items-center gap-2 font-mono text-[11px] md:text-[12px] uppercase tracking-[0.2em] font-bold rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-current'

function CardGrid({ color }: { color: string }) {
  const id = `grid-${color.replace(/[^a-z0-9]/gi, '')}`
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden
    >
      <defs>
        <pattern id={id} width={48} height={48} patternUnits="userSpaceOnUse">
          <path
            d="M 48 0 L 0 0 0 48"
            fill="none"
            stroke={color}
            strokeWidth="0.8"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/** Sets the `inert` property (not yet typed in React 18) so hidden panels can't take focus. */
function useInert(ref: React.RefObject<HTMLElement>, inert: boolean) {
  useEffect(() => {
    if (ref.current) ref.current.inert = inert
  }, [ref, inert])
}

function ServiceCard({
  service,
  index,
  total,
  progress,
  isMobile,
  cardHeight,
  isOpen,
  onToggle,
  onHeightMeasured,
  registerCard,
}: {
  service: Service
  index: number
  total: number
  progress: MotionValue<number>
  isMobile: boolean
  cardHeight: number | null
  isOpen: boolean
  onToggle: (index: number, open: boolean, viaUser: boolean) => void
  onHeightMeasured: (key: string, height: number) => void
  registerCard: (index: number, el: HTMLDivElement | null) => void
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const frontMeasureRef = useRef<HTMLDivElement>(null)
  const backMeasureRef = useRef<HTMLDivElement>(null)
  const frontPanelRef = useRef<HTMLDivElement>(null)
  const backPanelRef = useRef<HTMLDivElement>(null)
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const backButtonRef = useRef<HTMLButtonElement>(null)
  const frontControls = useAnimationControls()
  const backControls = useAnimationControls()
  const reduceMotion = useReducedMotion()
  const isFirstRender = useRef(true)

  const setCardRef = useCallback(
    (node: HTMLDivElement | null) => {
      // @ts-ignore - assigning to a ref object
      cardRef.current = node
      registerCard(index, node)
    },
    [index, registerCard]
  )

  // Report the natural height of both faces; the parent sizes every card to the tallest face
  useEffect(() => {
    const els: [string, HTMLDivElement | null][] = [
      [`${index}-front`, frontMeasureRef.current],
      [`${index}-back`, backMeasureRef.current],
    ]
    const observer = new ResizeObserver(() => {
      els.forEach(([key, el]) => {
        if (el) onHeightMeasured(key, el.offsetHeight)
      })
    })
    els.forEach(([, el]) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [index, onHeightMeasured])

  // Wipe animation. Opening: back wipes in from the left over the front.
  // Closing: front wipes back in from the right over the back.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const transition = { duration: reduceMotion ? 0.25 : WIPE_DURATION, ease: EASE }
    if (isOpen) {
      if (reduceMotion) {
        backControls.set({ clipPath: CLIP_FULL, opacity: 0 })
        backControls.start({ opacity: 1, transition })
      } else {
        backControls.set({ clipPath: CLIP_HIDDEN_RIGHT, opacity: 1 })
        backControls.start({ clipPath: CLIP_FULL, transition })
      }
    } else {
      if (reduceMotion) {
        frontControls.set({ clipPath: CLIP_FULL, opacity: 0 })
        frontControls.start({ opacity: 1, transition })
      } else {
        frontControls.set({ clipPath: CLIP_HIDDEN_LEFT, opacity: 1 })
        frontControls.start({ clipPath: CLIP_FULL, transition })
      }
    }
  }, [isOpen, reduceMotion, frontControls, backControls])

  useInert(frontPanelRef, isOpen)
  useInert(backPanelRef, !isOpen)

  const totalSteps = total
  const step = 1 / totalSteps

  // Mobile: local scroll progress for this card (bottom edge from 35% of the viewport to the top)
  const localScroll = useScroll({
    target: cardRef,
    offset: ['end 0.35', 'end 0.0'],
  })
  const activeProgress = isMobile ? localScroll.scrollYProgress : progress

  const inputRange = Array.from({ length: totalSteps + 1 }, (_, i) => i * step)
  const depthAt = (idx: number) => {
    if (idx <= index) return 0
    const activeIndex = Math.min(idx, totalSteps - 1)
    return Math.max(0, activeIndex - index)
  }
  const scaleOutput = inputRange.map((_, idx) => Math.max(0.7, 1 - depthAt(idx) * 0.065))
  const blurOutput = inputRange.map((_, idx) => depthAt(idx) * 4)
  const brightnessOutput = inputRange.map((_, idx) => Math.max(0.65, 1 - depthAt(idx) * 0.08))
  const yOutput = inputRange.map((_, idx) => `${depthAt(idx) * -72}%`)
  const zOutput = inputRange.map((_, idx) => depthAt(idx) * -40)

  const isLastCard = index === total - 1

  const scale = useTransform(
    activeProgress,
    isMobile ? [0, 1] : inputRange,
    isMobile ? [1, isLastCard ? 1 : 0.94] : scaleOutput,
    { clamp: true }
  )
  const blurVal = useTransform(
    activeProgress,
    isMobile ? [0, 1] : inputRange,
    isMobile ? [0, isLastCard ? 0 : 2] : blurOutput,
    { clamp: true }
  )
  const brightnessVal = useTransform(
    activeProgress,
    isMobile ? [0, 1] : inputRange,
    isMobile ? [1, isLastCard ? 1 : 0.92] : brightnessOutput,
    { clamp: true }
  )
  // On mobile a fixed downward translation slows the card relative to the viewport,
  // so the next card overlaps it. The final card has no exit animation.
  const yTranslate = useTransform(
    activeProgress,
    isMobile ? [0, 1] : inputRange,
    isMobile ? ['0px', isLastCard ? '0px' : '100px'] : yOutput,
    { clamp: true }
  )
  const z = useTransform(
    activeProgress,
    isMobile ? [0, 1] : inputRange,
    isMobile ? [0, isLastCard ? 0 : -40] : zOutput,
    { clamp: true }
  )
  const filterStr = useMotionTemplate`blur(${blurVal}px) brightness(${brightnessVal})`

  const panelId = `service-${service.num}-included`
  const padding = isMobile ? PANEL_PADDING_MOBILE : PANEL_PADDING_DESKTOP

  return (
    <div
      style={{
        position: isMobile ? 'relative' : 'sticky',
        top: isMobile ? 'auto' : `${DESKTOP_STICKY_TOP}px`,
        zIndex: index + 1,
        marginTop: index > 0 ? (isMobile ? '40px' : '80px') : '0px',
      }}
      className="w-full"
    >
      <motion.div
        ref={setCardRef}
        style={{
          scale,
          filter: filterStr,
          z,
          y: yTranslate,
          transformPerspective: '1200px',
          transformStyle: 'preserve-3d',
          transformOrigin: 'center center',
          // Composite transform + blur/brightness on the GPU instead of repainting each frame
          willChange: 'transform, filter',
        }}
        className="relative overflow-visible rounded-2xl shadow-[0_12px_40px_-12px_rgba(0,0,0,0.2)]"
      >
        {/* Fixed box shared by front and back: its height never changes when the card is opened */}
        <div
          className="w-full relative overflow-hidden rounded-2xl"
          style={{
            backgroundColor: service.bg,
            height: cardHeight ? `${cardHeight}px` : undefined,
            minHeight: cardHeight ? undefined : '420px',
          }}
        >
          {/* ---------------- FRONT ---------------- */}
          <motion.div
            ref={frontPanelRef}
            animate={frontControls}
            initial={false}
            aria-hidden={isOpen}
            className="absolute inset-0"
            style={{ backgroundColor: service.bg, zIndex: isOpen ? 1 : 2 }}
          >
            <CardGrid color={service.gridColor} />

            {/* Desktop watermark number */}
            <div className="hidden md:flex absolute right-8 md:right-12 lg:right-16 xl:right-20 2xl:right-24 top-1/2 -translate-y-1/2 select-none pointer-events-none">
              <span
                className="font-heading font-bold leading-none block"
                style={{ color: service.numColor, fontSize: 'clamp(180px, 26vw, 360px)' }}
              >
                {service.num}
              </span>
            </div>

            {/* Natural-height content (measured). Bottom padding reserves room for the button row. */}
            <div ref={frontMeasureRef} className={`relative w-full ${padding} !pb-24 md:!pb-28`}>
              {isMobile && (
                <div className="select-none pointer-events-none mb-4 w-full text-right" aria-hidden>
                  <span
                    className="font-heading font-bold leading-none block text-right text-[16vw]"
                    style={{ color: service.numColor }}
                  >
                    {service.num}
                  </span>
                </div>
              )}

              <h3
                className="font-heading text-[clamp(1.8rem,4vw,3.5rem)] font-bold tracking-tight leading-[0.95] uppercase mb-6 md:mb-8 max-w-[12ch] sm:max-w-[15ch] lg:max-w-[18ch] xl:max-w-[22ch]"
                style={{ color: service.textColor }}
              >
                {service.title}
              </h3>

              <p
                className="text-[14px] md:text-[16px] leading-[1.7] max-w-xl"
                style={{ color: service.descColor }}
              >
                {service.description}
              </p>
            </div>

            {/* Button row pinned to the bottom of the box */}
            <div
              className={`absolute left-0 bottom-0 ${
                isMobile ? 'px-6 pb-6' : 'px-8 pb-8 md:px-12 md:pb-10 lg:px-16 lg:pb-12 xl:px-20 xl:pb-14 2xl:px-24'
              }`}
            >
              <button
                ref={openButtonRef}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => onToggle(index, true, true)}
                className={TEXT_BUTTON_CLASS}
                style={{ color: service.textColor }}
              >
                <span>What&apos;s included</span>
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </button>
            </div>
          </motion.div>

          {/* ---------------- BACK ---------------- */}
          <motion.div
            ref={backPanelRef}
            id={panelId}
            role="region"
            aria-label={`${service.title}: what's included`}
            aria-hidden={!isOpen}
            animate={backControls}
            initial={false}
            className="absolute inset-0"
            style={{ backgroundColor: service.bg, zIndex: isOpen ? 2 : 1 }}
          >
            <CardGrid color={service.gridColor} />

            <div ref={backMeasureRef} className={`relative w-full ${padding}`}>
              {/* Top row: label left, Back button right (where the number sits on the front) */}
              <div className="flex items-center justify-between gap-4 mb-8 md:mb-10">
                <span
                  className="font-mono text-[11px] md:text-[12px] uppercase tracking-[0.2em] font-bold"
                  style={{ color: service.descColor }}
                >
                  What&apos;s included
                </span>
                <button
                  ref={backButtonRef}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => onToggle(index, false, true)}
                  className={TEXT_BUTTON_CLASS}
                  style={{ color: service.textColor }}
                >
                  <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
                  <span>Back</span>
                </button>
              </div>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-6 md:gap-y-8">
                {service.included.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.title} className="flex gap-4 items-start">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: service.iconBg }}
                        aria-hidden
                      >
                        <Icon size={16} strokeWidth={1.6} style={{ color: service.iconColor }} />
                      </div>
                      <div>
                        <span
                          className="font-heading text-[15px] md:text-[17px] font-semibold block mb-1"
                          style={{ color: service.itemTitleColor }}
                        >
                          {item.title}
                        </span>
                        <span
                          className="text-[13px] md:text-[14px] leading-[1.6] block max-w-[44ch]"
                          style={{ color: service.itemDescColor }}
                        >
                          {item.description}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

export default function ServicesSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardEls = useRef<(HTMLDivElement | null)[]>([])
  const [faceHeights, setFaceHeights] = useState<Record<string, number>>({})
  const [isMobile, setIsMobile] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const openIndexRef = useRef<number | null>(null)
  openIndexRef.current = openIndex

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleHeightMeasured = useCallback((key: string, height: number) => {
    setFaceHeights((prev) => (prev[key] === height ? prev : { ...prev, [key]: height }))
  }, [])

  const registerCard = useCallback((index: number, el: HTMLDivElement | null) => {
    cardEls.current[index] = el
  }, [])

  // Every card, front and back, uses the height of the tallest face
  const heights = Object.values(faceHeights)
  const cardHeight = heights.length > 0 ? Math.ceil(Math.max(...heights)) : null

  // Focus moves into the opened panel, and back to the trigger when closed by the user
  const handleToggle = useCallback((index: number, open: boolean, viaUser: boolean) => {
    setOpenIndex(open ? index : null)
    if (!viaUser) return
    requestAnimationFrame(() => {
      const card = cardEls.current[index]
      const target = open
        ? card?.querySelector<HTMLButtonElement>(`#service-${SERVICES[index].num}-included button`)
        : card?.querySelector<HTMLButtonElement>('button[aria-controls]')
      target?.focus({ preventScroll: true })
    })
  }, [])

  // Esc closes the open panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openIndexRef.current !== null) {
        handleToggle(openIndexRef.current, false, true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleToggle])

  // Auto-reset: an open card flips back once the next card starts sliding over it.
  // The last card flips back once it starts leaving (the section starts exiting).
  useEffect(() => {
    const check = (e?: Event) => {
      if (isLenisSyncEvent(e)) return
      const i = openIndexRef.current
      if (i === null) return
      const card = cardEls.current[i]
      if (!card) return
      const rect = card.getBoundingClientRect()
      let shouldClose = false
      if (i < SERVICES.length - 1) {
        const next = cardEls.current[i + 1]
        if (next && next.getBoundingClientRect().top < rect.bottom - 1) shouldClose = true
      } else if (isMobile) {
        shouldClose = rect.bottom < window.innerHeight * 0.5
      } else {
        shouldClose = rect.top < DESKTOP_STICKY_TOP - 2
      }
      if (shouldClose) handleToggle(i, false, false)
    }
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check, { passive: true })
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [isMobile, handleToggle])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  return (
    <div id="services" className="relative bg-[#212121]">
      <div className="w-full px-8 md:px-12 lg:px-16 xl:px-20 pt-32 pb-16 md:pt-44 md:pb-20">
        {/* Static header */}
        <div className="pb-16 relative z-[0]">
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            From first idea to <span className="font-serif italic font-normal text-[#729E84]">final</span> delivery
          </h2>
          <p className="mt-6 max-w-2xl text-[15px] md:text-[17px] leading-[1.75] font-light text-white/60">
            I work across all three stages of a learning project – strategy, content and production – using AI tools smartly along the way, to move faster without losing the thinking, judgment and human touch behind good learning.
          </p>
        </div>

        {/* Stacked cards */}
        <div ref={containerRef} className="relative pb-4">
          {SERVICES.map((service, i) => (
            <ServiceCard
              key={service.num}
              service={service}
              index={i}
              total={SERVICES.length}
              progress={scrollYProgress}
              isMobile={isMobile}
              cardHeight={cardHeight}
              isOpen={openIndex === i}
              onToggle={handleToggle}
              onHeightMeasured={handleHeightMeasured}
              registerCard={registerCard}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

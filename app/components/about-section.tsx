'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import Image from 'next/image'

const TITLE_LINE_1 = "I create learning experiences"
const TITLE_LINE_2 = "that actually work"

// The first sentence is shown on its own on mobile; the rest opens in the Read more sheet
const INTRO_SENTENCE = "I'm Alex, an instructional designer with ten years of hands-on experience."
const PARAGRAPH_REST =
  "For me, \"works\" means one thing: people do something differently afterwards. Not completion rates, but real change in how they think and work. And people only change when they're genuinely engaged, so I build learning that feels worth their time, not something to click through. I love taking a messy, complex subject, figuring it out from the inside, and shaping it into an experience that's clear, memorable and useful."
const PARAGRAPH = `${INTRO_SENTENCE} ${PARAGRAPH_REST}`
const CLOSING_LINE = "Whether you need someone for one specific stage or the whole journey – I'm in."

export default function AboutSection() {
  const [isTitleRevealed, setIsTitleRevealed] = useState(false)
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false)

  // Trigger typewriter entry when the section is at least 10% visible in the viewport
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  })

  // Sequential Entrance: Wait for the typewriter animation to complete before revealing the text
  useEffect(() => {
    if (inView) {
      const timer = setTimeout(() => {
        setIsTitleRevealed(true)
      }, 1200)
      return () => clearTimeout(timer)
    } else {
      setIsTitleRevealed(false)
    }
  }, [inView])

  // Lock page scrolling (Lenis) while the mobile sheet is open; Esc closes it
  useEffect(() => {
    const globalLenis = (window as any).lenis
    if (isMobileDrawerOpen) globalLenis?.stop()
    else globalLenis?.start()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileDrawerOpen(false)
    }
    if (isMobileDrawerOpen) window.addEventListener('keydown', onKey)
    return () => {
      globalLenis?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [isMobileDrawerOpen])

  const words1 = TITLE_LINE_1.split(" ")
  const words2 = TITLE_LINE_2.split(" ")

  return (
    <div ref={inViewRef} id="about" className="relative bg-white text-[#212121] overflow-hidden min-h-[calc(100vh+8px)] flex flex-col justify-between">
      
      {/* Desktop absolute image wrapper */}
      <div
        className="hidden lg:block absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[1400px] xl:max-w-[1500px] 2xl:max-w-[1600px] h-full pointer-events-none z-[1]"
        style={{ height: '100vh' }}
      >
        <div className="absolute bottom-0 -right-8 lg:-right-16 xl:-right-20 flex items-end justify-end">
          <div className="relative w-[460px] xl:w-[700px] min-[1920px]:w-[820px] bg-white translate-y-[8px]">
            <Image
              src="/images/alex-portrait.webp"
              alt="Alex Nazin — Freelance Learning Designer"
              width={423}
              height={1194}
              className="object-contain object-bottom w-full h-auto"
              quality={90}
              priority
            />
          </div>
        </div>
      </div>
      
      {/* Centered container */}
      <div className="w-full px-8 md:px-12 lg:px-16 xl:px-20 relative pt-0 lg:pt-36 short:pt-24 pb-0 flex-1 flex flex-col justify-between">
        <div className="max-w-[1400px] xl:max-w-[1500px] 2xl:max-w-[1600px] mx-auto w-full relative flex-1 flex flex-col justify-start lg:justify-center">
          
          <div className="grid grid-cols-1 lg:grid-cols-[auto,1fr] gap-y-0 lg:gap-12 xl:gap-16 items-stretch relative lg:min-h-[650px] xl:min-h-[700px] w-full">
            
            {/* Left Column Container */}
            <div className="py-0 lg:py-12 max-w-2xl lg:max-w-[650px] xl:max-w-[750px] w-full flex flex-col justify-center relative z-[2]">
              
              {/* DESKTOP VIEWPORT LAYOUT */}
              <div className="hidden lg:block">
                {/* Headline — Static Position */}
                <div className="mb-4 lg:mb-14 short:mb-6">
                  <motion.h2
                    initial="hidden"
                    animate={inView ? "visible" : "hidden"}
                    variants={{
                      hidden: {},
                      visible: {
                        transition: { staggerChildren: 0.025 }
                      }
                    }}
                    className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-[64px] xl:text-[80px] short:text-[56px] font-bold tracking-tight leading-[1.05] text-[#212121]"
                  >
                    {words1.map((word, wordIdx) => (
                      <span key={`dw1-${wordIdx}`} className="inline-block whitespace-nowrap">
                        {word.split("").map((char, charIdx) => (
                          <motion.span
                            key={`dc1-${charIdx}`}
                            variants={{
                              hidden: { opacity: 0 },
                              visible: { opacity: 1 }
                            }}
                          >
                            {char}
                          </motion.span>
                        ))}
                        <span>&nbsp;</span>
                      </span>
                    ))}
                    <br />
                    {words2.map((word, wordIdx) => (
                      <span key={`dw2-${wordIdx}`} className="inline-block whitespace-nowrap font-serif italic font-normal text-[#729E84]">
                        {word.split("").map((char, charIdx) => (
                          <motion.span
                            key={`dc2-${charIdx}`}
                            variants={{
                              hidden: { opacity: 0 },
                              visible: { opacity: 1 }
                            }}
                          >
                            {char}
                          </motion.span>
                        ))}
                        <span>&nbsp;</span>
                      </span>
                    ))}
                  </motion.h2>
                </div>

                {/* Single text block: one font size for the paragraph and the closing line */}
                <motion.div
                  initial={{ y: 25, opacity: 0, filter: 'blur(8px)' }}
                  animate={
                    isTitleRevealed
                      ? { y: 0, opacity: 1, filter: 'blur(0px)' }
                      : { y: 25, opacity: 0, filter: 'blur(8px)' }
                  }
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full mt-4 lg:mt-8 short:mt-4 flex flex-col gap-5 xl:gap-6 short:gap-4"
                >
                  <p className="text-[17px] xl:text-[19px] 2xl:text-[20px] short:text-[17px] text-[#212121]/80 leading-[1.65] font-light">
                    {PARAGRAPH}
                  </p>
                  <p className="text-[17px] xl:text-[19px] 2xl:text-[20px] short:text-[17px] text-[#212121] leading-[1.65] font-semibold">
                    {CLOSING_LINE}
                  </p>
                </motion.div>
              </div>

              {/* MOBILE ONLY LAYOUT */}
              {/* Sized to the smallest viewport (address bar showing) so title, photo and text
                  are always visible at once; the portrait takes whatever height is left. */}
              <div className="lg:hidden flex flex-col items-start text-left w-full h-[100svh] pt-[84px] pb-6 gap-3">
                {/* Mobile Title (Typewriter, Left Aligned) */}
                <div className="w-full text-left shrink-0">
                  <motion.h2
                    initial="hidden"
                    animate={inView ? "visible" : "hidden"}
                    variants={{
                      hidden: {},
                      visible: {
                        transition: { staggerChildren: 0.025 }
                      }
                    }}
                    className="font-heading text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-[#212121] text-left"
                  >
                    {words1.map((word, wordIdx) => (
                      <span key={`mw1-${wordIdx}`} className="inline-block whitespace-nowrap">
                        {word.split("").map((char, charIdx) => (
                          <motion.span
                            key={`mc1-${charIdx}`}
                            variants={{
                              hidden: { opacity: 0 },
                              visible: { opacity: 1 }
                            }}
                          >
                            {char}
                          </motion.span>
                        ))}
                        <span>&nbsp;</span>
                      </span>
                    ))}
                    <br />
                    {words2.map((word, wordIdx) => (
                      <span key={`mw2-${wordIdx}`} className="inline-block whitespace-nowrap font-serif italic font-normal text-[#729E84]">
                        {word.split("").map((char, charIdx) => (
                          <motion.span
                            key={`mc2-${charIdx}`}
                            variants={{
                              hidden: { opacity: 0 },
                              visible: { opacity: 1 }
                            }}
                          >
                            {char}
                          </motion.span>
                        ))}
                        <span>&nbsp;</span>
                      </span>
                    ))}
                  </motion.h2>
                </div>

                {/* Mobile portrait: fills the remaining height, standing on a thin line */}
                <div className="relative w-full flex-1 min-h-[150px]">
                  <Image
                    src="/images/alex-portrait.webp"
                    alt="Alex Nazin — Freelance Learning Designer"
                    fill
                    sizes="(max-width: 1023px) 70vw, 1px"
                    className="object-contain object-bottom"
                    quality={90}
                    priority
                  />
                </div>
                <div className="w-full h-[1px] bg-[#729E84]/30 -mt-3 shrink-0" />

                {/* Mobile text: first sentence + Read more (the rest opens in a sheet) */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: isTitleRevealed ? 1 : 0, y: isTitleRevealed ? 0 : 10 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full text-left shrink-0 flex flex-col items-start gap-3"
                >
                  <p className="text-[15px] sm:text-[17px] leading-relaxed font-light text-[#212121]/70">
                    {INTRO_SENTENCE}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsMobileDrawerOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={isMobileDrawerOpen}
                    className="px-6 py-2.5 rounded-full border border-[#729E84]/30 bg-[#729E84]/5 text-[11px] uppercase tracking-[0.2em] text-[#729E84] font-mono font-bold hover:bg-[#729E84]/10 transition-all"
                  >
                    Read more +
                  </button>
                </motion.div>
              </div>

            </div>
            
            {/* Right Column / Desktop Portrait Spacer */}
            <div className="hidden lg:flex items-end justify-end relative h-full w-full min-w-[380px] xl:min-w-[500px] pointer-events-none" />
          </div>
        </div>
      </div>

      {/* MOBILE ONLY: Read more bottom sheet */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[100] lg:hidden"
              onClick={() => setIsMobileDrawerOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="About Alex"
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-[#212121] border-t border-white/[0.08] rounded-t-2xl max-h-[80vh] overflow-y-auto z-[101] p-6 pb-12 shadow-2xl text-left lg:hidden"
            >
              <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-6" />
              <div className="flex justify-end items-center mb-6">
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="flex flex-col gap-4 text-[15px] leading-relaxed">
                <p className="text-white/80 font-sans font-light">{PARAGRAPH_REST}</p>
                <p className="font-semibold text-[#729E84]">{CLOSING_LINE}</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
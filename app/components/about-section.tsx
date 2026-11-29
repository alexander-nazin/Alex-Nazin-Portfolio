'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import Image from 'next/image'

const TITLE_LINE_1 = "I create learning experiences"
const TITLE_LINE_2 = "that actually work"

const PARAGRAPH =
  "I'm Alex, an instructional designer with ten years of hands-on experience. For me, \"works\" means one thing: people do something differently afterwards. Not completion rates, but real change in how they think and work. And people only change when they're genuinely engaged, so I build learning that feels worth their time, not something to click through. I love taking a messy, complex subject, figuring it out from the inside, and shaping it into an experience that's clear, memorable and useful."
const CLOSING_LINE = "Whether you need someone for one specific stage or the whole journey – I'm in."

export default function AboutSection() {
  const [isTitleRevealed, setIsTitleRevealed] = useState(false)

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
      <div className="w-full px-8 md:px-12 lg:px-16 xl:px-20 relative pt-10 md:pt-24 lg:pt-36 short:pt-24 pb-12 lg:pb-0 flex-1 flex flex-col justify-between">
        <div className="max-w-[1400px] xl:max-w-[1500px] 2xl:max-w-[1600px] mx-auto w-full relative flex-1 flex flex-col justify-center">
          
          <div className="grid grid-cols-1 lg:grid-cols-[auto,1fr] gap-y-0 lg:gap-12 xl:gap-16 items-stretch relative lg:min-h-[650px] xl:min-h-[700px] w-full">
            
            {/* Left Column Container */}
            <div className="pt-4 pb-4 lg:py-12 max-w-2xl lg:max-w-[650px] xl:max-w-[750px] w-full flex flex-col justify-center relative z-[2]">
              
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
              <div className="lg:hidden flex flex-col items-start text-left w-full py-0 gap-2">
                {/* Mobile Title (Typewriter, Left Aligned) */}
                <div className="w-full text-left">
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

                {/* Mobile Portrait (Enlarged & Centered, Anchoring Line directly underneath with NO empty gap) */}
                <div className="w-full flex justify-center mt-1">
                  <div className="relative w-[280px] xs:w-[315px] sm:w-[340px]">
                    <div className="relative w-full">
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
                    {/* Architectural anchoring line keeping flush directly beneath base */}
                    <div className="w-full h-[1px] bg-[#729E84]/30 mt-[-1px] relative z-10" />
                  </div>
                </div>

                {/* Mobile text: full paragraph and closing line, shown from the start */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: isTitleRevealed ? 1 : 0, y: isTitleRevealed ? 0 : 10 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full text-left mt-1 flex flex-col gap-4"
                >
                  <p className="text-[15px] sm:text-[17px] leading-relaxed font-light text-[#212121]/70">
                    {PARAGRAPH}
                  </p>
                  <p className="text-[15px] sm:text-[17px] leading-relaxed font-semibold text-[#212121]">
                    {CLOSING_LINE}
                  </p>
                </motion.div>
              </div>

            </div>
            
            {/* Right Column / Desktop Portrait Spacer */}
            <div className="hidden lg:flex items-end justify-end relative h-full w-full min-w-[380px] xl:min-w-[500px] pointer-events-none" />
          </div>
        </div>
      </div>

    </div>
  )
}
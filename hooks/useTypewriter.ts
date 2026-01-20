'use client'

import { useEffect, useState } from 'react'

export default function useTypewriter(text: string, speed: number = 20) {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    let currentIndex = 0
    setDisplayed('')

    const intervalId = window.setInterval(() => {
      currentIndex += 1
      setDisplayed(text.slice(0, currentIndex))

      if (currentIndex >= text.length) {
        window.clearInterval(intervalId)
      }
    }, speed)

    return () => window.clearInterval(intervalId)
  }, [text, speed])

  return displayed
}

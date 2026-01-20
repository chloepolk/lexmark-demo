'use client'

import { useEffect, useState } from 'react'

export default function useTypewriter(text: string, speed: number) {
  const [output, setOutput] = useState('')

  useEffect(() => {
    let currentIndex = 0
    setOutput('')

    const intervalId = window.setInterval(() => {
      currentIndex += 1
      setOutput(text.slice(0, currentIndex))

      if (currentIndex >= text.length) {
        window.clearInterval(intervalId)
      }
    }, speed)

    return () => window.clearInterval(intervalId)
  }, [text, speed])

  return output
}

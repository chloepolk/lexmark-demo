'use client'

import Layout from '@/components/Layout'

export default function Home() {
  return (
    <Layout>
      <div>
        <h2 className="text-2xl font-bold text-[#00388D]">
          Welcome to BluePilot Demo
        </h2>
        <p className="mt-4">Select any module on the left to get started.</p>
      </div>
    </Layout>
  )
}

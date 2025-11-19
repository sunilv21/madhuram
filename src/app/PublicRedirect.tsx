
'use client'

import { useRouter } from 'next/navigation'
import { useUser } from '@/firebase'
import { useEffect } from 'react'
import Image from 'next/image'

export function PublicRedirect({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isUserLoading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isUserLoading) {
      return // Wait for user status to be determined
    }

    if (user) {
      router.replace('/') // User is logged in, redirect to home
    }
  }, [user, isUserLoading, router])

  // While loading or if user is logged in (and about to be redirected), show a loader.
  // This prevents the login/signup page from flashing briefly for a logged-in user.
  if (isUserLoading || user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Image
          src="/loader.png"
          alt="Loading..."
          width={1920}
          height={1080}
          className="animate-pulse"
          priority
        />
      </div>
    )
  }

  // If loading is done and there's no user, show the public page content (e.g., login form).
  return <>{children}</>
}

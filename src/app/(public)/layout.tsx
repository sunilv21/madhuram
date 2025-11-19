import { PublicRedirect } from "../PublicRedirect"

export default function PublicLayout({
    children,
  }: {
    children: React.ReactNode
  }) {
    return <PublicRedirect>{children}</PublicRedirect>
  }
  
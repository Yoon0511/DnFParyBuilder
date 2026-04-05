import './globals.css'

export const metadata = {
  title: '던담 모험단 데이터 관리',
  description: '던담 JSON 데이터를 모험단별로 관리하는 시스템',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}

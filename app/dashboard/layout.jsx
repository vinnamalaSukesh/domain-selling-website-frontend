import LeftBar from './leftBar'

export default function RootLayout({children}) {
  return (
    <div className='flex min-h-screen pt-16 w-full'>
        <LeftBar/>
        <div className='flex-1 p-6'>
          {children}
        </div>
    </div>
  )
}
import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title:'VeilShield | Private Portfolio Risk Intelligence', description:'Privacy-first portfolio risk analytics and selective disclosure, built toward Midnight zero-knowledge verification.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }

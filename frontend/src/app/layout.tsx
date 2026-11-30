import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title:'RiskShield AI | Portfolio Risk Intelligence', description:'Understand concentration, model market shocks, and compare allocations using your own portfolio data.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }

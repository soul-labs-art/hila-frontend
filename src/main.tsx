import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/base.css'
import App from './app/App.tsx'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SessionProvider } from './app/session'
import { PageScrollbar } from './ui/PageScrollbar'
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter><QueryClientProvider client={queryClient}><SessionProvider><App /><PageScrollbar /></SessionProvider></QueryClientProvider></BrowserRouter>
  </StrictMode>,
)

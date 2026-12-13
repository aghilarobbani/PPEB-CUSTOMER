import { createBrowserRouter } from 'react-router'
import CustomerLayout from './layouts/CustomerLayout'
import HomePage from './pages/HomePage'
import JadwalSayaPage from './pages/JadwalSayaPage'
import NotFoundPage from './pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <CustomerLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'jadwal-try-out', element: <HomePage /> },
      { path: 'jadwal-saya', element: <JadwalSayaPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])

import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/home.jsx'
import Auth from './pages/Auth.jsx'

function App() {
  return (
   <Routes>
     <Route path='/' element={<Home />} />
     <Route path='/auth' element={<Auth />} />


   </Routes>
  )
}

export default App

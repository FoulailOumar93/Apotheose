// dependencies
import { Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
// pages
import HomePage from './pages/homePage'
import Recipes from './pages/recipes'
import './App.css'


function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage/>} />
        <Route path="/recipes" element={<Recipes/>} />
      </Routes>
    </>
  )
}

export default App

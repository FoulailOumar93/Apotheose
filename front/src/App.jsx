// dependencies
import { Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
// pages
import HomePage from './pages/homePage'
import Recipes from './pages/recipes'
import Recipe from './pages/recipe'
import Medias from './pages/medias'
import Media from './pages/media'
// styles
import './App.css'

function App() {

  return (
    <div className="min-h-screen flex flex-col">
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/recipes' element={<Recipes />} />
        <Route path='/recipe/:id' element={<Recipe />} />
        <Route path='/medias' element={<Medias />} />
        <Route path='/media/:id' element={<Media />} />  
      </Routes>
    </div>
  )
}

export default App
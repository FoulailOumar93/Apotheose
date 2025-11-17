// dependencies
import { Routes, Route } from 'react-router-dom'
// import { useState, useEffect } from 'react'
// pages
import HomePage from './pages/homePage'
import Recipes from './pages/recipes'
import Recipe from './pages/recipe'
import Medias from './pages/medias'
import Media from './pages/media'
import About from './pages/about'
import MemberPage from './pages/memberPage'
import NotFound from './pages/404'
// styles
import './App.css'

function App() {

  return (
    <div className="app-container">
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/recipes' element={<Recipes />} />
        <Route path='/recipes/:id' element={<Recipe />} />
        <Route path='/medias' element={<Medias />} />
        <Route path='/medias/:id' element={<Media />} />
        <Route path='/about' element={<About />} />
        <Route path='/member' element={<MemberPage />} />
        <Route path='/login' element={<HomePage />} />
        <Route path='/register' element={<HomePage />} />
        <Route path='*' element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App

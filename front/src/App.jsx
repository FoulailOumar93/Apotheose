import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Searchbar from './components/Searchbar'

function App() {

  return (
    <>
      <Navbar />
    <main className="flex flex-col">
      <Hero />  
      <Searchbar />    
    </main>

    </>
  )
}

export default App

import React from 'react'
import Navbar from '../Components/Navbar'
import Header from '../Components/Header'
import Bloglist from '../Components/Bloglist'
import NewsLetter from '../Components/NewsLetter'
import Footer from '../Components/Footer'

const Home = () => {
  return (
    <>
      <Navbar />
      <Header />
      <Bloglist />
      <NewsLetter />
      <Footer />
    </>
  )
}

export default Home
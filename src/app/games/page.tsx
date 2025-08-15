import React from 'react'
import Panelgame from '../components/panelga'
import Nav from '../components/Nav'
import Popupgam from '../components/popupgames'
import connectdb from "../lib/mongodb/connectDb";

const page = () => {

  return (
    <div className='h-screen'>

    <Popupgam/>


    <Panelgame/>

    <Nav />

    </div>
  )
}

export default page
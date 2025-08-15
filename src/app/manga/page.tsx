import React from 'react'
import Panelman from '../components/panelman.tsx'
import Nav from '../components/Nav'
import Popupman from '../components/popupman.tsx'
import connectdb from "../lib/mongodb/connectDb.ts";

const page = () => {

connectdb();

  return (
    <div >

   <Panelman/>

   <Popupman/>

   <Nav />

    </div>
  )
}

export default page





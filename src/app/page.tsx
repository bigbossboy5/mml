import express from "express";
import Nav from "./components/Nav";
import connectdb from "./lib/mongodb/connectDb.ts";
import Panelani from "./components/panelani.tsx";
import Popupani from "./components/Popupani.tsx";
const app = express();
const port = process.env.PORT || 3000;

const HOME = () => {
  

  return (
    <div className=" h-screen ">

    <Popupani />

    <Panelani />

    <Nav />

  </div>

  );
};

export default HOME;

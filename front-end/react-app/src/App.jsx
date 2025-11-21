import { useState } from 'react'
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import TouristMap from "./components/TouristMap";


function App() {
  const [count, setCount] = useState(0)
  return (
    <>
      <Header />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<TouristMap />} />
      </Routes>
    </>
  );
}

export default App;

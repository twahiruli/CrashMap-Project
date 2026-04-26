import { Routes, Route } from "react-router-dom";
import Home from "./components/Home.jsx";
import TouristMap from "./components/TouristMap.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import SuggestLocation from "./components/SuggestLocation.jsx";
import AdminApproval from "./components/AdminApproval.jsx";

import CouncilMap from "./components/CouncilMap.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/map" element={<TouristMap />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/suggest-location" element={<SuggestLocation />} />
      <Route path="/admin" element={<AdminApproval />} />

      <Route path="/council-map" element={<CouncilMap />} />
    </Routes>
  );
}

export default App;
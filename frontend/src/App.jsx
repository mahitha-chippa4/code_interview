import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/Home";
import Room from "./pages/Room";

export default function App() {
  return (
    <BrowserRouter>
      {/* Global Toast provider */}
      <ToastContainer 
        position="bottom-right" 
        autoClose={3000} 
        hideProgressBar 
        theme="light" 
        style={{ fontSize: "14px", fontFamily: "Inter, sans-serif" }}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room/:roomId" element={<Room />} />
      </Routes>
    </BrowserRouter>
  );
}
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";
import Login from "./pages/admin/Login";
import UploadArtwork from "./pages/UploadArtwork";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<div><a href="/admin/upload">Upload Artwork</a></div>} />
        <Route path="/admin/upload" element={<UploadArtwork />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

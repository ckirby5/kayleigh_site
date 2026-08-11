import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";
import Login from "./pages/admin/Login";
import UploadArtwork from "./pages/UploadArtwork";
import Commission from "./pages/Commission";
import "./theme.css";
import Layout from "./Layout";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<div><Link to="/admin/upload">Upload Artwork</Link></div>} />
          <Route path="/admin/upload" element={<UploadArtwork />} />
          <Route path="/commission" element={<Commission />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
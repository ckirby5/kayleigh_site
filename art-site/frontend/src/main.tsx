import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";
import Login from "./pages/admin/Login";
import RequireAuth from "./components/RequireAuth";
import UploadArtwork from "./pages/UploadArtwork";
import Commission from "./pages/Commission";
import "./theme.css";
import Layout from "./Layout";
import CommissionsDashboard from "./pages/admin/CommissionsDashboard";
import AdminLanding from "./pages/admin/AdminLanding";
import ArtworksDashboard from "./pages/admin/ArtworksDashboard";
import Unavailable from "./pages/Unavailable";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/gallery" element={<Unavailable name="Gallery" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/commission" element={<Unavailable name="Commission" />} />
          <Route element={<RequireAuth />}>
            <Route path="/admin" element={<AdminLanding />} />
            <Route path="/admin/upload" element={<UploadArtwork />} />
            <Route path="/admin/commissions" element={<CommissionsDashboard />} />
            <Route path="/admin/artwork" element={<ArtworksDashboard />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
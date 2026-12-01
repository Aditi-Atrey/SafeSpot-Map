import "leaflet/dist/leaflet.css";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import MapPage from "@/pages/MapPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<MapPage />} />
      </Routes>
      <Toaster theme="dark" position="top-center" offset={76} mobileOffset={76} richColors toastOptions={{ style: { zIndex: 4000 } }} />
    </BrowserRouter>
  );
}

export default App;

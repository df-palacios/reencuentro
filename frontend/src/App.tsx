import { Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Reportes } from './pages/Reportes';
import { CrearReporte } from './pages/CrearReporte';
import { ReporteDetalle } from './pages/ReporteDetalle';
import { Mapa } from './pages/Mapa';

export default function App() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/reportes/:id" element={<ReporteDetalle />} />
          <Route path="/crear" element={<CrearReporte />} />
          <Route path="/mapa" element={<Mapa />} />
        </Routes>
      </main>
    </div>
  );
}

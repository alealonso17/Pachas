import { BrowserRouter, Routes, Route } from 'react-router';
import Viajes from '../pages/Viajes';
import CrearViaje from '../pages/CrearViaje';
import DataViaje from '../pages/DataViaje';


export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Viajes />} />
                <Route path="/crear-viaje" element={<CrearViaje />} />
                <Route path="/data-viaje/:id" element={<DataViaje />} />
            </Routes>
        </BrowserRouter>
    );
}
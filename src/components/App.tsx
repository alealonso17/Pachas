import { BrowserRouter, Routes, Route } from 'react-router';
import Viajes from '../views/Viajes';
import CrearViaje from '../views/CrearViaje';
import DataViaje from '../views/DataViaje';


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
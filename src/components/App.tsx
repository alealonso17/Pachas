import { BrowserRouter, Routes, Route } from 'react-router';
import Viajes from '../views/Viajes';
import CrearViaje from '../views/CrearViaje';
import DataViaje from '../views/DataViaje';
import Login from '../views/Login';
import CreateUser from '../views/CreateUser';
import RequireAuth from './auth/RequireAuth';


export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* sin sesión */}
                <Route path="/login" element={<Login />} />
                <Route path="/create-user" element={<CreateUser />} />

                {/* con sesión: si no has entrado, RequireAuth te manda a /login */}
                <Route path="/" element={<RequireAuth><Viajes /></RequireAuth>} />
                <Route path="/crear-viaje" element={<RequireAuth><CrearViaje /></RequireAuth>} />
                <Route path="/data-viaje/:id" element={<RequireAuth><DataViaje /></RequireAuth>} />
            </Routes>
        </BrowserRouter>
    );
}

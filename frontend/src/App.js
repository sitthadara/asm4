import { Routes, Route }    from 'react-router-dom'
import PrivateRoutes        from "./routeGuard/private"
import PublicRoutes         from './routeGuard/public'

import ErrorComp    from './pages/error';

import Login        from './pages/login';
import Credit       from './pages/credit';
import Main         from './pages/main';
import Register     from './pages/register';


export default function App() {
    return (
        <Routes>
            <Route element={<PrivateRoutes />}>
                <Route element={<Main />} path='/main' />
            </Route>
            <Route element={<PublicRoutes />}>
                <Route element={<Login />} path='/' />
                <Route element={<Register />} path='/register' />
            </Route>
            <Route element={<ErrorComp />} path='*' />
            <Route element={<Credit />} path='/credit' />
        </Routes>
    )
}

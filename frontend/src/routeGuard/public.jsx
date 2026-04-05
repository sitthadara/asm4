import { Outlet, Navigate } from 'react-router-dom';
import { useCookies } from 'react-cookie'

export default function PublicRoutes() {
    const [cookies] = useCookies(['token'])

    return cookies.token
        ? <Navigate to='/main' />
        : <Outlet />;
}
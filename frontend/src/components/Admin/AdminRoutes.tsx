import { getCurrentUser } from "../UserAPIs";
import  ProtectedRoutes from "../ProtectedRoutes";
import { Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';

const AdminRoutes = () => {
    const [isadmin, setCurrentUser] = useState({ isadmin: false });
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        try {
            const user = await getCurrentUser();
            setCurrentUser({ isadmin: user.isadmin });
        } catch (error) {
            console.error('Error fetching user admin status:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    if (loading) return <div>Loading...</div>;

    return isadmin && isadmin.isadmin == true ? <Outlet /> : <Navigate to="/home" />;
};

export default AdminRoutes;


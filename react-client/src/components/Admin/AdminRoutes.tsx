import { getCurrentUser } from "../UserAPIs";
import  ProtectedRoutes from "../ProtectedRoutes";
import { Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';

const AdminRoutes = () => {
    const [isadmin, setCurrentUser] = useState({ isadmin: false });
    const [loading, setLoading] = useState(true); // Track loading state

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

    // Show a loading indicator while fetching user data
    if (loading) return <div>Loading...</div>;

    // Check if user is authenticated by evaluating the user ID
    return isadmin && isadmin.isadmin == true ? <Outlet /> : <Navigate to="/home" />;
};

export default AdminRoutes;


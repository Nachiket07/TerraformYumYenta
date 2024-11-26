import { Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getCurrentUser } from './UserAPIs';

const ProtectedRoutes = () => {
    const [currentUser, setCurrentUser] = useState({ id: -2, username: '', isadmin: false });
    const [loading, setLoading] = useState(true); // Track loading state

    const fetchUser = async () => {
        try {
            const user = await getCurrentUser();
            setCurrentUser({ id: user.id, username: user.username, isadmin: user.isadmin });
        } catch (error) {
            console.error('Error fetching user:', error);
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
    return currentUser.id > -1 ? <Outlet /> : <Navigate to="/signin" />;
};

export default ProtectedRoutes;

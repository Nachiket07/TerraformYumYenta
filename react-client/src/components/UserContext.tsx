import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCurrentUser } from './UserAPIs';

interface User {
    id: number;
    username: string;
    isadmin: boolean;
}

interface UserContextProps {
    currentUser: User;
    setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
    loading: boolean;
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserRetrieve: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User>({ id: -1, username: '', isadmin: false });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await getCurrentUser();
                setCurrentUser(user);
            }
            finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);
    if (loading) {
        return <div>Loading user data...</div>;
    }

    return (
        <UserContext.Provider value={{ currentUser, setCurrentUser, loading }}>
            {children}
        </UserContext.Provider>
    );
};

export const getUser = () => {
    console.log("wtf");
    const context = useContext(UserContext);
    if (!context) throw new Error("getUser must be used within a UserRetrieve");
    return context;
};

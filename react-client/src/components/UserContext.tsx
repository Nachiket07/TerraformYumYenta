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
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserRetrieve: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User>({ id: -1, username: '', isadmin: false });

    useEffect(() => {
        const fetchUser = async () => {
            const user = await getCurrentUser();
            setCurrentUser(user);
        };

        fetchUser();
    }, []);

    return (
        <UserContext.Provider value={{ currentUser, setCurrentUser }}>
            {children}
        </UserContext.Provider>
    );
};

export const getUser = () => {
    const context = useContext(UserContext);
    if (!context) throw new Error("getUser must be used within a UserRetrieve");
    return context;
};

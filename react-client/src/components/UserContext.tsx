import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
    id: number;
    username: string;
}

interface UserContextProps {
    currentUser: User;
    setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserRetrieve: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User>({ id: -1, username: '' });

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

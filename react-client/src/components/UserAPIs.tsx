
export const getCurrentUserId = async () => {
    try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/@me`, {
            method: 'GET',
            credentials: 'include'  // Ensures session data (like cookies) is sent with the request
        });

        if (!response.ok) {
            console.error('Failed to fetch current user:', response.statusText);
            return -1;  // Return -1 if there was an issue with the response
        }

        const data = await response.json();
        if (data.user_id > -1) {
            return data.user_id;
        }
        else {
            return -1;
        }
    } catch (error) {
        console.error('Error fetching current user:', error);
        return -1;  // Return -1 if an error occurred
    }
};


export const userLogout = async () => {
    try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/logout`, {
            method: 'GET',
            credentials: 'include'  // Ensures session data (like cookies) is sent with the request
        });

        if (!response.ok) {
            console.error('Failed to logout:', response.statusText);
            return -1;  // Return -1 if there was an issue with the response
        }

    } catch (error) {
        console.error('Error fetching current user:', error);
        return -1;  // Return -1 if an error occurred
    }
};

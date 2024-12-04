
export const getCurrentUser = async () => {
    try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/@me`, {
            method: 'GET',
            credentials: 'include'  // Ensures session data (like cookies) is sent with the request
        });

        if (!response.ok) {
            console.error('Failed to fetch current user:', response.statusText);
            return { "id": -1, "username": "", "isadmin": false };  // Return -1 if there was an issue with the response
        }

        const data = await response.json();
        console.log("Fetched user data:", data);

        if (data.user_id > -1) {
            return { "id": data.user_id, "username": data.username, "isadmin": data.isadmin };
        }
        else {
            return { "id": -1, "username": "", 'isadmin': false };
        }
    } catch (error) {
        console.error('Error fetching current user:', error);
        return { "id": -1, "username": "", "isadmin": false };  // Return -1 if an error occurred
    }
};

export const getUsername = async () => {
    try {

    }
    catch (error) {

    }
}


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
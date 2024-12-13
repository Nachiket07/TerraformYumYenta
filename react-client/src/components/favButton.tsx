import { useState, useEffect } from "react";

interface parameter {
    user_id: number;
    recipe_id: number;
    // favorite:boolean | any;
}
const Favorite: React.FC<parameter> = ({ user_id, recipe_id }) => {
    const [isFavorited, setIsFavorited] = useState(false);
    const toggleFavorite = () => {
        setIsFavorited(!isFavorited); // Toggle the favorite state
        callSaved(user_id, recipe_id)
    };
    const iconStyle = {
        marginRight: '8px', // Space between icon and text
        // fontSize: '24px', // Adjust icon size
        fontSize: '1.5rem',
        color: "red"
    };

    const callSaved = async (uid: number, rid: number) => {
        try {
            const payload = {
                user_id: uid,
                recipe_id: rid,
            };
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/update-saved-recipes`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });
            // console.log(response)
            if (!response.ok) {
                throw new Error('Failed to get the Recipes');
            }
            console.log(response)
            const data: { "message": string } = await response.json();
            alert(data.message);
            console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        const isSaved = async () => {
            try {
                const payload = {
                    user_id: user_id,
                    recipe_id: recipe_id,
                };
                const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/isSaved`, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
            });

                if (!response.ok) {
                    throw new Error("Failed to fetch status");
                }

                const data = await response.json();
                if (data.error) {
                    throw new Error(data.error);
                }
                setIsFavorited(data.isfavorite);
            } catch (err: any) {
                console.error('Error:', err);
            }
        };

        isSaved();
    }, [user_id,recipe_id]);

    return (
        <>
            <button onClick={toggleFavorite} className="col-3 border-0 bg-transparent mx-auto" >
                {isFavorited ? (
                    <><i className="bi bi-heart-fill" style={iconStyle}></i></> // Favorite icon
                ) : (
                    <><i className="bi bi-heart" style={iconStyle}></i></> // Non-favorite icon
                )}
            </button>

        </>
    );
};

export default Favorite;
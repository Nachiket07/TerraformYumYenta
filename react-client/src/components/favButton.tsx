import { useState } from "react";

interface parameter {
    user_id: number;
    recipe_id: number;
    // favorite:boolean | any;
}
const Favorite: React.FC<parameter> = ({ user_id, recipe_id }) => {
    const [isSaved, setIsSaved] = useState<boolean>(false)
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

    return (
        <>
            <button onClick={toggleFavorite} className="col-3 border-0 bg-transparent mx-auto" >
                {isFavorited ? (
                    <><i className="bi bi-heart-fill d-none d-lg-flex" style={iconStyle}></i><span className="d-lg-none text-nowrap">Remove from Favorites</span></> // Favorite icon
                ) : (
                    <><i className="bi bi-heart d-none d-lg-flex" style={iconStyle}></i><span className="d-lg-none text-nowrap">Add to Favorites</span></> // Non-favorite icon
                )}
            </button>

        </>
    );
};

export default Favorite;
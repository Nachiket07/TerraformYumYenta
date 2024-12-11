import { useState } from "react";

const Favorite = () => {
const [isFavorited, setIsFavorited] = useState(false);
const toggleFavorite = () => {
    setIsFavorited(!isFavorited); // Toggle the favorite state
};
const iconStyle = {
    marginRight: '8px', // Space between icon and text
    // fontSize: '24px', // Adjust icon size
    fontSize: '1.5rem',
    color:"red"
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
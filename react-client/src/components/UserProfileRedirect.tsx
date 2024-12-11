import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUser } from "../components/UserContext";

const UserProfileRedirect: React.FC = () => {
    const { currentUser } = getUser();
    const navigate = useNavigate();

    useEffect(() => {
        if (currentUser.id !== -1) {
            // Redirect to user profile with user_id in the URL
            navigate(`/userprofile/${currentUser.id}`, { replace: true });
        } else {
            // Redirect to signin if the user is not authenticated
            navigate("/signin", { replace: true });
        }
    }, [currentUser, navigate]);

    return null; // This component doesn't render anything directly
};

export default UserProfileRedirect;

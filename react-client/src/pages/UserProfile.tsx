import "bootstrap-icons/font/bootstrap-icons.css";
import { useState, useEffect } from "react";
import { getUser } from "../components/UserContext";
import RecipeCards from "../components/RecipeCards";
import { useNavigate, useParams } from "react-router-dom";
import YumYenta from "../assets/logos/YumYenta-forkandknife-light.svg";

const statStyle: React.CSSProperties = {
    aspectRatio: '1 / 1',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6A9373'
};


export function UserProfile() {

    const [called, giveCall] = useState(false);
    const { user_id } = useParams();


    const imgstyle: React.CSSProperties = {
        // width: '100%',
        // height: 'auto',
        objectFit: 'cover' as 'cover',
        borderRadius: '50%',
        padding: '0px',
        margin: '0px'
    };
    const statStyle: React.CSSProperties = {
        aspectRatio: '1 / 1',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#6A9373'
    };
    const { currentUser, setCurrentUser } = getUser();

    const navigate = useNavigate();
    const isOwner = currentUser.id === parseInt(user_id || "-1", 10);
    const [currentPicture, setCurrentPicture] = useState<string | null>(null);
    const [submittedRecipeDetails, setSubmittedRecipeDetails] = useState([]);
    const [recentlyViewedRecipeDetails, setRecentlyViewedRecipeDetails] = useState([]);
    const [userPreferences, setUserPreferences] = useState<{ value: string; label: string }[]>([]);
    const [username, setUsername] = useState("");
    const [userFullname, setUserFullname] = useState("");
    const [userDescription, setUserDescription] = useState("");
    const [userEmail, setUserEmail] = useState("");
    const [userActiveSince, setUserActiveSince] = useState("Always");


    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    interface recipe {
        approval_status: string,
        creation_date: string,
        image: string,
        recipe_id: number,
        title: string,
    }

    const GetSubmittedRecipes = async (uid: number) => {
        try {
            const payload = {
                user_id: uid,
            };
            const response = await fetch(`${backendUrl}/api/get_submitted_recipes`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error('Failed to get the Recipes');
            }
            const data = await response.json();
            setSubmittedRecipeDetails(data.recipes || []);
        } catch (error) {
            console.error('Error fetching submitted recipes:', error);
        }
    };

    const [savedRecipeDetails, setSavedRecipeDetails] = useState<recipe[] | null>([]);
    const GetSavedRecipes = async (uid: number) => {
        try {
            const payload = {
                user_id: uid,
            };
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/saved`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });
            if (!response.ok) {
                throw new Error('Failed to get the Recipes');
            }
            const data: { "recipes": recipe[] } = await response.json();
            setSavedRecipeDetails(data.recipes);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const GetViewedRecipes = async (uid: number) => {
        try {
            const payload = {
                user_id: uid,
            };
            const response = await fetch(`${backendUrl}/api/get_viewed_recipes`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error('Failed to get the Recipes');
            }
            const data = await response.json();
            setRecentlyViewedRecipeDetails(data.recipes || []);
        } catch (error) {
            console.error('Error fetching recently viewed recipes:', error);
        }
    };

    const fetchUserPicture = async (uid: number) => {
        try {
            const response = await fetch(`${backendUrl}/api/getuserpicture?user_id=${uid}`);
            const data = await response.json();
            setCurrentPicture(data.picture_url || null);
        } catch (error) {
            console.error("Error fetching user picture:", error);
        }
    };

    const fetchUserPreferences = async () => {
        try {
            const response = await fetch(`${backendUrl}/api/getuserpreferences`, {
                credentials: "include",
            });
            const data = await response.json();
            setUserPreferences(
                data.map((pref: { id: number; name: string }) => ({
                    value: String(pref.id),
                    label: pref.name,
                }))
            );
        } catch (error) {
            console.error("Error fetching user preferences:", error);
        }
    };

    const fetchUserDetails = async (uid: number) => {
        try {
            const response = await fetch(`${backendUrl}/api/get_user_details`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ "user_id": uid }),
            });
            const data = await response.json();

            setUserDescription(data.description || "");
            setUserEmail(data.email || "");
            setUserFullname(data.full_name || "");
            setUsername(data.username || "");
            setUserActiveSince(data.creation_date || "always");

        } catch (error) {
            console.error("Error fetching user preferences:", error);
        }
        try {

        }
        catch (error) {
            console.error("Error fetching user details:", error);
        }
    };

    useEffect(() => {
        const uid = parseInt(user_id || "-1", 10);
        if (uid !== -1) {
            fetchUserPicture(uid);
            fetchUserDetails(uid);
            GetViewedRecipes(uid);
            GetSubmittedRecipes(uid);
            GetSavedRecipes(uid);
            fetchUserPreferences();

        }
    }, [user_id]);

    const handleNavigate = (path: string) => navigate(path);

    return (
        <div className="container">
            <div className="row m-2 p-2 border border-3 border-success rounded">
                <div className="col-4 col-lg-3 border-0 d-flex flex-column align-items-center">
                    <div
                        className="rounded-circle overflow-hidden d-flex justify-content-center align-items-center"
                        style={{
                            width: "100%",
                            maxWidth: "150px",
                            height: "auto",
                            aspectRatio: "1 / 1",
                        }}
                    >
                        <img
                            className="img-fluid"
                            style={{
                                objectFit: "cover",
                                width: "100%",
                                height: "100%",
                            }}
                            src={currentPicture || YumYenta}
                            alt="Profile"
                        />
                    </div>
                    {isOwner && (
                        <div className="mt-2 text-center">
                            <button
                                className="btn btn-link text-success"
                                onClick={() => handleNavigate("/edituserpreferences")}
                            >
                                <h5>
                                    <i className="bi bi-pencil"></i> Update Profile
                                </h5>
                            </button>
                        </div>
                    )}
                </div>


                <div className="col-8 col-lg-9 border-0 mx-auto">
                    <h2>{username}</h2>
                    <p>{userDescription}</p>
                    <p className="p-0 m-0"><strong>Name: </strong>{isOwner ? userFullname : "N/A"}</p>
                    <p className="p-0 m-0"><strong>Email: </strong>{isOwner ? userEmail : "Hidden"}</p>
                    <p className="p-0 m-0"><strong>Dietary Preferences: </strong>{isOwner ? userPreferences.map(pref => pref.label).join(", ") : "Hidden"}</p>
                    <p className="p-0 m-0"><strong>Active since: </strong>{userActiveSince}</p>
                </div>
            </div>
            <div className="row m-2 p-1 justify-content-around border border-3 border-success rounded">
                <div className="col-4 col-lg-3 text-center">
                    <div className="d-flex flex-column align-items-center">
                        <div
                            className="rounded-circle d-flex align-items-center justify-content-center"
                            style={{
                                width: "100px",
                                height: "100px",
                                backgroundColor: "#6A9373",
                            }}
                        >
                            <h1 className="m-0">{submittedRecipeDetails.length > 99 ? "99+" : submittedRecipeDetails.length}</h1>
                        </div>
                        <h5 className="mt-2">Number of Recipes Submitted</h5>
                    </div>
                </div>
                {isOwner && (
                    <div className="col-4 col-lg-3 text-center">
                        <div className="d-flex flex-column align-items-center">
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{
                                    width: "100px",
                                    height: "100px",
                                    backgroundColor: "#6A9373",
                                }}
                            >
                                <h1 className="m-0">
                                    {(savedRecipeDetails?.length || 0) > 99 ? "99+" : savedRecipeDetails?.length || 0}
                                </h1>
                            </div>
                            <h5 className="mt-2">Number of Recipes Saved</h5>
                        </div>
                    </div>
                )}
                {isOwner && (
                    <div className="col-4 col-lg-3 text-center">
                        <div className="d-flex flex-column align-items-center">
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{
                                    width: "100px",
                                    height: "100px",
                                    backgroundColor: "#6A9373",
                                }}
                            >
                                <h1 className="m-0">{recentlyViewedRecipeDetails.length > 99 ? "99+" : recentlyViewedRecipeDetails.length}</h1>
                            </div>
                            <h5 className="mt-2">Number of Recipes Viewed</h5>
                        </div>
                    </div>
                )}
            </div>

            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">
                    <h4 className="">Recipes Submitted</h4>
                    <RecipeCards recipesData={submittedRecipeDetails} />
                </div>
            </div>
            {
                isOwner && <div className="row m-2 p-3 border border-3 border-success rounded">
                    <div className="col-12">
                        <h4 className="">Saved Recipes</h4>
                        <RecipeCards recipesData={savedRecipeDetails} />
                    </div>
                </div>}
            {
                isOwner && <div className="row m-2 p-3 border border-3 border-success rounded">
                    <div className="col-12">
                        <h4 className="">Recently Viewed</h4>
                        <RecipeCards recipesData={recentlyViewedRecipeDetails} />
                    </div>
                </div>}
        </div>
    );
}

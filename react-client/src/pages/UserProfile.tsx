import "bootstrap-icons/font/bootstrap-icons.css";
import { useState, useEffect } from "react";
import { getUser } from "../components/UserContext";
import RecipeCards from "../components/RecipeCards";
import { useNavigate, useParams } from "react-router-dom";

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
    const isOwner = currentUser.id === parseInt(user_id || "-1", 10); // Check if the logged-in user is viewing their own profile
    const [currentPicture, setCurrentPicture] = useState<string | null>(null);
    const [submittedRecipeDetails, setSubmittedRecipeDetails] = useState([]);
    const [recentlyViewedRecipeDetails, setRecentlyViewedRecipeDetails] = useState([]);
    const [userPreferences, setUserPreferences] = useState<{ value: string; label: string }[]>([]);
    const [username, setUsername] = useState("");
    const [userFullname, setUserFullname] = useState("");
    const [userDescription, setUserDescription] = useState("");
    const [userEmail, setUserEmail] = useState("");
    const [userPicture, setUserPicture] = useState<string | null>(null);


    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    interface recipe {
        approval_status: string,
        creation_date: string,
        image: string | '../src/assets/images/images.jpg',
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
            // console.log(response)
            if (!response.ok) {
                throw new Error('Failed to get the Recipes');
            }
            // console.log(response)
            const data: { "recipes": recipe[] } = await response.json();
            setSavedRecipeDetails(data.recipes);
            // console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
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
            // console.log(response)
            const data: { "recipes": recipe[] } = await response.json();
            setSavedRecipeDetails(data.recipes);
            // console.log('Response from API:', data);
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
            // console.log(response)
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
                <div className="col-4 col-lg-3 border-0">
                    <div className="row mx-auto" style={{ aspectRatio: "1 / 1", width: "100%" }}>
                        <img
                            className=""
                            style={{ objectFit: "cover", borderRadius: "50%", padding: "0px", margin: "0px" }}
                            src={currentPicture || "../src/assets/images/images.jpg"}
                            alt="No image"
                        />
                    </div>
                    {isOwner && (
                        <div className="row p-0 m-0">
                            <button
                                className="mx-auto border-0 mt-3"
                                style={{ objectFit: "cover", backgroundColor: "transparent", color: "#6A9373" }}
                                onClick={() => handleNavigate("/edituserpreferences")}
                            >
                                <h4>
                                    <i className="bi bi-pencil"></i> Update <span className="d-none d-lg-inline">Profile</span>
                                </h4>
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
                    <p className="p-0 m-0"><strong>Active since: </strong>{"always"}</p>
                </div>
            </div>
            <div className="row m-2 p-1 justify-content-around border border-3 border-success rounded">
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>{submittedRecipeDetails.length}</h1>
                        </div >
                        <h5 className="d-none d-md-flex text-center">Number of Recipes Submitted</h5>
                    </div >
                </div >
                {isOwner && <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>{savedRecipeDetails?.length}</h1>
                        </div>
                        <h5 className="d-none d-md-flex text-center">Number of Recipes Saved</h5>
                    </div>
                </div>}
                {isOwner && <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>{recentlyViewedRecipeDetails.length}</h1>
                        </div><h5 className="d-none d-md-flex text-center">Number of Recipes Viewed</h5>
                    </div>
                </div>}
            </div >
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

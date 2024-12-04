import "bootstrap-icons/font/bootstrap-icons.css";
import { useState, useEffect } from "react";
import { getUser } from "../components/UserContext"; // Import the context
import RecipeCards from "../components/RecipeCards";
import { getCurrentUser } from "../components/UserAPIs";
import { useNavigate } from "react-router-dom";

export function UserProfile() {

    const [called, giveCall] = useState(false);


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
    const handleNavigate = (path: string) => {
        navigate(path);
    };

    interface recipe {
        approval_status: string,
        creation_date: string,
        image: string | '../src/assets/images/images.jpg',
        recipe_id: number,
        title: string,
    }
    interface user_details {
        user_id: number,
        username: string,
        full_name: string,
        description: string,
        email: string,
        creation_date: string,
        saved_recipes: number,
        submitted_recipes: number,
        viewed_recipes: number
    }
    const [userProfileInfo, setUserProfileInfo] = useState<user_details | null>();
    const fetchUserProfileInfo = async () => {
        try {
            const response = await fetch(`${backendUrl}/api/getuserinfo`, {
                credentials: "include",
            });
            const data: user_details = await response.json();
            setUserProfileInfo(data);
            // console.log(data.email)
        } catch (error) {
            console.error("Error fetching user preferences:", error);
        }
    };

    const [recipeDetails, setRecipeDetails] = useState<recipe[] | null>([]);
    const GetRecipes = async (uid: number) => {
        try {
            const payload = {
                user_id: uid,
            };
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/get_submitted_recipes`, {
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
            setRecipeDetails(data.recipes);
            // console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
        }
    };
    const [submittedRecipeDetails, setSubmittedRecipeDetails] = useState<recipe[] | null>([]);
    const GetSubmittedRecipes = async (uid: number) => {
        try {
            const payload = {
                user_id: currentUser.id,
            };
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/get_submitted_recipes`, {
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
            const data: { "recipes": recipe[] } = await response.json();
            setSubmittedRecipeDetails(data.recipes);
            console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
        }
    };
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

    const [recentlyViewedRecipeDetails, setRecentlyViewedRecipeDetails] = useState<recipe[] | null>([]);
    const GetViewedRecipes = async (uid: number) => {
        try {
            const payload = {
                user_id: currentUser.id,
            };
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/get_viewed_recipes`, {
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
            const data: { "recipes": recipe[] } = await response.json();
            setRecentlyViewedRecipeDetails(data.recipes);
            console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const [currentPicture, setCurrentPicture] = useState<string | '../src/assets/images/images.jpg'>(String); // Stores Base64 profile picture
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const fetchUserPicture = async () => {
        try {
            const response = await fetch(`${backendUrl}/api/getuserpicture`, {
                credentials: "include",
            });
            const data = await response.json();
            setCurrentPicture(data.picture_url || null); // Set the Base64 picture URL
        } catch (error) {
            console.error("Error fetching user picture:", error);
        }
    };

    const [userPreferences, setUserPreferences] = useState<{ value: string; label: string; }[]>([]);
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

    useEffect(() => {
        if (!called) {
            giveCall(true);
            fetchUserProfileInfo();
            GetSubmittedRecipes(currentUser.id);
            GetViewedRecipes(currentUser.id);
            GetSavedRecipes(currentUser.id);
            fetchUserPicture();
            fetchUserPreferences();
        }
    }, [called]);
    // console.log(userPreferences)

    return (
        <div className="container">
            <div className="row m-2 p-2 border border-3 border-success rounded">
                <div className="col-md-4 col-lg-3 border-0 col-sm-4 order-sm-first">
                    <div className="row mx-auto" style={{ aspectRatio: '1 / 1', width: '100%' }}>
                        {/* <img className='' style={imgstyle} src='../src/assets/images/images.jpg' alt='No image' /> */}
                        <img className='' style={imgstyle} src={currentPicture} alt='No image' />
                    </div>
                    <div className="row p-0 m-0">
                        <button className='mx-auto border-0 mt-3' style={{ objectFit: 'cover', backgroundColor: 'transparent', color: '#6A9373' }}
                            onClick={() => handleNavigate('/edituserpreferences')}>
                            <h4><i className="bi bi-pencil"></i> Update <span className="d-none d-lg-inline">Profile</span></h4>
                        </button>
                    </div>
                </div>
                <div className="col-8 col-lg-9 border-0 mx-auto">
                    <h2>{currentUser.username}</h2>
                    <p>{userProfileInfo?.description}</p>
                    <p className="p-0 m-0"><strong>Name: </strong>{userProfileInfo?.full_name}</p>
                    <p className="p-0 m-0"><strong>Email: </strong>{userProfileInfo?.email}</p>
                    <p className="p-0 m-0"><strong>Dietary Preferences: </strong>{userPreferences.map(pref => (pref.label + ','))}</p>
                    <p className="p-0 m-0"><strong>Active since: </strong>{userProfileInfo?.creation_date}</p>
                </div >
            </div >
            <div className="row m-2 p-1 justify-content-around border border-3 border-success rounded">
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>{userProfileInfo?.submitted_recipes}</h1>
                        </div>
                        <h5 className="d-none d-md-flex text-center">Number of Recipes Posted</h5>
                        <h6 className="d-md-none text-center">Number of Recipes Posted</h6>
                    </div>
                </div>
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>{userProfileInfo?.saved_recipes}</h1>
                        </div>
                        <h5 className="d-none d-md-flex text-center">Number of Recipes Saved</h5>
                        <h6 className="d-md-none text-center">Number of Recipes Saved</h6>
                    </div>
                </div>
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>{userProfileInfo?.viewed_recipes}</h1>
                        </div><h5 className="d-none d-md-flex text-center">Number of Recipes Viewed</h5>
                        <h6 className="d-md-none text-center">Number of Recipes Viewed</h6>
                    </div>
                </div>
            </div>
            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">                    <h4 className="">Recipes Submitted</h4>
                    <RecipeCards recipesData={submittedRecipeDetails} />
                </div>
            </div>
            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">
                    <h4 className="">Recently Viewed</h4>
                    <RecipeCards recipesData={recentlyViewedRecipeDetails} />
                </div >
            </div >
            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">
                    <h4 className="">Recipes Submitted</h4>
                    <RecipeCards recipesData={submittedRecipeDetails} />
                </div>
            </div>
            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">
                    <h4 className="">Recently Viewed</h4>
                    <RecipeCards recipesData={recentlyViewedRecipeDetails} />
                </div>
            </div>
            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">
                    <h4 className="">Recipes Saved</h4>
                    <RecipeCards recipesData={savedRecipeDetails} />
                </div>
            </div>
        </div >
    );
}
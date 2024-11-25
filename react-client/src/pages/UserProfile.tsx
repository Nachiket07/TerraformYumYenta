import "bootstrap-icons/font/bootstrap-icons.css";
import { useState ,useEffect} from "react";
import { getUser } from "../components/UserContext"; // Import the context
// import RecipeCards from "../components/RecipeCards";
import { getCurrentUser } from "../components/UserAPIs";

export function UserProfile() {

    interface ProfileDetails {
        title: string;
        image: string;
        approval_status: string;
        creation_date: string;
    }
    const [profileDetails, setProfileDetails] = useState<ProfileDetails | null>(null);
    const [called, giveCall] = useState(false);
    const getProfileInfo = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/get_submitted_recipes=${currentUser.id}`);
            if (!response.ok) {
                throw new Error('Failed to get the Recipe');
            }
    
            const data: ProfileDetails = await response.json();
            setProfileDetails(data);
            console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
        }
    };
    
    useEffect(() => {
        if (!called) {
            getProfileInfo();
            giveCall(true);
        }
    }, [called]);

    const imgstyle: React.CSSProperties = {
        // width: '100%',
        // height: 'auto',
        objectFit: 'cover' as 'cover',
        borderRadius:'50%',
        padding:'0px',
        margin:'0px'
    };
    const statStyle : React.CSSProperties = { 
        aspectRatio: '1 / 1', 
        width: '100%', 
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        backgroundColor: '#6A9373'
    };
const { currentUser, setCurrentUser } = getUser();

const [isPopupOpen, setIsPopupOpen] = useState(false);

const openPopup = () => setIsPopupOpen(true);
const closePopup = () => setIsPopupOpen(false);
console.log(profileDetails?.title)
    return (
        <div className="container">
            <div className="row m-2 p-2 border border-3 border-success rounded">
                <div className="col-4 col-lg-3 border-0">
                    <div className="row mx-auto" style={{ aspectRatio: '1 / 1', width: '100%'}}>
                        <img className='' style={imgstyle} src='../src/assets/images/images.jpg' alt='No image' />
                    </div>
                    <div className="row p-0 m-0">
                        <button className='mx-auto border-0 mt-3' style={{ objectFit: 'cover', backgroundColor: 'transparent', color: '#6A9373' }}>
                            <h4><i className="bi bi-pencil"></i> Update <span className="d-none d-lg-inline">Profile</span></h4>
                        </button>
                    </div>
                </div>
                <div className="col-8 col-lg-9 border-0 mx-auto">
                    <h2>{currentUser.username}</h2>
                    <p>About yourself.</p>
                    <p className="p-0 m-0"><strong>Name: </strong>Username</p>
                    <p className="p-0 m-0"><strong>Email: </strong>email</p>
                    <p className="p-0 m-0"><strong>DOB: </strong>Date of birth</p>
                    <p className="p-0 m-0"><strong>Profession: </strong>software engineer</p>
                    <p className="p-0 m-0"><strong>Active since: </strong>always</p>
                </div>
            </div>
            <div className="row m-2 p-1 justify-content-around border border-3 border-success rounded">
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>5</h1>
                        </div>
                        <h5 className="d-none d-md-flex text-center">Number of Recipes Posted</h5>
                        <h6 className="d-md-none text-center">Number of Recipes Posted</h6>
                    </div>
                </div>
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>5</h1>
                        </div>
                        <h5 className="d-none d-md-flex text-center">Number of Recipes Saved</h5>
                        <h6 className="d-md-none text-center">Number of Recipes Saved</h6>
                    </div>
                </div>
                <div className="col-4 col-lg-3">
                    <div className="row justify-content-around">
                        <div className="col-6">
                            <h1 className="rounded-circle" style={statStyle}>5</h1>
                        </div><h5 className="d-none d-md-flex text-center">Number of Recipes Viewed</h5>
                        <h6 className="d-md-none text-center">Number of Recipes Viewed</h6>
                    </div>
                </div>
            </div>
            <div className="row m-2 p-3 border border-3 border-success rounded" >
                <div className="col-12">
                    <h4>Recipies Submitted</h4>
                    {/* <RecipeCards /> */}
                </div>
            </div>
        </div>
    );
}
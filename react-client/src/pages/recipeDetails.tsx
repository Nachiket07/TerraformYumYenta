import React, { useRef, useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import Container from "react-bootstrap/Container";
import CopyToClipboardButton from "../components/CopyToClipboard";
import DownloadPDF from "../components/downloadPDF";
import Feedback from "../components/feedbackCards";
import ProfileInfo from "../components/profileInfo";
import Favorite from "../components/favButton";
import { Navbar, Nav } from 'react-bootstrap';
import { Form, useLocation } from "react-router-dom";
import { getCurrentUser } from '../components/UserAPIs'
import DefaultFood from "../assets/images/default_food.jpg"
import YumYenta from "../assets/logos/YumYenta-forkandknife-light.svg"
import MyPopup from "../components/AdminRejectPopup";
import RatingWithComment from "../components/Rating";

interface Ingredient {
    name: string;
    quantity: string;
    unit: string;
}

interface RecipeDetails {
    title: string;
    meal_type: string,
    dietary_preferences: string,
    estimated_time: string;
    created_by: number;
    created_by_username: string;
    created_by_picture: string;
    created_by_creation_date: string;
    created_by_description: string;
    creation_date: string;
    ingredients: Ingredient[];
    approvalstatus: string;
    recipeid: string
    instructions: string;
    description: string;
    image: string;
    // favorite: boolean;
}

interface commentDetails {
    feedback_id: number;
    recipe_id: number;
    message: string;
    rating: string;
    user_id: number;
    user_picture: string | null;
    user_name: string;
    last_update_date: string;
}

export const RecipeDetails = () => {


    const imgstyle: React.CSSProperties = {
        // width: '100%',
        // height: 'auto',
        objectFit: 'cover' as 'cover',
        // borderRadius:'50%',
        padding: '0px',
        margin: '0px'
    };

    const pdfRef = useRef<HTMLDivElement>(null);

    const [called, giveCall] = useState(false);

    const [recipeDetails, setRecipeDetails] = useState<RecipeDetails>({
        title: "",
        meal_type: "",
        dietary_preferences: "",
        estimated_time: "",
        created_by: -1,
        created_by_username: "",
        created_by_picture: YumYenta,
        created_by_creation_date: "",
        created_by_description: "",
        creation_date: "",
        ingredients: [],
        approvalstatus: "",
        recipeid: "",
        instructions: "",
        description: "",
        image: ""
    });
    const [ingredientlist, setIngredientList] = useState<Ingredient[]>([]);
    const [instructionsList, setInstructionsList] = useState<string[]>([]);
    const [instructionsList1, setInstructionsList1] = useState<string>();
    //const { currentUser, setCurrentUser } = getUser();
    const [currentUser, setCurrentUser] = useState({ id: -1, isadmin: false, username: "" });

    const [giveFeedback, setGiveFeedback] = useState(false);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const recipe_id = searchParams.get("recipe_id") || "";

    const [comments, setComments] = useState<commentDetails[]>([]);
    const [userComment, setUserComment] = useState<commentDetails>({
        feedback_id: -1,
        recipe_id: -1,
        message: "",
        rating: "0",
        user_id: -1,
        user_picture: YumYenta,
        user_name: "Anonymous",
        last_update_date: ""
    });

    const getComments = async () => {
        if (!currentUser || !currentUser.id) return;

        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/getComments?recipe_id=${recipe_id}`
            );
            if (!response.ok) {
                throw new Error("Failed to fetch comments from getComments API!");
            }
            const data: commentDetails[] = await response.json();
            console.log(data)
            const updatedData = data.map((comment) => ({
                ...comment,
                user_picture: comment.user_picture || YumYenta,
            }));

            const existingUserComment = updatedData.find(
                (comment) => comment.user_id === currentUser.id
            );

            if (existingUserComment) {
                setUserComment(existingUserComment);
                setGiveFeedback(false);
            } else {
                const response_picture = await fetch(
                    `${import.meta.env.VITE_BACKEND_URL}/api/getuserpicture?user_id=${currentUser.id}`,
                    { credentials: "include" }
                );
                const picture = await response_picture.json();
                console.log(picture.picture_url)
                setUserComment({
                    feedback_id: -1,
                    message: "",
                    rating: "0",
                    recipe_id: Number(recipeDetails?.recipeid),
                    user_id: currentUser.id,
                    user_name: currentUser.username,
                    user_picture: picture.picture_url,
                    last_update_date: "",
                });
            }

            const otherComments = updatedData.filter(
                (comment) => comment.user_id !== currentUser.id
            );
            setComments(otherComments);
        } catch (error) {
            console.error("Error fetching comments from API", error);
        }
    };

    const [renderKey, setRenderKey] = useState(0);

    const handleDeleteFeedback = async () => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/deleteComment`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ commentId: userComment.feedback_id }),
                }
            );

            if (response.ok) {
                console.log("Feedback deleted successfully.");
            } else {
                console.error("Failed to delete feedback. Response:", await response.json());
            }
        } catch (error) {
            console.error("Error deleting feedback:", error);
        }


        setUserComment((prevComment) => ({
            ...prevComment,
            feedback_id: -1,
            message: "",
            rating: "0",
            recipe_id: Number(recipeDetails?.recipeid),
        }));

        setRenderKey((prevKey) => prevKey + 1);

        setGiveFeedback(false);
    };





    const handleAddFeedback = async (feedback: { rating: number; comment: string }) => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/addFeedback`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        recipe_id: recipeDetails?.recipeid,
                        feedback_id: userComment.feedback_id,
                        user_id: currentUser.id,
                        rating: feedback.rating,
                        comment: feedback.comment,
                    }),
                }
            );

            if (response.ok) {
                const data = await response.json();
                setUserComment((prevComment) => ({
                    ...prevComment,
                    feedback_id: data.feedback_id,
                }));
                setGiveFeedback(false);
                console.log("Feedback added successfully with updated IDs:", data);
            } else {
                console.error("Failed to add feedback. Response:", await response.json());
            }
        } catch (error) {
            console.error("Error adding feedback:", error);
        }
    };

    const recipeDataPreprocessing = async () => {
        try {
            const getResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/details?recipe_id=${recipe_id}`);
            if (!getResponse.ok) {
                throw new Error('Failed to get the Recipe');
            }
            console.log(getResponse)
            const data: RecipeDetails = await getResponse.json();
            if (recipeDetails.created_by < 0) {
                setRecipeDetails(data);
            }
            setIngredientList(data.ingredients);
            // data.instructions.includes("<li>")
            //     ? setInstructionsList1(data.instructions)
            //     : setInstructionsList(data.instructions.split("\n"));
            const numberingRegex = /^[0-9]+[.]?\s*/gm;
            var ins = data.instructions.replace(numberingRegex, "");
            const parser = new DOMParser();
            const parsedDoc = parser.parseFromString(ins, "text/html");
            parsedDoc.body.children.length > 0
                ? setInstructionsList1(ins)
                : setInstructionsList(ins.split("\n"));
            if (currentUser.id > -1) {
                const setResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/add_recently_viewed`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ recipeID: data.recipeid, user_id: currentUser.id }),
                });

                if (!setResponse.ok) {
                    const error = await setResponse.json();
                    alert(`adding recipe failed: ${error.error}`);
                }
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const fetchUserId = async () => {
        const userData = await getCurrentUser();
        setCurrentUser(userData);
        console.log(userData)
        console.log(currentUser)
    };

    const [avgRating, setAvgRating] = useState("N/A")
    const getAvgRating = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/fetch_avg_rating?recipe_id=${recipe_id}`)
            if (!response.ok) {
                //setAvgRating(response.avgRating)
                console.log("Error getting fetch_avg_rating from the server!")
            }
            else {
                const data = await response.json()
                setAvgRating(data.avgRating)
            }
        }
        catch (error) {
            console.log("Exception thrown at client side while getting fetch_avg_rating", error)
        }
    }

    useEffect(() => {
        if (!called) {
            fetchUserId();
        }
    }, [called]);

    useEffect(() => {
        recipeDataPreprocessing();
        getComments();
        giveCall(true);
    }, [currentUser])

    useEffect(() => {
        getAvgRating()
    }, [userComment])

    return (
        <>
            <div className="container">
                <div ref={pdfRef}>
                    <div className="row border border-3 border-success rounded m-1 p-1">
                        <div>
                            <Navbar expand="lg" className="bg-light m-0 p-0">
                                <Container>
                                    <Navbar.Brand className="col-lg-10 text-break"><h2 className="text-break text-wrap">{recipeDetails.title}</h2></Navbar.Brand>
                                    <Navbar.Toggle aria-controls="navbarResponsive" />
                                    <Navbar.Collapse className="col-1" id="navbarResponsive">
                                        <Nav>
                                            <CopyToClipboardButton test2Copy={window.location.href} msg={'Title copied to clipboard'} type={'TITLE'} />
                                            <DownloadPDF pdfRef={pdfRef} />
                                            <Favorite user_id={currentUser.id} recipe_id={Number(recipeDetails?.recipeid)} />
                                            <CopyToClipboardButton test2Copy={window.location.href} msg={'URL copied to clipboard'} type={'URL'} />
                                        </Nav>
                                    </Navbar.Collapse>
                                </Container>
                            </Navbar>
                        </div>
                    </div>
                    <div className="row justify-content-center m-2 p-2">
                        <div className="col-lg-6 col-12 rounded justify-content-center" style={{ backgroundColor: 'transparent' }}>
                            <div className='row' style={{ aspectRatio: '2 / 1', width: '100%' }}>
                                <img src={recipeDetails?.image || DefaultFood} alt="Recipe" className="rounded" style={imgstyle} />
                            </div>
                        </div>
                        <div className="col-lg-6 col-12 m-lg-0 mt-2 p-3 shadow rounded">
                            <h4>About the recipe:</h4>
                            <div dangerouslySetInnerHTML={{ __html: recipeDetails?.description ?? "" }} />
                        </div>
                    </div>
                    <div className="row m-1 p-1 justify-content-evenly">
                        <div className="col-lg-6 col-12 border border-3 border-success rounded">
                            <div className="m-1 p-1">
                                <h4>Ingredients:</h4>
                                <ul>
                                    {ingredientlist.map((item, index) => (
                                        <li key={index}>
                                            {item.name} {item.quantity} {item.unit}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="col-lg-3 col-6 shadow m-lg-0 mt-2 p-3 rounded">
                            <h6 className="text-break"><b>Meal Type: </b><br />{recipeDetails.meal_type}</h6>
                            <h6><b>Dietary Information: </b>{recipeDetails.dietary_preferences}</h6>
                            <h6><b>Estimated Time: </b>{recipeDetails.estimated_time}</h6>
                            <h6><b>Rating: </b>{avgRating === "N/A" ? avgRating : avgRating + "/5"}</h6>
                            <h6><b>Created By: </b>{recipeDetails?.created_by_username || "YumYenta"}</h6>
                            <h6><b>Created Date: </b>{recipeDetails?.creation_date}</h6>
                        </div>
                        <div className="col-lg-3 col-6 rounded m-lg-0 mt-2 d-flex">
                            <ProfileInfo creatorId={recipeDetails.created_by} creatorUsername={recipeDetails.created_by_username} creatorPic={recipeDetails.created_by_picture} creatorDescription={recipeDetails.created_by_description} creatorActiveSince={recipeDetails.created_by_creation_date} />
                        </div>
                    </div>
                    <div className="row border border-3 border-dark rounded m-1 p-1 justify-content-evenly">
                        <div>
                            <h4>Instructions:</h4>
                            <div dangerouslySetInnerHTML={{ __html: instructionsList1 ?? "" }} />
                            <ol>
                                {instructionsList.map((instruction, index) => (
                                    <li key={index}>{instruction}</li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
                {currentUser?.id > 0 && recipeDetails?.approvalstatus === "approved" && (
                    <div className="row border border-3 border-success rounded m-1 p-1 justify-content-evenly">
                        <div className="border-0 mx-auto">
                            <h4>Feedback</h4>
                            <div key={renderKey}>
                                {userComment.feedback_id !== -1 ? (
                                    <RatingWithComment
                                        totalStars={5}
                                        feedbackId={userComment.feedback_id}
                                        initialRating={parseInt(userComment.rating)}
                                        initialComment={userComment.message}
                                        userPicture={userComment.user_picture || undefined}
                                        userName={userComment.user_name || "Anonymous1"}
                                        onFeedbackSubmit={handleAddFeedback}
                                        onFeedbackDelete={handleDeleteFeedback}
                                    />
                                ) : giveFeedback ? (
                                    <RatingWithComment
                                        totalStars={5}
                                        feedbackId={-1}
                                        initialRating={0}
                                        initialComment=""
                                        userPicture={userComment.user_picture || undefined}
                                        userName={userComment.user_name}
                                        onFeedbackSubmit={handleAddFeedback}
                                        onFeedbackDelete={() => setGiveFeedback(false)}
                                    />
                                ) : (
                                    <button
                                        className="border-0 mx-auto"
                                        onClick={() => setGiveFeedback(true)}
                                    >
                                        <h5>
                                            <i className="bi bi-chat-right-text"></i> Give feedback
                                        </h5>
                                    </button>
                                )}
                            </div>

                        </div>
                        <div className="border-0 mx-auto">
                            <Feedback
                                feedbackData={comments.map((comment) => ({
                                    feedback_id: comment.feedback_id,
                                    user_name: comment.user_name,
                                    user_picture:
                                        comment.user_picture || "../src/assets/images/no-image.jpg",
                                    message: comment.message,
                                    date: comment.last_update_date,//new Date().toLocaleDateString(),
                                    rating: parseInt(comment.rating),
                                }))}
                            />
                        </div>
                    </div>
                )}
                {currentUser.id > 0 && currentUser.isadmin && recipeDetails?.approvalstatus == "Pending" && <div className="row border m-1 p-1 justify-content-evenly">
                    <MyPopup recipeId={recipeDetails?.recipeid} userId={currentUser.id} />
                </div>}

            </div>
        </>
    );
};

import React, { useRef, useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import Container from "react-bootstrap/Container";
import RatingWithComment from "../components/Rating";
import CopyToClipboardButton from "../components/CopyToClipboard";
import DownloadPDF from "../components/downloadPDF";
import Feedback from "../components/feedbackCards";
import ProfileInfo from "../components/profileInfo";
import Favorite from "../components/favButton";
import { Navbar, Nav } from 'react-bootstrap';
import { Form, useLocation } from "react-router-dom";

import { getUser } from "../components/UserContext"; // Import the context
import MyPopup from "../components/AdminRejectPopup";
// Define types for recipe details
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
    created_by: string;
    creation_date: string;
    ingredients: Ingredient[];
    approvalstatus: string;
    recipeid: string;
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

    const [giveFeedback, setGiveFeedback] = useState(false);
    const handleFeedbackSubmit = (feedback: { rating: number; comment: string }) => {
        console.log("Submitted Feedback:", feedback);
    };

    const buttonStyle: React.CSSProperties = {
        backgroundColor: 'transparent',
        color: '#4F5c56',
        margin: '5px'
    };

    const handleButtonClick = (button: string) => {
        console.log(`Button ${button} clicked`);
    };

    const [recipeDetails, setRecipeDetails] = useState<RecipeDetails>({
        title: "",
        estimated_time: "",
        created_by: "",
        creation_date: "",
        ingredients: [],
        approvalstatus: "",
        recipeid: "",
        instructions: ""
    });
    const [called, giveCall] = useState(false);
    const [ingredientlist, setIngredientList] = useState<Ingredient[]>([]);
    const [instructionsList, setInstructionsList] = useState<string[]>([]);
    const [instructionsList1, setInstructionsList1] = useState<string>();
    const { currentUser, setCurrentUser } = getUser();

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
        user_picture: "../src/assets/images/no-image.jpg",
        user_name: "Anonymous",
        last_update_date: ""
    });

    const { currentUser } = getUser(); // Assuming `currentUser` provides user details

    const getComments = async () => {
        if (!currentUser || !currentUser.id) return; // Ensure `currentUser` is loaded

        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/getComments?title=${title}`
            );
            if (!response.ok) {
                throw new Error("Failed to fetch comments from getComments API!");
            }
            const data: commentDetails[] = await response.json();
            console.log(data)
            const updatedData = data.map((comment) => ({
                ...comment,
                user_picture: comment.user_picture || "../src/assets/images/no-image.jpg",
            }));

            const existingUserComment = updatedData.find(
                (comment) => comment.user_id === currentUser.id
            );

            if (existingUserComment) {
                setUserComment(existingUserComment);
                setGiveFeedback(false);
            } else {
                const response_picture = await fetch(
                    `${import.meta.env.VITE_BACKEND_URL}/api/getuserpicture`,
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

    const [renderKey, setRenderKey] = useState(0); // Key for forced re-render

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

        // Reset the userComment state
        setUserComment((prevComment) => ({
            ...prevComment,
            feedback_id: -1,
            message: "",
            rating: "0",
            recipe_id: Number(recipeDetails?.recipeid),
        }));

        // Force a re-render by updating the key
        setRenderKey((prevKey) => prevKey + 1);

        // Show "Give Feedback" button
        setGiveFeedback(true);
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
                    //recipe_id: data.recipe_id, // Set the recipe_id from the response
                    feedback_id: data.feedback_id, // Set the feedback_id from the response
                }));
                setGiveFeedback(false); // Hide the "Give Feedback" button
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
            console.log(response)
            const data: RecipeDetails = await response.json();
            setRecipeDetails(data);
            setIngredientList(data.ingredients);
            if (data.instructions.includes("<li>")) {
                setInstructionsList1(data.instructions)
            }
            else {
                setInstructionsList(data.instructions.split("\n"));
            }
            console.log('Response from API:', data);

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

    // const [isFavorited, setIsFavorited] = useState(false);
    // const callIsSaved = async (uid: number , rid: number) => {
    //     try {
    //         const payload = {
    //             user_id: uid,
    //             recipe_id: rid,
    //         };
    //         console.log(uid)
    //         console.log(rid)
    //         const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/isSaved`,{
    //             method: 'POST',
    //             headers: {
    //                 "Content-Type": "application/json",
    //             },
    //             body: JSON.stringify(payload),
    //         });
    //         // console.log(response)
    //         if (!response.ok) {
    //             throw new Error('Failed to get the Recipes');
    //         }
    //         console.log(response)
    //         const data: {"isFavorite": boolean} = await response.json();
    //         console.log(data.isFavorite)
    //         setIsFavorited(data.isFavorite)
    //     } catch (error) {
    //         console.error('Error:', error);
    //     }
    // }

    // const [isFavorited, setIsFavorited] = useState(false);
    // const callIsSaved = async (uid: number , rid: number) => {
    //     try {
    //         const payload = {
    //             user_id: uid,
    //             recipe_id: rid,
    //         };
    //         console.log(uid)
    //         console.log(rid)
    //         const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/isSaved`,{
    //             method: 'POST',
    //             headers: {
    //                 "Content-Type": "application/json",
    //             },
    //             body: JSON.stringify(payload),
    //         });
    //         // console.log(response)
    //         if (!response.ok) {
    //             throw new Error('Failed to get the Recipes');
    //         }
    //         console.log(response)
    //         const data: {"isFavorite": boolean} = await response.json();
    //         console.log(data.isFavorite)
    //         setIsFavorited(data.isFavorite)
    //     } catch (error) {
    //         console.error('Error:', error);
    //     }
    // }

    const setAsRecentlyViewed = async () => {
        try {

        } catch (error) {
            console.error("Error during signup:", error);
            alert("An error occurred. Please try again.");
        }
    };
    useEffect(() => {
        if (!called) {
            recipeDataPreprocessing();
            getComments();
            // callIsSaved(12, 11)
            giveCall(true);
        }
    }, [called]);

    return (
        <>
            <div className="container shadow p-1">
                <div ref={pdfRef}>
                    <div className="row m-1 p-1 rounded shadow">
                        <div>
                            <Navbar expand="lg" className="bg-light m-0 p-0">
                                <Container>
                                    <Navbar.Brand className="col-lg-10 text-break"><h2 className="text-break">{recipeDetails?.title}</h2></Navbar.Brand>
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
                    <div className="row justify-content-evenly m-2 p-2">
                        <div className="col-6 rounded justify-content-center" style={{ backgroundColor: 'transparent' }}>
                            <div className='row' style={{ aspectRatio: '2 / 1', width: '100%' }}>
                                <img src={recipeDetails?.image} alt="Recipe" className="rounded" style={imgstyle} />
                            </div>
                        </div>
                        <div className="col-6 p-3 shadow rounded">
                            <h4>About the recipe:</h4>
                            <div dangerouslySetInnerHTML={{ __html: recipeDetails?.description ?? "" }} />
                        </div>
                    </div>
                    <div className="row m-1 p-1 justify-content-start">
                        <div className="col-lg-6 col-12">
                            <div className="border border-3 border-success rounded p-2">
                                <h4>Ingredients:</h4>
                                <ul>
                                    {ingredientlist.map((item, index) => (
                                        <li key={index}>{item.name} {item.quantity} {item.unit}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="col-3 shadow p-3 rounded">
                            <h6 className="text-break"><b>Meal Type: </b><br />{recipeDetails?.meal_type}</h6>
                            <h6><b>Dietary Information: </b>{recipeDetails?.dietary_preferences}</h6>
                            <h6><b>Estimated Time: </b>{recipeDetails?.estimated_time}</h6>
                            <h6><b>Rating: </b>5/5</h6>
                            <h6><b>Created By: </b>{recipeDetails?.created_by}</h6>
                            <h6><b>Created Date: </b>{recipeDetails?.creation_date}</h6>
                        </div>
                        <div className="col-3 border-0 mx-auto d-none d-lg-inline">
                            <ProfileInfo />
                        </div>
                    </div>
                    <div className="row border border-3 border-dark rounded m-3 p-2 justify-content-evenly">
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
                    <div className="row border m-1 p-1 justify-content-evenly">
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
}   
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
    estimated_time: string;
    created_by: string;
    creation_date: string;
    ingredients: Ingredient[];
    approvalstatus: string;
    recipeid: string
    instructions: string;
}

export const RecipeDetails = () => {

    const imgstyle: React.CSSProperties = {
        width: '100%',
        height: 'auto',
        objectFit: 'cover' as 'cover'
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

    const recipeDataPreprocessing = async () => {
        try {
            const getResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/details?recipe_id=${recipe_id}`);
            if (!getResponse.ok) {
                throw new Error('Failed to get the Recipe');
            }

            const data: RecipeDetails = await getResponse.json();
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
            giveCall(true);
        }
    }, [called]);

    return (
        <>
            <div className="container">
                <div ref={pdfRef}>
                    <div className="row border m-1 p-1">
                        <div>
                            <Navbar expand="lg" className="bg-light m-0 p-0">
                                <Container>
                                    <Navbar.Brand className="col-lg-10 text-break">{recipeDetails?.title}</Navbar.Brand>
                                    <Navbar.Toggle aria-controls="navbarResponsive" />
                                    <Navbar.Collapse className="col-1" id="navbarResponsive">
                                        <Nav>
                                            <DownloadPDF pdfRef={pdfRef} />
                                            <Favorite />
                                            <CopyToClipboardButton test2Copy={window.location.href} msg={'URL copied to clipboard'} type={'URL'} />
                                        </Nav>
                                    </Navbar.Collapse>
                                </Container>
                            </Navbar>
                        </div>
                    </div>
                    <div className="row border m-1 p-1 justify-content-evenly">
                        <div className="col-8 border justify-content-center">
                            <img src="../src/assets/images/images.jpg" alt="Recipe" className="rounded" style={imgstyle} />
                        </div>
                        <div className="col-3 border-0 p-2 m-2">
                            <h6><b>Estimated Time: </b>{recipeDetails?.estimated_time}</h6>
                            <h6><b>Rating: </b>5/5</h6>
                            <h6><b>Created By: </b>{recipeDetails?.created_by}</h6>
                            <h6><b>Created Date: </b>{recipeDetails?.creation_date}</h6>
                        </div>
                    </div>
                    <div className="row border m-1 p-1 justify-content-start">
                        <div className="col-lg-9 col-12 mx-auto">
                            <div className="border m-1 p-1">
                                <h4>Ingredients:</h4>
                                <ul>
                                    {ingredientlist.map((item, index) => (
                                        <li key={index}>{item.name} {item.quantity} {item.unit}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="col-3 border-0 mx-auto d-none d-lg-inline">
                            <ProfileInfo />
                        </div>
                    </div>
                    <div className="row border m-1 p-1 justify-content-evenly">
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
                {currentUser.id > 0 && recipeDetails?.approvalstatus == "approved" && <div className="row border m-1 p-1 justify-content-evenly">
                    <div className="border-0 mx-auto">
                        <h4>Feedback</h4>
                        {!giveFeedback && <button className="border-0 mx-auto" style={buttonStyle} onClick={() => setGiveFeedback(true)}>
                            <h5><i className="bi bi-chat-right-text"></i> Give feedback</h5>
                        </button>}
                        {giveFeedback && <RatingWithComment totalStars={5} initialRating={0} onFeedbackSubmit={handleFeedbackSubmit} />}
                        {giveFeedback && <button className='border-0' style={buttonStyle} onClick={() => setGiveFeedback(false)}>
                            <h5><i className="bi bi-trash3"></i>Delete</h5>
                        </button>}
                    </div>
                    <div className="border-0 mx-auto">
                        <Feedback />
                    </div>
                </div>}
                {currentUser.id > 0 && currentUser.isadmin && recipeDetails?.approvalstatus == "Pending" && <div className="row border m-1 p-1 justify-content-evenly">
                    <MyPopup recipeId={recipeDetails?.recipeid} userId={currentUser.id} />
                </div>}
            </div>
        </>
    );
}   
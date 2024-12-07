import React, { useRef, useState, useEffect } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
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
    dietary_preferences :string,
    estimated_time: string;
    created_by: string;
    creation_date: string;
    ingredients: Ingredient[];
    approvalstatus: string;
    recipeid: string;
    instructions: string;
    description:string;
    image: string;
    // favorite: boolean;
}

export default function RecipeDetails() {

    const imgstyle: React.CSSProperties = {
        // width: '100%',
        // height: 'auto',
        objectFit: 'cover' as 'cover',
        // borderRadius:'50%',
        padding:'0px',
        margin:'0px'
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

    const [recipeDetails, setRecipeDetails] = useState<RecipeDetails | null>(null);
    const [called, giveCall] = useState(false);
    const [ingredientlist, setIngredientList] = useState<Ingredient[]>([]);
    const [instructionsList, setInstructionsList] = useState<string[]>([]);
    const [instructionsList1, setInstructionsList1] = useState<string>();

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const title = searchParams.get("title") || ""; // Ensure `title` is a string, even if null
    
    const sendIngredients = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/details?title=${title}`);
            if (!response.ok) {
                throw new Error('Failed to get the Recipe');
            }
            console.log(response)
            const data: RecipeDetails = await response.json();
            setRecipeDetails(data);
            setIngredientList(data.ingredients);
            if(data.instructions.includes("<li>")){
                setInstructionsList1(data.instructions)
            }
            else {
                setInstructionsList(data.instructions.split("\n"));
            }
                console.log('Response from API:', data);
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

    useEffect(() => {
        if (!called) {
            sendIngredients();
            // callIsSaved(12, 11)
            giveCall(true);
        }
    }, [called]);

    const { currentUser, setCurrentUser } = getUser();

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
                                            <Favorite user_id={currentUser.id} recipe_id={Number(recipeDetails?.recipeid)}/>
                                            <CopyToClipboardButton test2Copy={window.location.href} msg={'URL copied to clipboard'} type={'URL'} />
                                        </Nav>
                                    </Navbar.Collapse>
                                </Container>
                            </Navbar>
                        </div>
                    </div>
                    <div className="row justify-content-evenly m-2 p-2">
                        <div className="col-6 rounded justify-content-center" style={{backgroundColor:'transparent'}}>
                            <div className='row' style={{ aspectRatio: '2 / 1', width: '100%'}}>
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
                {currentUser.id > 0 && recipeDetails?.approvalstatus == "approved" && 
                <div className="row border border-3 border-success rounded m-3 p-1 justify-content-evenly">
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
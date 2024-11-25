<<<<<<< HEAD
import React, { useRef } from "react";
=======
import React, { useRef, useState, useEffect } from "react";
>>>>>>> remotes/origin/release/Iteration-2
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "bootstrap-icons/font/bootstrap-icons.css";
import Container from "react-bootstrap/Container";
<<<<<<< HEAD
import { useState } from "react";
=======
>>>>>>> remotes/origin/release/Iteration-2
import RatingWithComment from "../components/Rating";
import CopyToClipboardButton from "../components/CopyToClipboard";
import DownloadPDF from "../components/downloadPDF";
import Feedback from "../components/feedbackCards";
import ProfileInfo from "../components/profileInfo";
import Favorite from "../components/favButton";
<<<<<<< HEAD
import { Navbar, Nav, Button } from 'react-bootstrap';
import { useParams } from 'react-router-dom';


export default function RecipeDetails() {

    const { userid } = useParams();

    // fixed image size
    const imgstyle = {
        width: '100%',   // Fixed width
        height: 'auto',  // Fixed height
        objectFit: 'cover'
    };

    // to vertically aline elements to last -- not working
    const paragraphStyle = {
        position: 'absolute'
        // bottom: 0, // Align to the bottom
        // left: 0, // Align to the left
        // right: 0, // Align to the right
        // margin: 0, // Reset margin
    };

    // to pdf
    const pdfRef = useRef<HTMLDivElement>(null);
    
    // give feedback
    const [giveFeedback, setGiveFeedback] = useState(false);
    const handleFeedbackSubmit = (feedback: any) => {
        console.log("Submitted Feedback:", feedback);
    };
    const buttonStyle = {
        backgroundColor : 'transparent',
        color : '#4F5c56',
        // borderRadius : '4px',
        margin : '5px'
    }
    
    // responsive buttons
    const handleButtonClick = (button) => {
        console.log(`Button ${button} clicked`);
      };
    


return (
    <>
    <div className="container">
        <div ref={pdfRef}>
        <div className="row border m-1 p-1">
            {/* <h3 className="col-10 p-2 text-break">The Recipe title</h3> 66 characters limit */}
            <div>
                <Navbar expand="lg" className="bg-light m-0 p-0">
                    <Container>
                    <Navbar.Brand className="col-lg-10 text-break">The Recipe Title
                    <p>Current User ID: {userid}</p>
                    </Navbar.Brand>
                        {/* Toggle button for collapse (hamburger icon) */}
                        <Navbar.Toggle aria-controls="navbarResponsive" />

                        {/* Collapsible content */}
                        <Navbar.Collapse className="col-1" id="navbarResponsive">
                            <Nav className="">
                                {/* Copy title */}
                                <CopyToClipboardButton test2Copy = {'the recipe'} msg = {'Copied!'} type = {'TITLE'} />
                                {/* Download button */}
                                <DownloadPDF pdfRef = {pdfRef}/>
                                {/* Favorite button */}
                                <Favorite />
                                {/* share button */}
                                <CopyToClipboardButton test2Copy = {window.location.href} msg = {'URL copied to clipboard'} type = {'URL'} />
                            </Nav>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>
            </div>
        </div>
        <div className="row border m-1 p-1 justify-content-evenly">
            <div className="col-8 border justify-content-center">
                <img src="../src/assets/images/images.jpg" alt="no image" className="rounded" style={imgstyle}/>
            </div>
            <div className="col-3 border p-1">
                <p>meal type</p>
                <p>cuisine</p>
                <p>dietary info</p>
                <p>estimated time</p>
                <p>rating</p>
                <p>created by</p>
                <p>creation date</p>
            </div>
        </div>
        <div className="row border m-1 p-1 justify-content-start">
            <div className="col-lg-9 col-12 mx-auto">
                <div className="border m-1 p-1">description</div>
                <div className="border m-1 p-1">ingredients</div>
            </div>
        <div className="col-3 border-0 mx-auto d-none d-lg-inline">
            <ProfileInfo />
        </div>
        </div>
        <div className="row border m-1 p-1 justify-content-evenly">
            <div>instructions</div>
        </div>
        </div>
        <div className="row border m-1 p-1 justify-content-evenly">
            <div className="border-0 mx-auto">
                <h4>Feedback</h4>
                {!giveFeedback && <button className="border-0 mx-auto" style = {buttonStyle} onClick={() => setGiveFeedback(true)}>
                                        <h5><i className="bi bi-chat-right-text"></i> Give feedback</h5>
                                    </button>}
                {giveFeedback && <RatingWithComment totalStars={5} initialRating={0} onFeedbackSubmit={handleFeedbackSubmit}/>}
                {giveFeedback && <button className='border-0' style = {buttonStyle} onClick={() => setGiveFeedback(false)}>
                                        <h5><i className="bi bi-trash3"></i>Delete</h5>
                                    </button>}
            </div>
            <div className="border-0 mx-auto">
                <Feedback />
            </div>
        </div>
    </div>
    </>
);
=======
import { Navbar, Nav } from 'react-bootstrap';
import { useLocation } from "react-router-dom";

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
    instructions: string;
}

export default function RecipeDetails() {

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

    const [recipeDetails, setRecipeDetails] = useState<RecipeDetails | null>(null);
    const [called, giveCall] = useState(false);
    const [ingredientlist, setIngredientList] = useState<Ingredient[]>([]);
    const [instructionsList, setInstructionsList] = useState<string[]>([]);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const title = searchParams.get("title") || ""; // Ensure `title` is a string, even if null

    const sendIngredients = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/details?title=${title}`);
            if (!response.ok) {
                throw new Error('Failed to get the Recipe');
            }

            const data: RecipeDetails = await response.json();
            setRecipeDetails(data);
            setIngredientList(data.ingredients);
            setInstructionsList(data.instructions.split("\n"));
            console.log('Response from API:', data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        if (!called) {
            sendIngredients();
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
                            <ol>
                                {instructionsList.map((instruction, index) => (
                                    <li key={index}>{instruction}</li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
                <div className="row border m-1 p-1 justify-content-evenly">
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
                </div>
            </div>
        </>
    );
>>>>>>> remotes/origin/release/Iteration-2
}

import React, { useRef, useState, useEffect } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import Container from "react-bootstrap/Container";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import CopyToClipboardButton from "../components/CopyToClipboard";
import DownloadPDF from "../components/downloadPDF";
import Feedback from "../components/feedbackCards";
import ProfileInfo from "../components/profileInfo";
import Favorite from "../components/favButton";
import { useLocation } from "react-router-dom";
import { getUser } from "../components/UserContext";
import MyPopup from "../components/AdminRejectPopup";

interface Ingredient {
    name: string;
    quantity: string;
    unit: string;
}

interface RecipeDetails {
    title: string;
    estimated_time: string;
    created_by: number;
    created_by_username: string;
    creation_date: string;
    ingredients: Ingredient[];
    approvalstatus: string;
    recipeid: string;
    instructions: string;
}

export const RecipeDetails = () => {
    const pdfRef = useRef<HTMLDivElement>(null);

    const [recipeDetails, setRecipeDetails] = useState<RecipeDetails>({
        title: "",
        estimated_time: "",
        created_by: -1,
        created_by_username: "",
        creation_date: "",
        ingredients: [],
        approvalstatus: "",
        recipeid: "",
        instructions: ""
    });
    const [ingredientlist, setIngredientList] = useState<Ingredient[]>([]);
    const [instructionsList, setInstructionsList] = useState<string[]>([]);
    const [instructionsList1, setInstructionsList1] = useState<string>();
    const { currentUser } = getUser();

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const recipe_id = searchParams.get("recipe_id") || "";

    const recipeDataPreprocessing = async () => {
        try {
            const getResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/details?recipe_id=${recipe_id}`);
            if (!getResponse.ok) throw new Error('Failed to get the Recipe');

            const data: RecipeDetails = await getResponse.json();
            setRecipeDetails(data);
            setIngredientList(data.ingredients);
            data.instructions.includes("<li>")
                ? setInstructionsList1(data.instructions)
                : setInstructionsList(data.instructions.split("\n"));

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

    useEffect(() => {
        recipeDataPreprocessing();
    }, []);

    return (
        <Container className="my-4">
            <div ref={pdfRef}>
                <Navbar expand="lg" className="bg-light rounded mb-4 shadow-sm">
                    <Container>
                        <Navbar.Brand className="fs-4 fw-bold text-break">{recipeDetails?.title}</Navbar.Brand>
                        <Navbar.Toggle aria-controls="navbarResponsive" />
                        <Navbar.Collapse id="navbarResponsive">
                            <Nav>
                                <DownloadPDF pdfRef={pdfRef} />
                                <Favorite />
                                <CopyToClipboardButton
                                    test2Copy={window.location.href}
                                    msg="URL copied to clipboard"
                                    type="URL"
                                />
                            </Nav>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>

                <Row className="g-4">
                    <Col lg={8} sm={12}>
                        <Card className="shadow-sm">
                            <Card.Img
                                variant="top"
                                src="../src/assets/images/images.jpg"
                                alt="Recipe"
                                className="rounded"
                                style={{ objectFit: "cover", maxHeight: "400px" }}
                            />
                        </Card>
                    </Col>

                    <Col lg={4} sm={12}>
                        <Card className="shadow-sm p-3">
                            <Card.Body>
                                <Card.Title className="fs-5 fw-bold">Recipe Details</Card.Title>
                                <Card.Text><b>Estimated Time:</b> {recipeDetails?.estimated_time}</Card.Text>
                                <Card.Text><b>Rating:</b> 5/5</Card.Text>
                                <Card.Text><b>Created By:</b> {recipeDetails?.created_by_username || "YumYenta"}</Card.Text>
                                <Card.Text><b>Created Date:</b> {recipeDetails?.creation_date}</Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                <Row className="g-4 mt-4">
                    <Col lg={8} sm={12}>
                        <Card className="shadow-sm p-3">
                            <Card.Body>
                                <Card.Title className="fs-5 fw-bold">Ingredients</Card.Title>
                                <ul>
                                    {ingredientlist.map((item, index) => (
                                        <li key={index}>
                                            {item.name} {item.quantity} {item.unit}
                                        </li>
                                    ))}
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col lg={4} sm={12}>
                        <ProfileInfo creatorId={recipeDetails.created_by} />
                    </Col>
                </Row>

                <Row className="g-4 mt-4">
                    <Col>
                        <Card className="shadow-sm p-3">
                            <Card.Body>
                                <Card.Title className="fs-5 fw-bold">Instructions</Card.Title>
                                <div dangerouslySetInnerHTML={{ __html: instructionsList1 ?? "" }} />
                                <ol>
                                    {instructionsList.map((instruction, index) => (
                                        <li key={index}>{instruction}</li>
                                    ))}
                                </ol>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {currentUser.id > 0 && recipeDetails?.approvalstatus === "approved" && (
                    <Row className="g-4 mt-4">
                        <Col>
                            <Card className="shadow-sm p-3">
                                <Card.Body>
                                    <Card.Title className="fs-5 fw-bold">Feedback</Card.Title>
                                    <Row className="g-2">
                                        <Feedback />
                                    </Row>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                )}

                {currentUser.id > 0 && currentUser.isadmin && recipeDetails?.approvalstatus === "Pending" && (
                    <Row className="g-4 mt-4">
                        <Col>
                            <MyPopup recipeId={recipeDetails?.recipeid} userId={currentUser.id} />
                        </Col>
                    </Row>
                )}
            </div>
        </Container>
    );
};

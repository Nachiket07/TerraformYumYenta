import CreatableSelect from 'react-select/creatable';
import CreatableAsyncSelect from 'react-select/async-creatable';
import React, { useState, useEffect, useRef } from 'react';
import { MultiValue } from 'react-select';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { FaTrash, FaPlus } from 'react-icons/fa';
import { getCurrentUser } from './UserAPIs'

interface Ingredient {
    name: OptionType | null;
    quantity: number;
    unit: OptionType | null;
}

interface OptionType {
    label: string;
    value: string;
}

export const CreateNewRecipe: React.FC = () => {
    const [recipeName, setRecipeName] = useState('');
    const [recipePreferences, setRecipePreferences] = useState<OptionType[]>([]);
    const [recipeImage, setRecipeImage] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [estimatedTime, setEstimatedTime] = useState(0);
    const [servings, setServings] = useState(0);
    const [creatingUser, setCreatingUser] = useState(-1);
    const [description, setDescription] = useState('');
    const [instructions, setInstructions] = useState('');
    const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: null, quantity: 0, unit: null }]);
    const [allPreferences, setAllPreferences] = useState<OptionType[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);



    const fetchPreferences = async () => {
        try {
            const preferencesResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/getpreferences`);
            const preferencesData = await preferencesResponse.json();
            setAllPreferences(preferencesData.map((pref: { id: string, name: string }) => ({
                label: pref.name,
                value: pref.id,
            })));
        } catch (error) {
            console.error('Error fetching preferences:', error);
        }
    };

    const fetchUserId = async () => {
        const userData = await getCurrentUser();
        setCreatingUser(userData.id);
    };

    useEffect(() => {
        fetchPreferences();
        fetchUserId();

    }, []);

    // Load options dynamically for ingredient names
    const loadIngredientNames = async (inputValue: string) => {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/getingredients?query=${inputValue}`);
        const data = await response.json();
        return data.map((ingredient: { id: string, name: string }) => ({
            label: ingredient.name,
            value: ingredient.id,
        }));
    };

    // Load options dynamically for units
    const loadUnits = async (inputValue: string) => {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/getunits?query=${inputValue}`);
        const data = await response.json();
        return data.map((unit: { id: string, name: string }) => ({
            label: unit.name,
            value: unit.id,
        }));
    };

    const handlePreferenceChange = (selected: MultiValue<OptionType>) => {
        setRecipePreferences(selected as OptionType[]);
    };

    const handleNewPreference = (inputValue: string) => {
        const newOption = { label: inputValue, value: inputValue };
        setAllPreferences((prev) => [...prev, newOption]);
        setRecipePreferences((prev) => [...prev, newOption]);
    };

    const handleUnitChange = (index: number, selected: OptionType | null) => {
        const updatedIngredients = [...ingredients];
        updatedIngredients[index].unit = selected; // Store as { label, value }
        setIngredients(updatedIngredients);
    };

    const handleIngredientNameChange = (index: number, selected: OptionType | null) => {
        const updatedIngredients = [...ingredients];
        updatedIngredients[index].name = selected; // Store as { label, value }
        setIngredients(updatedIngredients);
    };

    const handleIngredientQuantityChange = (index: number, value: string) => {
        const updatedIngredients = [...ingredients];
        updatedIngredients[index].quantity = Number(value);
        setIngredients(updatedIngredients);
    };

    const handleAddIngredient = () => {
        setIngredients([...ingredients, { name: null, quantity: 0, unit: null }]);
    };

    const handleRemoveIngredient = (index: number) => {
        setIngredients(ingredients.filter((_, i) => i !== index));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setRecipeImage(e.target.files[0]);
        }
    };

    const clearImage = () => {
        setRecipeImage(null);
        setImageUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const onFileUpload = async () => {
        if (!recipeImage) return true;

        const clientId = "8b17c3300cb637f";
        const auth = "Client-ID " + clientId;

        const formData = new FormData();
        formData.append("image", recipeImage);

        try {
            const response = await fetch("https://api.imgur.com/3/image", {
                method: "POST",
                headers: {
                    Authorization: auth,
                },
                body: formData,
            });
            const data = await response.json();
            if (data.success) {
                setImageUrl(data.data.link);
                return true;
            } else {
                console.error("Failed to upload image:", data);
                alert("Failed to upload image. Please try again.");
                return false;
            }
        } catch (error) {
            console.error("Error uploading image:", error);
            alert("An error occurred during image upload.");
            return false;
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (recipeImage) {
            const uploadStatus = await onFileUpload();
            if (uploadStatus == false) {
                return;
            }
        }


        const recipeData = {
            title: recipeName,
            image: imageUrl,
            estimated_time: estimatedTime,
            description: description,
            instructions: instructions,
            servings: servings,
            ingredients_data: ingredients.map((ingredient) => {
                const container = []
                container[0] = ingredient.name?.label;
                container[1] = ingredient.unit?.label;
                container[2] = ingredient.quantity;

                return container;
            }),
            dietary_info: recipePreferences.map((pref) => pref.label),
            created_by: creatingUser
        };

        try {

            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/submitrecipe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(recipeData),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Recipe submitted successfully!');
                window.location.reload();
            }
            else {
                alert(data['message']);
            }
        }
        catch (error) {
            alert('An error occurred. Please try again later.');
        }
    };


    return (
        <Form className="mx-auto w-75" onSubmit={handleSubmit}>
            <h3>Recipe Overview</h3>
            <Form.Group className="mb-3" controlId="formRecipeName">
                <Form.Label>Recipe Name</Form.Label>
                <Form.Control
                    className="bg-white"
                    size="lg"
                    type="text"
                    placeholder="Enter Recipe Name"
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    required
                />
            </Form.Group>
            <Form.Group className="mb-3" controlId="formRecipeDescription">
                <Form.Label>Recipe Description</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={4}
                    placeholder="Provide a description of the recipe being submitted..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-white"
                    required
                />
            </Form.Group>
            <Form.Group className="mb-3" controlId="formRecipePreferences">
                <Form.Label>Dietary Restrictions/Preferences</Form.Label>
                <CreatableSelect
                    isMulti
                    options={allPreferences}
                    value={recipePreferences}
                    onChange={handlePreferenceChange}
                    onCreateOption={handleNewPreference}
                    placeholder="Select or add preferences"
                />
            </Form.Group>
            <Form.Group controlId="formFile" className="mb-3">
                <Form.Label>Picture of Recipe (optional)</Form.Label>
                <Form.Control type="file" onChange={handleImageChange} className="bg-white" ref={fileInputRef} />
                {recipeImage && (
                    <div className="mt-3">
                        <Button variant="outline-danger" size="sm" onClick={clearImage}>
                            Clear Image
                        </Button>
                    </div>
                )}
            </Form.Group>
            <Row className='mb-3'>
                <Form.Group as={Col} xs={12} md={6} className="mb-3" controlId="formRecipeEstimatedTime">
                    <Form.Label>Estimated Time (minutes)</Form.Label>
                    <Form.Control
                        type="number"
                        placeholder=""
                        value={estimatedTime}
                        onChange={(e) => setEstimatedTime(Number(e.target.value))}
                        onWheel={event => event.currentTarget.blur()}
                        className="bg-white"
                        min="0"
                        required
                    />
                </Form.Group>
                <Form.Group as={Col} xs={12} md={6} className="mb-3" controlId="formRecipeEstimatedServings">
                    <Form.Label>Number of Servings</Form.Label>
                    <Form.Control
                        type="number"
                        placeholder=""
                        value={servings}
                        onChange={(e) => setServings(Number(e.target.value))}
                        onWheel={event => event.currentTarget.blur()}
                        className="bg-white"
                        min="0"
                        required
                    />
                </Form.Group>
            </Row>
            <h3>Instructions</h3>
            <Form.Group className="mb-3" controlId="formRecipeInstructions">
                <Form.Control
                    as="textarea"
                    rows={6}
                    placeholder="Provide step-by-step instructions..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="bg-white"
                    required
                />
            </Form.Group>
            <h3>Ingredients</h3>
            <Row className="text-center">
                <Col xs={12} md={4}>Ingredient</Col>
                <Col xs={6} md={3}>Quantity</Col>
                <Col xs={6} md={4}>Quantity Unit</Col>
                <Col xs="auto" className="d-flex align-items-center mb-1 invisible">
                    <span>
                        <FaTrash />
                    </span>
                </Col>
            </Row>
            {ingredients.map((ingredient, index) => (
                <Row key={index} className="mb-1 align-items-center text-center text-md-start">
                    <Col xs={12} md={4}>
                        <CreatableAsyncSelect
                            cacheOptions
                            loadOptions={loadIngredientNames}
                            defaultOptions
                            value={ingredient.name} // Display name as { label, value }
                            onChange={(selected) => handleIngredientNameChange(index, selected)}
                            placeholder="Add ingredient"
                            className="text-nowrap"
                        />
                    </Col>
                    <Col xs={6} md={3}>
                        <Form.Control
                            type="number"
                            placeholder="Quantity"
                            value={ingredient.quantity}
                            onChange={(e) => handleIngredientQuantityChange(index, e.target.value)}
                            onWheel={event => event.currentTarget.blur()}
                            className="bg-white"
                            min="0"
                        />
                    </Col>
                    <Col xs={6} md={4}>
                        <CreatableAsyncSelect
                            cacheOptions
                            loadOptions={loadUnits}
                            defaultOptions
                            value={ingredient.unit} // Display unit as { label, value }
                            onChange={(selected) => handleUnitChange(index, selected)}
                            placeholder="Add unit"
                            className="text-nowrap"
                        />
                    </Col>
                    <Col xs="auto" className="d-flex align-items-center mb-1">
                        <span
                            className="text-danger"
                            onClick={() => handleRemoveIngredient(index)}
                            style={{ cursor: 'pointer', color: 'red' }}
                            title="Delete this ingredient"
                        >
                            <FaTrash />
                        </span>
                    </Col>
                </Row>
            ))}

            <div className="d-flex justify-content-center mt-3 btn-lg">
                <span
                    className="text-success"
                    onClick={handleAddIngredient}
                    style={{ cursor: 'pointer', color: 'green', fontSize: '1.5em' }}
                    title="Add a new ingredient"
                >
                    <FaPlus />
                </span>
            </div>
            <div className="d-flex justify-content-center my-4">
                <Button className="bg-primary text-light" type="submit" variant="primary">Submit Recipe</Button>
            </div>
        </Form>
    );
};

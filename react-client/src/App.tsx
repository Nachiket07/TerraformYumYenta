import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './custom.scss';
import { NavBar } from "./components/NavBar";
import { Signin } from "./pages/signin";
import { Instructions } from "./pages/instructions";
import { Home } from "./pages/home";
import { About } from "./pages/about";
import { CreateRecipe } from "./pages/CreateRecipe";
import RecipeSuggestion from "./pages/recipesuggestions";
import RecipeDetails from "./pages/recipeDetails"; // Import your RecipeDetails page
import { UserProfile } from "./pages/UserProfile";
import { EditUserPreferences } from "./pages/EditPreferences";

function App() {
    return (
        <Router>
            <NavBar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/signin" element={<Signin />} />
                <Route path="/instructions" element={<Instructions />} />
                <Route path="/createrecipe" element={<CreateRecipe />} />
                <Route path="/about" element={<About />} />
                <Route path="/recipesuggestions" element={<RecipeSuggestion />} />
                <Route path="/rd" element={<RecipeDetails />} />
                <Route path="/userprofile" element={<UserProfile />} />
                <Route path="/editpreferences" element={<EditUserPreferences />} />
            </Routes >
        </Router >
    );
}

export default App;

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './custom.scss';
import { NavBar } from "./components/NavBar";
import { Signin } from "./pages/signin";
import { Instructions } from "./pages/instructions";
import { Home } from "./pages/home";
import { About } from "./pages/about";
import { CreateRecipe } from "./pages/CreateRecipe";
<<<<<<< HEAD
import RecipeDetails from "./pages/recipeDetails"; // Import your RecipeDetails page
=======
>>>>>>> d24bfc877be70ecfefcea301d7416b62c49db8e6
import { UserProfile } from "./pages/UserProfile";
import { EditUserPreferences } from "./pages/EditPreferences";
import RecipeSuggestion from "./pages/recipesuggestions";
import ProtectedRoutes from "./components/ProtectedRoutes";

function App() {
    return (
        <Router>
            <NavBar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/signin" element={<Signin />} />
                <Route path="/instructions" element={<Instructions />} />
                <Route path="/about" element={<About />} />
<<<<<<< HEAD
                <Route path="/rd" element={<RecipeDetails />} />
=======
>>>>>>> d24bfc877be70ecfefcea301d7416b62c49db8e6
                <Route element={<ProtectedRoutes />}>
                    <Route path="/createrecipe" element={<CreateRecipe />} />
                    <Route path="/recipesuggestions" element={<RecipeSuggestion />} />
                    <Route path="/userprofile" element={<UserProfile />} />
                    <Route path="/editpreferences" element={<EditUserPreferences />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;

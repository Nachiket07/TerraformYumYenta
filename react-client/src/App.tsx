import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import './custom.scss';
import { NavBar } from "./components/NavBar";
import { Signin } from "./pages/signin";
import { Instructions } from "./pages/instructions";
import { Home } from "./pages/home";
import { About } from "./pages/about";
import { CreateRecipe } from "./pages/CreateRecipe";
import RecipeDetails from "./pages/recipeDetails";
import { UserProfile } from "./pages/UserProfile";
import  EditUserPreferences  from "./pages/EditPreferences";
import RecipeSuggestion from "./pages/recipesuggestions";
import ProtectedRoutes from "./components/ProtectedRoutes";
import { UserRetrieve } from "./components/UserContext";
import AdminRoutes from "./components/Admin/AdminRoutes";
import  AdminScreen  from "./pages/adminScreen";

function App() {
    return (
        <UserRetrieve>
            <Router>
                <NavBar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/signin" element={<Signin />} />
                    <Route path="/instructions" element={<Instructions />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/rd" element={<RecipeDetails />} />
                    <Route element={<ProtectedRoutes />}>
                        <Route path="/createrecipe" element={<CreateRecipe />} />
                        <Route path="/recipesuggestions" element={<RecipeSuggestion />} />
                        <Route path="/userprofile" element={<UserProfile />} />
                        <Route path="/edituserpreferences" element={<EditUserPreferences />} />
                        <Route element = {<AdminRoutes/>}>
                            <Route path="/adminapproval" element = {<AdminScreen/>}/>
                        </Route>
                    </Route>
                </Routes>
            </Router>
        </UserRetrieve>
    );
}

export default App;

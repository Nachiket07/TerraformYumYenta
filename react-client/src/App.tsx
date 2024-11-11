// import Message from './Message'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./custom.scss";
import { NavBar } from "./components/NavBar";
import { Signin } from "./pages/signin"
import { Instructions } from "./pages/instructions"
import { Home } from "./pages/home"
import { About } from "./pages/about"
import { CreateRecipe } from "./pages/CreateRecipe";
import  RecipeSuggestion  from "./pages/recipesuggestions";
import { Signin } from "./pages/signin";
import { Instructions } from "./pages/instructions";
import { Home } from "./pages/home";
import { About } from "./pages/about";
import RecipeDetails from "./pages/recipeDetails";

function App() {

    return (
        <Router>
            <NavBar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/signin" element={<Signin />} />
                <Route path="/instructions" element={<Instructions />} />
                <Route path="/createrecipe" element={<CreateRecipe />} />
                <Route path="/about" element={<About />} />
                <Route path="/recipesuggestions" element={<RecipeSuggestion />} />
            </Routes>
        </Router>
    );
  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/instructions" element={<Instructions />} />
        <Route path="/about" element={<About />} />
        <Route path="/rd/:userid" element={<RecipeDetails />} />
      </Routes>
    </Router>
  );
}

export default App;

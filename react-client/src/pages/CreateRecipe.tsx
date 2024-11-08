import { CreateNewRecipe } from "../components/CreateRecipe";


export function CreateRecipe() {

    return (
        <div>
            <div className="d-flex justify-content-center mt-3 mb-3 ">
                <h1>Submit New Recipe</h1>
            </div>
            <div>
                <CreateNewRecipe />
            </div>

        </div >
    );
}
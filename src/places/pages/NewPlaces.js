import React,{useCallback,useReducer,useContext} from "react";
import { useHistory } from "react-router-dom";
import Input from "../../shared/components/FormElements/Input";
import Button from "../../shared/components/FormElements/Button"
import {VALIDATOR_REQUIRE, VALIDATOR_MINLENGTH} from '../../shared/Util/validators'
import "./PlaceForm.css";
import { useForm } from "../../shared/hooks/form-hook";
import { useHttpClient } from "../../shared/hooks/http-hook";
import { AuthContext } from "../../shared/context/auth-context";
import ErrorModal from "../../shared/components/UIElements/ErrorModal";
import LoadingSpinner from "../../shared/components/UIElements/LoadingSpinner";
import ImageUpload from "../../shared/components/FormElements/ImageUpload";


const NewPlaces = () => {
//    const [formState,dispatch] =  useReducer(formReducer, {
//         inputs:{
//             title:{
//                 value:'',
//                 isValid:false
//             },
//             description:{
//                 value:'',
//                 isValid:false
//             },
//             address:{
//                 value:'',
//                 isValid:false
//             }
//         },
//         isValid: false
//     })
    const history = useHistory();
    const auth = useContext(AuthContext);
    const { isLoding, error, sendRequest, clearError } = useHttpClient();
    const [formState,inputHandler] = useForm({
        title:{
            value:'',
            isValid:false
        },
        description:{
            value:'',
            isValid:false
        },
        address:{
            value:'',
            isValid: false
        },
        image:{
            value:'',
            isValid:false
        }
    },false)
    // const inputHandler = useCallback((id, value, isValid) =>{
    //     console.log("I am in value ",value);
    //     console.log("I am in id ",id);
    //     console.log("I am in isvalid ",isValid);
    //     dispatch({
    //         type: 'INPUT_CHANGE',
    //         value: value,
    //         isValid:isValid,
    //         inputID: id
    //     });
    // },[]);
    const submitHandler = async event => {
        event.preventDefault();
        console.log("Creator ",auth.userId);
        console.log(formState.inputs);
        const formData = new FormData();
        formData.append('title',formState.inputs.title.value);
        formData.append('description',formState.inputs.description.value);
        formData.append('address',formState.inputs.address.value);
        formData.append('image',formState.inputs.image.value);
        console.log("Form data ",formData);
        try {
            await sendRequest(`${process.env.REACT_APP_BACKEND_URL}/api/places`,"POST",
            formData,{
                Authorization:`Brarer `+auth.token
            }
            );
            // redirect user to different page
            history.push('/');
        } catch (error) {
            
        }
    }
    
    return (
        <React.Fragment>
            <ErrorModal error={error} onClear={clearError} />
            <form className="place-form" onSubmit={submitHandler}>
                {isLoding && <LoadingSpinner asOverlay />}
                <Input 
                    id="title"
                    element="input"
                    type="text"
                    label="Title"  
                    validators={[VALIDATOR_REQUIRE()]} 
                    errorText="Please enter a valid title."
                    onInput={inputHandler}
                />
                <Input 
                    id="description"
                    element="textarea"
                    label="Description" 
                    validators={[VALIDATOR_MINLENGTH(5)]} 
                    errorText="Please enter a valid description (at least 5 charecters)."
                    onInput={inputHandler}
                />
                <Input 
                    id="address"
                    element="input"
                    label="Address" 
                    validators={[VALIDATOR_REQUIRE()]} 
                    errorText="Please enter a valid address"
                    onInput={inputHandler}
                />
                <ImageUpload id="image" center onInput={inputHandler} errorText="Please provide an image" />
                <Button type="submit" disable={!formState.isValid}>ADD PLACE</Button>
            </form>
        </React.Fragment>
    );
}
export default NewPlaces;
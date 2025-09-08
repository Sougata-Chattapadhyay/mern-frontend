import React,{useEffect,useState, useContext} from "react";
import { useParams } from "react-router-dom";

import { AuthContext } from "../../shared/context/auth-context";
import Input from "../../shared/components/FormElements/Input";
import Button from "../../shared/components/FormElements/Button";
import Card from "../../shared/components/UIElements/Card";
import {VALIDATOR_REQUIRE,VALIDATOR_MINLENGTH} from "../../shared/Util/validators"
import "./PlaceForm.css";
import { useForm } from "../../shared/hooks/form-hook";
import { useHttpClient } from "../../shared/hooks/http-hook";
import LoadingSpinner from "../../shared/components/UIElements/LoadingSpinner";
import ErrorModal from "../../shared/components/UIElements/ErrorModal";
import { useHistory } from "react-router-dom";

const UpdatePlace = props =>{
    const history = useHistory();
    const auth = useContext(AuthContext);
    const { isLoading, error, sendRequest, clearError } = useHttpClient();
    const [loadedPlace,setLoadedPlace] = useState();
    const placeId = useParams().placeId;
    const [formState,inputHandler,setFormData] = useForm({
        title:{
            value:'',
            isValid:false
        },
        description:{
            value:'',
            isValid:false
        }
    },false);
    // const identifiedPlace = DUMMY_PLACE.find(p => p.id === placeId);
   
    const fetchPlace = async () => {
        try {
            const responceData = await sendRequest(`${process.env.REACT_APP_BACKEND_URL}/api/places/${placeId}`)
            setLoadedPlace(responceData.place);
            setFormData(
                {
                    title:{
                        value:responceData.place.title,
                        isValid:true
                    },
                    description:{
                        value: responceData.place.description,
                        isValid: true
                    }
                },
                true
            );
            
        } catch (error) {
        }
    }
   useEffect(()=>{
        fetchPlace();
   },[]);
    const placeUpdateSubmitHandler = async event => {
        event.preventDefault();
        console.log(formState.inputs)
        await sendRequest(`${process.env.REACT_APP_BACKEND_URL}/api/places/${placeId}`,
            'PATCH',
            JSON.stringify({
            title:formState.inputs.title.value,
            description: formState.inputs.description.value
        }),
        {
            'Content-Type' : 'application/json',
            Authorization:`Brarer `+auth.token
        }
        );
        history.push(`/${auth.userId}/places`);
    }

    if(isLoading){
        return(
            <div className="center">
                <LoadingSpinner />
            </div>
        );
    }

    if(!loadedPlace && !error){
        return(
            <div className="center">
                <Card>
                    <h2>Could not find place</h2>
                </Card>
            </div>
        )
    }
    

    return (
        <React.Fragment>
            <ErrorModal error={error} onClear={clearError} />
            {!isLoading && loadedPlace  && <form className="place-form" onSubmit={placeUpdateSubmitHandler}>
                <Input 
                    id="title" 
                    element="input"  
                    type="text"
                    lable="Title"
                    validators={[VALIDATOR_REQUIRE()]}
                    errorText="Please enter a valid title"
                    onInput={inputHandler}
                    initialValue={formState.inputs.title.value}
                    initialValid={formState.inputs.title.isValid}
                />
                <Input 
                    id="description" 
                    element="textarea"  
                    lable="Description"
                    validators={[VALIDATOR_MINLENGTH(5)]}
                    errorText="Please enter a valid Description(min. 5 characters)."
                    onInput={inputHandler}
                    initialValue={formState.inputs.description.value}
                    initialValid={formState.inputs.description.isValid}
                />
                <Button type="Submit" disabled={!formState.isValid}>UPDATE PLACE</Button>
            </form>}
        </React.Fragment>
    );
};
export default UpdatePlace;
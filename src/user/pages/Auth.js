import React, { useReducer, useState, useContext } from "react";

import Card from "../../shared/components/UIElements/Card";
import Input from "../../shared/components/FormElements/Input";
import Button from "../../shared/components/FormElements/Button";
import ImageUpload from "../../shared/components/FormElements/ImageUpload.js";
import { VALIDATOR_MINLENGTH, VALIDATOR_REQUIRE, VALIDATOR_EMAIL } from "../../shared/Util/validators";
import { useForm } from "../../shared/hooks/form-hook.js"
import "./Auth.css";
import { AuthContext } from "../../shared/context/auth-context.js";
import ErrorModal from "../../shared/components/UIElements/ErrorModal.js";
import LoadingSpinner from "../../shared/components/UIElements/LoadingSpinner.js";
import { useHttpClient } from "../../shared/hooks/http-hook.js";

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { isLoggedIn, login, logout } = useContext(AuthContext);
    // const [isLoading, ] = useState(false);
    // const [isError,setIsError] = useState(null);
    const { isLoading, error, sendRequest,clearError } = useHttpClient();
    const [formState, inputHandler, setFormData] = useForm({
        email: {
            value: '',
            isValid: false
        },
        password: {
            value: '',
            isValid: false
        }
    }, false);
    const authSubmitHandler = async event => {
        event.preventDefault();
        console.log(formState.inputs);
        if (isLogin) {
            console.log("In if Login");
            try {
                const resp = await sendRequest(`${process.env.REACT_APP_BACKEND_URL}/api/user/login`, 'POST', JSON.stringify({
                    email: formState.inputs.email.value,
                    password: formState.inputs.password.value
                }),
                    {
                        "Content-Type": "application/json",
                    }
                );

                login(resp.userId, resp.token);

            } catch (error) {

            }

        }
        else {
            console.log("In sign up");
            try {
                const formData = new FormData();
                formData.append('email',formState.inputs.email.value);
                formData.append('name',formState.inputs.name.value);
                formData.append('password',formState.inputs.password.value);
                formData.append('image',formState.inputs.image.value);
                const resp = await sendRequest(`${process.env.REACT_APP_BACKEND_URL}/api/user/signup`, 'POST',
                formData

                );
                login(resp.userId, resp.token);
            } catch (error) {
                console.log("Error ", error);
                // setIsError(error.message || "Something went wrong, try again later.");
            }

        }
        console.log(formState.inputs);

    }
    const switchModelHandler = () => {
        if (!isLogin) {
            setFormData({
                ...formState.inputs,
                name: undefined,
                image:undefined
            },
                formState.inputs.email.isValid && formState.inputs.password.isValid
            )
        }
        else {
            setFormData({
                ...formState.inputs,
                name: {
                    value: '',
                    isValid: false
                },
                image:{
                    value:null,
                    isValid:false
                }
            }, false)
        }
        setIsLogin(prev => !prev);
    }
    const errorHandler = () => {
        // setIsError(null);
        // (false);
    }
    return (
        <React.Fragment>
            <ErrorModal error={error} onClear={clearError} />
            <Card className="authentication">
                {isLoading && <LoadingSpinner asOverlay />}
                <h2>Login Required</h2>
                <hr />
                <form onSubmit={authSubmitHandler}>
                    {!isLogin && (
                        <Input element="input" id="name" type="text" label="Your Name" validators={[VALIDATOR_REQUIRE]} errorText="Please enter your name" onInput={inputHandler} />
                    )}
                    {!isLogin && <ImageUpload id="image" onInput={inputHandler} center errorText="Please provide an image" />}
                    <Input element="input" id="email" type="email" label="E-Mail" validators={[VALIDATOR_EMAIL()]} errorText="Please enter a valid email address" onInput={inputHandler} />
                    <Input element="input" id="password" type="password" label="Password" validators={[VALIDATOR_MINLENGTH(6)]} errorText="Please enter a valid password, atlease 6 character." onInput={inputHandler} />
                    <Button type="submit" disabled={!formState.isValid}>{!isLogin ? 'SIGNUP' : 'LOGIN'}</Button>
                </form>
                <Button inverse onClick={switchModelHandler}>SWITCH TO {isLogin ? 'SIGNUP' : 'LOGIN'}</Button>
            </Card>
        </React.Fragment>
    );
}
export default Auth;
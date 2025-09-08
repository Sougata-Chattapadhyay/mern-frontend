const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const {validationResult} = require('express-validator');
const User = require("../models/user");
const DUMMY_USERS = [
{
    id:'u1',
    name:'Test User',
    email:'test@test.com',
    password:'password'
}

]
const HttpError = require('../models/http-error');
const e = require('express');
const place = require('../models/place');
const getUsers = async (req,res,next) => {
  let users;
  try {
    users = await User.find({},"-password");
  } catch (error) {
    const err = new HttpError(
        'Fetching user failed, please try again later.',
        500
    );
    return next(err);
  }
  res.json({users:users.map(user=>user.toObject({getters:true}))});
}
 const signUp = async (req,res,next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return next(
             new Error('Invalid inputs passeddd',422)
        );    
    }
    const {name,email,password} = req.body;
    let existingUser;
    try {
        existingUser = await User.findOne({email:email})
    } catch (error) {
        const err = new HttpError(
            'Signing up failed, please try again later.',
            500
        );
        return next(err);
    }

    if(existingUser){
        const err = new HttpError(
            "User exist already, please login instead.",
            422
        );
        return next(err);
    }
    let hashedPassword;
    try {
        hashedPassword = await bcrypt.hash(password,12);
    } catch (error) {
        const err = new HttpError("Couldn't create new user, please try again", 500);
        return next(err);
    }
    const createdUser = new User({
        name,
        email,
        image:req.file.path,
        password: hashedPassword,
        places:[]
    })
    try {
        await createdUser.save();
        
    } catch (err) {
        const error = new HttpError(
            'Signing up failed, please try again!',
            500
        );
        return next(error)
    }
    let token;
    try {
        token = jwt.sign(
            {userId: createdUser.id, email: createdUser.email},
            process.env.JWT_KEY,
            {expiresIn:'1h'}
        );
    } catch (err) {
        const error = new HttpError(
            'Signing up failed, please try again!',
            500
        );
        return next(error)
    }
    res.status(201).json({userId: createdUser.id, email: createdUser.email, token: token});
 }
 const logIn = async (req,res,next) => {
    const {email,password} = req.body;
    let existingUser;
    try {
        existingUser = await User.findOne({email: email});
    } catch (error) {
        const err = new HttpError(
            'Logging in failed, please try again later.',
            500
        )
        return next(err);
    }

    if(!existingUser){
        const err = new HttpError(
            'Invalid credentials, could not log in.',
            403
        )
        return next(err);
    }
    let isValidPassword  = false;
    try {
        isValidPassword = await bcrypt.compare(password,existingUser.password);
    } catch (error) {
        const err = new HttpError(
            'Could not log in, please check the credential and log in',
            500
        )
        return next(err);
    }

    if(!isValidPassword){
        const err = new HttpError(
            'Invalid credentials, colud not log you in',
            500
        )
        return next(err);
    }
    let token;
    try {
        token = jwt.sign(
            {userId: existingUser.id, email: existingUser.email},
            process.env.JWT_KEY,
            {expiresIn:'1h'}
        );
    } catch (err) {
        const error = new HttpError(
            'Log in failed, please try again!',
            500
        );
        return next(error)
    }

   res.json({
        userId:existingUser.id,
        email:existingUser.email,
        token:token
   });
 }
 exports.getUsers = getUsers;
 exports.signUp = signUp;
 exports.logIn = logIn;
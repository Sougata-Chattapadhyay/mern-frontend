const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const {validationResult} = require('express-validator')
const mongoose = require('mongoose');
const geocoordinate = require('../util/location.js')
const Place = require('../models/place.js');
const User = require('../models/user.js');
const HttpError = require('../models/http-error');



const DUMMY_PLACES = [
    {
        id: 'p1',
        title:'Empire State Building',
        description:'One of the most famous sky scrapers in the World',
        location:{
            lat:40.7484474,
            lng:-73.9871516
        },
        address: '20 W 34th St, n=New York NY 10001',
        creator:'u1'
    },
    {
        id: 'p2',
        title:'Empire State Building2',
        description:'One of the most famous sky scrapers in the World2',
        location:{
            lat:40.7484474,
            lng:-73.9871516
        },
        address: '20 W 34th St, n=New York NY 10001',
        creator:'u1'
    }
]
const getPlaceById = async (req,res,next)=>{
    
    const pid = req.params.pid;
 
    //let data = DUMMY_PLACES.filter((e)=>e.id === pid);//
    let place;
    try {
        place = await Place.findById(pid);
    } catch (error) {
       const err = new HttpError(
        "Something went wrong, couldn't find place",
        500
       ) ;
       return next(err);
    }
    console.log("Get request in places ",place);
    if(!place){
        // const error =
        throw  new HttpError('Could not find place with this id.',404);
    }
    
    res.json({place:place.toObject({getters: true})});
    
}

const getPlacesByUserId = async (req,res,next)=>{
    let uid = req.params.uid;
    console.log("Id");
    // let data = DUMMY_PLACES.filter((e)=>e.creator === uid);
    let places;
    try {
        places = await Place.find({creator:uid})
    } catch (error) {
        const err = new HttpError(
            'Fetching places failed, try again later!',
            500
        );
        return next(err);
    }
    if(!places || places.length === 0){
        
        return next(
            new HttpError('Could not find place with this id.',404)
        );
    }
   
    res.json({places: places.map(place=>place.toObject({getter: true}))});
}
const createPlace = async (req,res,next) =>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        console.error("Error ",errors);
        // res.status(422)
        return next(
          new HttpError('Invalid inputs passed, please check your data',422)
        );
    }

    const { title,description,address } = req.body;
    let coordinates;
    try {
        coordinates = await geocoordinate(address);
    } catch (error) {
        return next(error);
    }
    const createPlace = new Place({
        title,
        description,
        address,
        location:coordinates,
        image:req.file.path,
        creator:req.userData.userId
    });
    let user;
    try {
        user = await User.findById(req.userData.userId);
    } catch (error) {
        console.error(error);
        const err = new HttpError(
            'Creating place failed, please try again',
            500
        );
        return next(err);
    }
    if(!user){
        const err = new HttpError(
            'Could not find user for provided id',404
        );
        return next(err);
    }
    console.log("User1 ",user);
    try {
        // await createPlace.save();
        const sess = await mongoose.startSession();
        sess.startTransaction();
        await createPlace.save({session: sess});
        user.places.push(createPlace);
        await user.save({session: sess});
        await sess.commitTransaction();
    } catch (err) {
        const error = new HttpError(
            'Creating place failed, please try again!',
            500
        );
        return next(error)
    }
    
    res.status(201).json({place:createPlace});
}

const updatePlace = async (req,res,next) =>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return next(
            new Error('Invalid inputs passed',422)
        );
    }

    const { title,description } = req.body;
    const placeId = req.params.pid;
    let place;
    try {
        place = await Place.findById(placeId);
    } catch (error) {
        const err = new HttpError(
            "Couldn't update place, try again",
            500
        );
        return next(err);
    }
    console.log("Creator ",place.creator.toString());
    console.log("From login ",req.userData.userId);
    if(place.creator.toString() !==req.userData.userId){
       
        
        const err = new HttpError(
            "You are not allowed to do the operation",
            401
        );
        return next(err);
    }
    place.title = title;
    place.description=description;
    try {
        await place.save();
    } catch (error) {
        const err = new HttpError(
            "Something went wrong, couldn't update place! Try again.",
            500
        )
        return next(err);
    }
   
    res.status(200).json({place:place.toObject({getters:true})});
}
const deletePlace = async (req,res,next) =>{

    const placeId = req.params.pid;
    
    let place;
    try {
        place = await Place.findById(placeId).populate('creator');
    } catch (error) {
        let err = new HttpError(
            "Something went wrong, couldn't delete.1",
            500
        );
        return next(err);
    }
    if(!place){
        const err = new HttpError(
            'Could not find place for this id',
            404
        );
        return next(err)
    }
    if(place.creator.id !== req.userData.userId){
        let err = new HttpError(
            "You are not allowed to delete this place",
            401
        );
        return next(err);
    }
    const imagePath = place.image;
    try {
        // await place.remove();
        const sess = await mongoose.startSession();
        sess.startTransaction();
        await place.deleteOne({id:placeId,session:sess});
        // session(session);
        place.creator.places.pull(place);
        await place.creator.save({session:sess});
        await sess.commitTransaction();
    } catch (error) {
        let err = new HttpError(
            `Something went wrong, couldn't delete.2 ${error}`,
            500
        );
        return next(err);
    }
    fs.unlink(imagePath,err =>{
        console.log(err);
    });
    res.status(200).json({message:'Deleted'})
}
exports.getPlaceById=getPlaceById;
exports.getPlacesByUserId=getPlacesByUserId;
exports.createPlace = createPlace;
exports.updatePlace = updatePlace;
exports.deletePlace = deletePlace;
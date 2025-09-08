const express = require('express');
const {check} = require('express-validator')
 const userRouter = express.Router();
 const userController = require('../controllers/users-controller') 
 const fileUpload = require('../middleware/file-upload.js')
 
 userRouter.get('/',userController.getUsers);
 userRouter.post('/signUp',
   fileUpload.single('image'),
   [
    check('name').not().isEmpty(),
    check('email').normalizeEmail().isEmail(),
    check('password').isLength({min:6})
 ],userController.signUp)
 userRouter.post('/login',userController.logIn);

 module.exports = userRouter;
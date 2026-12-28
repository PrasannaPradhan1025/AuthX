import userModel from '../models/user.model.js'
import crypto from 'crypto'
import config from '../config/config.js';
import jwt from 'jsonwebtoken'

const SECRET = config.JWT_SECRET;

export async function resister(req,res){

    const {username,email,password} = req.body;
    
    const isAlreadyResistered = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    }
    )

    if(isAlreadyResistered){
        res.status(409).json({
            message: "Username or email already exists"
        })
    }
    const hashedPassword = crypto.createHash("Sha256").update(data).digest("hex");

    const user = await userModel.createOne({
        username,
        email,
        password:hashedPassword
    })

    const token = jwt.sign({
            id:user._id
        },SECRET,{
            expiresIn:"1d"
        })

    res.status(201).json({
        message:"User resistered sucessfully",
        user:{
            username:user.username,
            email:user.email,
        }
        ,token
    })
}


import userModel from '../models/user.model.js'
import crypto from 'crypto'
import config from '../config/config.js';
import jwt from 'jsonwebtoken'
import { log } from 'console';

const SECRET = config.JWT_SECRET;

export async function register(req,res){

    const {username,email,password} = req.body;
    
    const isAlreadyResistered = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    }
    )

    if(isAlreadyResistered){
        return res.status(409).json({
            message: "Username or email already exists"
        })
    }
    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");

    const user = await userModel.create({
        username,
        email,
        password:hashedPassword
    })

    const accessToken = jwt.sign({
            id:user._id
        },SECRET,{
            expiresIn:"15m"
        })

    
    const refreshToken = jwt.sign({
            id:user._id
        },SECRET,{
            expiresIn:"7d"
        })

    res.cookie("refreshToken",refreshToken,{
          maxAge: 7 * 24 * 60 * 60 * 1000, 
            httpOnly: true,             
            sameSite: "strict",             
            secure: true
    })

        
    res.status(201).json({
        message:"User resistered sucessfully",
        user:{
            username:user.username,
            email:user.email,
        }
      
        ,accessToken
    })

    
}

export async function getMe(req,res){
    const token = req.headers.authorization?.split(" ")[ 1 ];
    
    
    if(!token){
        return res.status(401).json(
            {
            message:"token not found"
        }
        )
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    const user = await userModel.findById(decoded.id);

    

    res.status(200).json({
        message:"User data fetched succesfully" ,
        user:{
            username:user.username,
            email:user.email
        }
    })
    

    
}


export async function refreshToken(req,res){
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        res.status(401).json({
            message:"Refresh Token not found"
        })
    }

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

    const accessToken = jwt.sign({
        id: decoded.id
    }, config.JWT_SECRET,
    {
        expiresIn: "15m"
    })

    res.status(200).json({
        message:"accessToken has been refreshed sucessfully",
        accessToken
    })
}
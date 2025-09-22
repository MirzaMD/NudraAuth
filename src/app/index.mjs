import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import SignUp from "../model/signup.mjs"
import { decrypting, encrypting } from "../hashing/hash.mjs"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"
import { body, matchedData, validationResult } from "express-validator"
import { MAIL } from "../mailservice/gmail.mjs"
dotenv.config()
const app = express()
app.use(express.json())
app.use(cors({
    origin:["http://localhost:3000","http://localhost:3001","http://localhost:3002"],
    methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    credentials:true
}))
mongoose.connect(process.env.MONGO_URL)
.then(()=>console.log("Connected to mongo db atlas"))
.catch((err)=>console.log(err))

const JWT_SECRET = "rkgeriughksfgvsihtdgsvihsgisshfdi"

app.post("/api/register", [
    body("username").notEmpty().withMessage("username cannot be blank"),
    body("password").isLength({min:8}).withMessage("password must be at least 8 characters long"),
    body("email").isEmail().withMessage("must be a valid email")
], async ( request, response ) => {
    const result = validationResult(request)
    if(!result.isEmpty())
        return response.status(400).json({error:result.array().map((err)=>err.msg)})
    const data = matchedData(request)
    data.password = encrypting(data.password)
    const payload = {
        username: data.username,
        password: data.password,
        email: data.email
    }
    try{
        const newUser = new SignUp(payload)
        await MAIL(payload.email, payload.username)
        await newUser.save()
        return response.status(201).json({message:`${newUser.username} was registered.`})
    }catch(err){
        return response.status(400).json({error:err})
    }
})

app.post("/api/login", async ( req, res ) =>{
    const { username, password } = req.body
    try{
        const user = await SignUp.findOne({ username:username})
        if(!user)
            return res.status(404).json({error:"Invalid username"})
        if(!decrypting(password,user.password))
            return res.status(401).json({error:"Invalid password"})
        const token = jwt.sign(
            { id:user._id }, JWT_SECRET,
            { expiresIn: '24h'}
            )
        return res.status(200).json({message:"Logged in succesfully",token})
    }catch(err){
        return res.status(400).json({error:err})
    }
})

// middleware to verify token
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(" ")[1]; // Expect: Bearer <token>

    if (!token) return res.status(401).json({ error: "Access denied. No token provided." });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ error: "Invalid or expired token." });
        req.userId = decoded.id; // store user id in request
        next();
    });
}

// GET method for logged in user's details
app.get("/api/me", verifyToken, async (req, res) => {
    try {
        const user = await SignUp.findById(req.userId).select("-password"); // exclude password
        if (!user) return res.status(404).json({ error: "User not found" });
        return res.status(200).json({ user });
    } catch (err) {
        return res.status(500).json({ error: "Server error" });
    }
});

app.listen(4000,()=>{
    console.log("Server active.")
})
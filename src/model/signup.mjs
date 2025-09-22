import { Schema, model } from "mongoose";

const schema = new Schema({
    username: { type: String, required: true},
    password: { type: String, sparse: true},
    email: { type: String, sparse: true},
}, { timestamps: true, collection: "signup"})
const SignUp = new model("SignUp", schema)
export default SignUp;
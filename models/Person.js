import mongoose from "mongoose";

const personSchema = new mongoose.Schema({
    email: {
        type:String,
        required:[true, "Email address is required"],
        unique:[true, "Email already in use"],
        trim:true,
        lowercase:true,
    },
    password:{
        type:String,
        trim:true,
        minlength:[8, "minimum password length must be 8 characters"]
    },
    role:{
        type:String,
        enum:["developer", "designer","admin"],
        default:"developer"
    }
},{timestamps:true})


export const Person = mongoose.model("Person",personSchema)
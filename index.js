import express from 'express';
import { connectDB } from './config/db.js';
import { Person } from './models/Person.js';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { verifyToken} from "./middlewares/auth.js";
import { requireRole  } from "./middlewares/roles.js";

dotenv.config();


const app = express()

const PORT = 4040


const JWT_SECRET = process.env.JWT_SECRET;


await connectDB()

app.use(express.json())




//simple route
app.get('/',(req,res)=>{
    res.send('Hello Tech Studio Internship')
})

//Register Route & Controller
app.post('/register',async (req,res)=>{
    const {email, password, role } = req.body;
    try {
        const existingPerson = await Person.findOne({email});
        if (existingPerson) {
            return res.status(400).send('Email already taken');
        }
        const hashedPassword = await bcrypt.hash(password, 15);
        const person = new Person({
            email,
            password:hashedPassword,
            role: role || 'developer'
        });
        await person.save();
        res.status(201).send('Email successfully registered')
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error')
        
    }
});

//Login Route and Controller 
app.post('/login',async(req,res)=>{
    const {email, password } = req.body;
    //verify the Person logging in
    try {
        const person = await Person.findOne({ email });
        if (!person) {
            return res.status(401).send('Invalid email or password');
        }

        const isPasswordMatch = await bcrypt.compare(password, person.password);
        if (!isPasswordMatch) {
            return res.status(401).send('Invalid email or password');
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: person._id, email: person.email, role: person.role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ message: 'Login successful', token });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
    
})

//Dashboard Route For Successfull Sign in 
app.get('/dashboard',verifyToken, (req,res)=>{
   const {email, role} = req.user;
   res.send(`TechStudio Academy welcomes ${email} to August Intership Program. Your role is ${role}`)
})

//Protected Routes for Developer & Designer 
app.get('/fullstack-dashboard',verifyToken,requireRole('developer'), (req,res)=>{
    res.send('Welcome to TechStudio Academy Internship Program-August. Here is Fullstack Developer Dashboard!')
});


app.get('/design-dashboard',verifyToken,requireRole('designer'), (req,res)=>{
    res.send('Welcome to TechStudio Academy Internship Program-August. Here is Design-Tools Dashboard!')

})

app.get('/admin-dashboard', verifyToken, requireRole('admin'), (req, res) => {
  res.send('Welcome to the Admin Dashboard. You have full access.');
});

//FINALLY CRUD OPERATIONS 
//--1 GET all USERS in TECHSTUDIO INTERNSHIP PROGRAM
app.get('/admin-dashboard/users', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const users = await Person.find();
    res.status(200).json(users);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

//--2 POST Create new User for TECHSTUDIO INTERNSHIP PROGRAM
app.post('/admin-dashboard/users', verifyToken, requireRole('admin'), async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const existing = await Person.findOne({ email });
    if (existing) return res.status(400).send('Email already exists');

    const hashedPassword = await bcrypt.hash(password, 15);
    const newUser = new Person({
      email,
      password: hashedPassword,
      role: role || 'developer'
    });

    await newUser.save();
    res.status(201).send('New user created');
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

//--3 PUT Update existing USER from TECHSTUDIO INTERNSHIP PROGRAM
app.put('/admin-dashboard/users/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { email, role, password } = req.body;

  try {
    const updatedData = { email, role };
    
    // Just incase password is being updated hash it
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 15);
      updatedData.password = hashedPassword;
    }

    const updatedUser = await Person.findByIdAndUpdate(id, updatedData, { new: true });

    if (!updatedUser) return res.status(404).send('User not found');

    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});


//--4 DELETE Delete a user from TECHSTUDIO INTERNSHIP PROGRAM
app.delete('/admin-dashboard/users/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const deletedUser = await Person.findByIdAndDelete(id);

    if (!deletedUser) return res.status(404).send('User not found');

    res.status(200).send('User deleted');
  } catch (err) {
    res.status(500).send('Server Error');
  }
});






//initialize projet
app.listen(PORT,()=>{
    console.log(`Sever is running on http://localhost:${PORT}`);
    
})
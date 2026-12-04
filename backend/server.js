import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config();

const app = express();
const PORT = process.env.PORT

app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGO_URL).then(() =>{
    console.log("da ma daa");
}).catch((e) =>{
    console.log(e);
})

const userSchema = new mongoose.Schema({
    name: String,
    parola: String,
})

const userModel = new mongoose.model('users', userSchema);

app.post("/user-post", async (req, res) =>{

    console.log(req.body);
    userModel.create({
        name: req.body.name,
        parola: req.body.parola
    });

    res.status(200).send()
})

app.listen(PORT, () =>{
    console.log("Viata de caine");
})
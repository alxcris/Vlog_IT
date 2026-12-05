import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./controllers/User.js";
import Vlog from "./controllers/Vlog.js";
import { verifyToken } from "./middleware/Auth.js";
import multer from "multer";
import path from "path";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 6969;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

fs.mkdirSync("uploads", { recursive: true });

const upload = multer({
    storage: multer.diskStorage({
        destination: "uploads/",
        filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
    }),
    limits: { fileSize: 200 * 1024 * 1024, fieldSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("video/")),
});

app.use("/uploads", express.static("uploads"));

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Conectat la MongoDB!");
    } catch (e) {
        console.log("Eroare la DB:", e);
    }
}
connectDB();

app.post("/register", async (req, res) => {
    try {
        const { fullName, telephone, email, password } = req.body;

        if (!fullName || !telephone || !email || !password) {
            return res.status(400).json({ message: "Cant have empty inputs!" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "An account with this EMAIL already exists!" });
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            fullName,
            telephone,
            email,
            password: hashPassword
        });

        res.status(201).json({ message: "Account created succesfully!", userId: newUser._id });
    } catch (e) {
        res.status(500).json({ message: "Error: Cant Register" });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "Incorrect Email or Password!" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Incorrect Email or Password!" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Succesfull Authentification!",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                telephone: user.telephone,
                role: user.role
            }
        });
    } catch (e) {
        res.status(500).json({ message: "Error: Cant Login" });
    }
});

app.get("/profile", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User Not Found"});
        }

        const userVlogs = await Vlog.find({ author: req.user.id}).sort({ createdAt: -1});
        res.status(200).json({ user, vlogs: userVlogs});
    } catch (e) {
        res.status(500).json({ message: "Error: Cant load the Profile"});
    }
});

app.get("/vlogs/top", async (req, res) => {
    try {
        const allVlogs = await Vlog.find().populate("author", "fullName");
        let top3;
        const copy = allVlogs.sort((a, b) => b.likes.length - a.likes.length).slice(0, 3);
        top3 = copy;

        res.status(200).json(top3);
    } catch (e) {
        res.status(500).json({ message: "Error: Cant load the Leaderboard"});
    }
});

app.get("/vlogs", async (req, res) => {
    try {
        const { tags } = req.query;
        const allVlogs = await Vlog.find().populate("author", "fullName").sort({ createdAt: -1 });

        if (!tags) {
            return res.status(200).json(allVlogs);
        }

        const listaTaguri = tags.split(",");
        const rezultat = [];

        for (let i = 0; i < allVlogs.length; i++) {
            const vlog = allVlogs[i];

            for (let j = 0; j < listaTaguri.length; j++) {
                if (vlog.tags.includes(listaTaguri[j])) {
                    rezultat.push(vlog);
                    break;
                }
            }
        }
        res.status(200).json(rezultat);
    } catch(e) {
        res.status(500).json({ message: "Error: Cant load the Vlogs"});
    }
});

app.get("/vlogs/:id", async (req, res) => {
    try {
        const vlog = await Vlog.findById(req.params.id).populate("author", "fullName");

        if (!vlog) {
            return res.status(400).json({ message: "Error: Vlog doesnt Exist!"});
        }

        vlog.views = vlog.views + 1;
        await vlog.save();

        res.status(200).json(vlog);
    } catch (e) {
        res.status(500).json({ message: "Error: Cant find the Vlog" });
    }
});

app.post("/vlogs", verifyToken, upload.single("video"), async (req, res) => {
    try {
        const { title, description, image } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: "Cant have an empty Title or Description" });
        }

        let tags = [];
        try {
            tags = JSON.parse(req.body.tags || "[]");
        } catch (e) {
            tags = [];
        }

        const newVlog = await Vlog.create({
            title,
            description,
            tags,
            image: image || "",
            videoUrl: req.file ? "/uploads/" + req.file.filename : "",
            author: req.user.id
        });

        const vlog = await newVlog.populate("author", "fullName");
        res.status(201).json(vlog);
    } catch (e) {
        res.status(500).json({ message: "Error: Cant Post the Vlog" });
    }
});

app.put("/vlogs/:id", verifyToken, async (req, res) => {
    try {
        const vlog = await Vlog.findById(req.params.id);
        if (!vlog) {
            return res.status(404).json({ message: "Error: Vlog not Found"});
        }

        if (vlog.author.toString() !== req.user.id) {
            return res.status(403).json({ message: "Error: You can only edit your own Vlogs!" });
        }   

        const { title, description, tags, image} = req.body;
        if (title) {
            vlog.title = title;
        }

        if (description) {
            vlog.description = description;
        }

        if (tags) {
            vlog.tags = tags;
        }

        if (image !== undefined) {
            vlog.image = image;
        }

        await vlog.save();
        res.status(200).json(vlog);
    } catch (e) {
        res.status(500).json({ message: "Error: Cant edit the Vlog"});
    }
});

app.delete("/vlogs/:id", verifyToken, async (req, res) => {
    try {
        const vlog = await Vlog.findById(req.params.id);

        if (!vlog) {
            return res.status(404).json({ message: "Error: Vlog doesnt exist" });
        }

        if (vlog.author.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "You dont have the permission to delete this Vlog" });
        }

        await vlog.deleteOne();
        res.status(200).json({ message: "Vlog Deleted" });
    } catch (e) {
        res.status(500).json({ message: "Error: Cant delete this vlog" });
    }
});

app.post("/vlogs/:id/like", verifyToken, async (req, res) => {
    try {
        const vlog = await Vlog.findById(req.params.id);
        if (!vlog) {
            return res.status(404).json({ message: "Vlogul nu există." });
        }

        const userId = req.user.id;
        const alreadyLiked = vlog.likes.includes(userId);

        if (alreadyLiked) {
            vlog.likes = vlog.likes.filter(id => id.toString() !== userId);
        } else {
            vlog.likes.push(userId);
        }

        await vlog.save();
        res.status(200).json({ likes: vlog.likes, likesCount: vlog.likes.length });
    } catch (e) {
        res.status(500).json({ message: "Error: Cant like the post" });
    }
});

app.get("/tags", async (req, res) => {
    try {
        const { search } = req.query;
        const allTags = ["Travel", "Gaming", "Sidequest", "Coding", "Regie", "Random"];
        const allVlogs = await Vlog.find();

        for (let i = 0; i < allVlogs.length; i++) {
            const vlog = allVlogs[i];

            for (let j = 0; j < vlog.tags.length; j++) {
                const tag = vlog.tags[j];
                if (!allTags.includes(tag)) {
                    allTags.push(tag);
                }
            }
        }

        if (!search) {
            return res.status(200).json(allTags);
        }

        const rezultate = [];
        for (let i = 0; i < allTags.length; i++) {
            const tagMic = allTags[i].toLowerCase();
            const cautareMica = search.toLowerCase();

            if (tagMic.includes(cautareMica)) {
                rezultate.push(allTags[i]);
            }
        }

        res.status(200).json(rezultate);
    } catch (e) {
        res.status(500).json({ message: "Error: Tags dont work" });
    }
});

app.put("/profile", verifyToken, async (req, res) => {
    try {
        const { fullName, telephone } = req.body;
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found!" });
        }

        if (fullName) {
            user.fullName = fullName;
        }
        if (telephone) {
            user.telephone = telephone;
        }

        await user.save();
        res.status(200).json(user);
    } catch (e) {
        res.status(500).json({ message: "Error: Cant update profile" });
    }
});

app.listen(PORT, () => {
    console.log("Server Runs!");
});
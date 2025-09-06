const express= require("express");
const app = express();
const mongoose = require('mongoose');
const path= require("path");
const Chat= require("./models/chat.js");

app.set("views", path.join(__dirname ,"views"));
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.static(path.join(__dirname, "public")));

main()
.then(()=>{
    console.log("connection successful")
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/whatsapp');
}

//Index route :
app.get("/chats",async (req,res)=>{
    let chats = await Chat.find();
    res.render("index.ejs",{chats});
});
//New Chat route :
app.get("/chats/new",(req,res)=>{
    res.render("new.ejs");
});

//Post new chat route :

app.use(express.urlencoded({extended: true})); //to parse the req.body data

app.post("/chats",(req,res)=>{
    let {from,to,msg} = req.body;
    let newChat= new Chat({
        from : from,
        to : to,
        msg : msg,
        created_at : new Date()
    });
    newChat.save()
    .then((res)=>{
        console.log("new chat adeded");
    })
    .catch((err)=>{
        console.log(err);
    });
    res.redirect("/chats");
});


//Edit route :
app.get("/chats/:id/edit",async (req,res)=>{
    let {id} = req.params;
    let chat = await Chat.findById(id);
    res.render("edit.ejs",{chat});
});

//Update route :

const methodOverride = require("method-override");
app.use(methodOverride("_method"));

app.put("/chats/:id",async (req,res)=>{
    let {id} = req.params;
    let {msg : newmsg} = req.body;
    let updatedChat = await Chat.findByIdAndUpdate(id, {msg : newmsg}, {runValidators : true, new : true});
    console.log("chat updated!!");
    res.redirect("/chats");
});

//Delete route 
app.delete("/chats/:id",async (req,res)=>{
    let {id} = req.params;
    let deleteChat = await Chat.findByIdAndDelete(id);
    console.log(deleteChat);
    res.redirect("/chats");
});


app.listen(8080, ()=>{
    console.log("server is listening on port 8080");
});

//root route
app.get("/",(req,res)=>{
    res.render("root.ejs");
});

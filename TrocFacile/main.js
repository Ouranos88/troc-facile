let express = require('express');
let consolidate = require('consolidate');
let app = express ();
let MongoClient = require('mongodb').MongoClient;
let Server = require('mongodb').Server;
var bodyParser=(require('body-parser'));
var session=require('express-session');
const { ObjectID, ObjectId } = require('mongodb');
const fileUpload = require('express-fileupload');
var fs = require('fs');
var https = require('https');

var Visiteur = " "
var Dark_Light=""
var othername = "Ce nom d'utilisateur est déjà utilisé par un autre utilisateur, choisissez-en un autre."
var mauvaismdp = "Mot de passe incorrecte!"
var CmptNnEx = "Ce compte n'existe pas."
var date = new Date()

app.set('views', 'content');
app.engine ('html', consolidate.hogan )
app.use(session({
  secret: 'test1',
  resave: false,
  saveUninitialized:true,
  cookie:{
    path:'/',
    httpOnly:true,
  }
}));
app.use(fileUpload());
app.use(bodyParser.urlencoded({limit:'50mb',extended:true}));

MongoClient.connect('mongodb://localhost:27017', (err, db) => {
  dbo = db.db("bdd");
  dbo.collection('article').createIndex({"$**":"text"},{"weights": { titre:1 ,description: 1, Adresse:1 , Name:1, Date:1}})

  app.get('/', function(req,res,next) {
    dbo.collection('article').find({"type":"Mode"}).toArray().then((doc2)=> {
      if (req.session.userName){
        
        res.render('liste.html', {utilisateur: req.session.userName,dark_mode:Dark_Light,type:"Mode",table:doc2});
      }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""});
      }
    });
  });

  app.get('/connection.html', function(req,res,next) {
    dbo.collection('article').find({"type":"Mode"}).toArray().then((doc2)=> {
      if ( req.session.userName){
        res.render('liste.html', {utilisateur: req.session.userName,dark_mode:Dark_Light,type:"Mode",table:doc2});
        
      }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""});
      }
    });
  });

  app.post('/compte_ex', function(req,res,next) {
    dbo.collection('user').findOne({"userName":req.body.utilisateur}, (err, doc) => {
      dbo.collection('article').find({"type":"Mode"}).toArray().then((doc2)=> {

        if (err) throw err;

        else if ( (doc) && (req.body.mdp == doc.password)){
          Visiteur = req.body.utilisateur;
          req.session.userName = Visiteur;
          Dark_Light= doc.mode;
          res.render('liste.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:"Mode",table:doc2});
        }

        else if ((doc)&& (req.body.mdp != doc.password)){
          res.render('connection.html',{othername:"",mauvaismdp:mauvaismdp});
        }
        else{
          res.render('connection.html',{othername:"",mauvaismdp:CmptNnEx});
        }
  });
  });
});

  app.get('/liste.html', function(req,res,next) {
    dbo.collection('article').find({"type":"Mode"}).toArray().then((doc)=> {

      if (err) throw err;

      if ( req.session.userName){
        res.render('liste.html', {utilisateur:req.session.userName ,dark_mode:Dark_Light,type:"Mode",table:doc} ); 
      }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""})
      }
      });
    });

    app.get('/liste2.html', function(req,res,next) {
      dbo.collection('article').find({"type":"Mode"}).toArray().then((doc)=> {
  
        if (err) throw err;
        if ( req.session.userName){
          res.render('liste.html', {utilisateur: req.session.userName,dark_mode:Dark_Light,type:"Mode",table:doc} );
        }
        else{
          res.render('liste2.html', {utilisateur: Visiteur,type:"Mode",table:doc} );
        }
        });
      });

  app.get('/newArticle.html', function(req,res,next) {
    if (  req.session.userName){
      
      res.render('newArticle.html', {utilisateur:  req.session.userName,dark_mode:Dark_Light} );
    }
    else{
      res.render('connection.html',{othername:"",} )
    }
    });

  app.get('/utilisateur.html', function(req,res,next) {
    dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
      dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
        dbo.collection('article').find({}).toArray().then((doc3)=> {

      if (err) throw err;
      else if (  req.session.userName){
        res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail,searchlist:doc.search,acheteurlist:doc.Buyer, table:doc2,table2:doc3} );
      }
      else if ( (!(doc))||Visiteur == " "){
        res.render('connection.html',{othername:"",mauvaismdp:""} )
      }
    });
    });
    });
  });

  app.get('/deconnection',function(req,res,next){
    Visiteur=" "
    Dark_Light=""
    req.session.destroy();
    res.render("connection.html",{othername:"",mauvaismdp:""});
  });

  app.post('/registration',function(req,res,next){
    dbo.collection('user').findOne({"userName":req.body.utilisateur}, (err, doc) => {
      dbo.collection('article').find({"type":"Mode"}).toArray().then((doc2)=> {
        if (err) throw err;
        mdp_verif=String(req.body.mdp)
        var int = ""; 
        var is_good=true;
        var format = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
        var format2 = /[!#$%^&*()_+\-=\[\]{};':"\\|,<>\/?]+/;
          for(var i=0;i<mdp_verif.length;i++){
            if(isNaN(mdp_verif[i])==false){
              int+=mdp_verif[i];
            }
          }
        if (mdp_verif.length<5){
          is_good=false
          res.render('connection.html',{othername:"Votre mot de passe doit contenir 5 caractères minimum dont un chiffre!",mauvaismdp:""});
        }
        if (int==""){
          is_good=false
          res.render('connection.html',{othername:"Votre mot de passe doit contenir au moins un chiffre",mauvaismdp:""});
        }
        if (format.test(String(req.body.utilisateur))){
          is_good=false
          res.render('connection.html',{othername:"Votre Nom d'utilisateur ne doit pas contenir de caractères spéciaux ",mauvaismdp:""});
        }
        if (format2.test(String(req.body.mail))){
          is_good=false
          res.render('connection.html',{othername:"Votre email ne doit pas contenir de caractères spéciaux ",mauvaismdp:""});
        }

        if ((!(doc))&&(req.body.utilisateur!=" ")&&is_good==true){
          dbo.collection("user").insertOne(
            { "userName" : req.body.utilisateur,
              "password" : req.body.mdp,
              "fullName" : req.body.fullname,
              "mail" : req.body.mail,
              "mode" : "light",
              "search":[],
              "Buyer":[]
            })
            
          Visiteur=req.body.utilisateur
          req.session.userName= Visiteur;
          Dark_Light="light"
          res.render('liste.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:"Mode",table:doc2} );
        }

        else{
          res.render('connection.html',{othername:othername,mauvaismdp:""});
        }
      });
  });
  });


  app.get('/suppression',function(req,res,next){
    dbo.collection("article").remove({"Name":req.session.userName})
    dbo.collection("user").remove({"userName":Visiteur})
    Visiteur=" "
    req.session.destroy();
    res.render("connection.html",{othername:"",mauvaismdp:""});
  });

  

  app.post('/addArticle',function(req,res,next){
    dbo.collection('article').find({"type":"Mode"}).toArray().then((doc)=> {

      if (err) throw err;

      if ( req.session.userName){
      
      var valDescription="";
      var valAdress="";
      var valPrice="";
      var valTitle="";
      var valPicture="";
      var special_character = /[@#%^&*\\[\]{};\\|,.\/?]/;
      if(req.body.prix==""){
        valPrice="Vous avez oublié de choisir un prix"
      }
      if(req.body.titre.length<5){
        valTitle="Votre titre doit au moins faire 5 caractères"
      }
      if(req.body.description.length<10){
        valDescription="Votre description doit au moins faire 10 caractères"
      }
      if(special_character.test(String(req.body.titre))){
        valTitle="Votre titre ne doit pas contenir de caractères spéciaux"
      }
      if(req.body.adresse==""){
        valAdress="Vous avez oublié de choisir une adresse"
      }
      try{
      if(!(req.files.pic.data)){
      }
    }catch(error){
      valPicture="Vous avez oublié de choisir une image"
    }
      if(valAdress=="" && valTitle=="" && valDescription=="" && valPrice=="" && req.files.pic.data ){
        var bitmap = req.files.pic.data.toString('base64');
        dbo.collection("article").insertOne(
          {"titre":String(req.body.titre),
          "prix":parseInt(req.body.prix),
          "Name":String(req.session.userName),
          "Adresse":String(req.body.adresse),
          "Date":String((date.getFullYear()+"/"+(date.getMonth()+1)+"/"+date.getDate())),
          "like":0,
          "description":String(req.body.description),
          "type":String(req.body.type),
          "likeName":[],
          "picture":String(req.files.pic.name),
          "data":bitmap         
        })
      }
      res.render('newArticle.html', {utilisateur:  req.session.userName,dark_mode:Dark_Light,articleCréé:"true",wrongDescription:valDescription,wrongTitle:valTitle,wrongPrice:valPrice,wrongAdress:valAdress,wrongPicture:valPicture} );
    }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""} )
      }
    });
  });

  app.post('/monarticle',function(req,res,next){
    dbo.collection('article').findOne({"_id":ObjectID(req.body.id)}, (err, doc) => {

      if (err) throw err;

      if ( req.session.userName){
        res.render('monarticle.html', {utilisateur:req.session.userName,dark_mode:Dark_Light,table:doc} );
      }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
    });
  });
  app.post('/postform',function(req){
    if ( req.session.userName){
          dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$addToSet:{likeName:req.session.userName}})
          dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$inc:{like:1}})
  }
    else{
      res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
    });
  app.post('/postform2',function(req,res,next){
    if ( req.session.userName){
          dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$pull:{likeName:req.session.userName}})
          dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$inc:{like:-1}})
          
    }
    else{
      res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
    });  
    app.post('/postformUtilisateur',function(req,res){
      if ( req.session.userName){
            dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$addToSet:{likeName:req.session.userName}})
            dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$inc:{like:1}})
            dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
              dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
                dbo.collection('article').find({}).toArray().then((doc3)=> {       
              if (err) throw err;
                res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail,searchlist:doc.search,acheteurlist:doc.Buyer, table:doc2,table2:doc3} );
                });
              });
            });
          }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""} )
      }
      });
    app.post('/postform2Utilisateur',function(req,res,next){
      if ( req.session.userName){
            dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$pull:{likeName:req.session.userName}})
            dbo.collection('article').updateOne({"_id":ObjectID(req.body.id)},{$inc:{like:-1}})
            dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
              dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
                dbo.collection('article').find({}).toArray().then((doc3)=> {       
              if (err) throw err;
                res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail,searchlist:doc.search,acheteurlist:doc.Buyer, table:doc2,table2:doc3} );
                });
              });
            });
            
      }
      else{
        res.render('connection.html',{othername:"",mauvaismdp:""} )
      }
      });  
  app.post('/tri',function(req,res,next){
    selected=String(req.query.type);
    plus_ou_moins=parseInt(req.body.plusoumoins);
    trieur=String(req.query.tri);
    triplus=trieur+String(plus_ou_moins);
    if (selected==undefined){
      res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
    if (req.session.userName){
      if(plus_ou_moins==1 || plus_ou_moins==-1){
          dbo.collection('article').find({"type":selected},{sort:{[trieur]:plus_ou_moins}}).toArray().then((doc)=> {
          res.render('liste.html',{utilisateur: Visiteur,dark_mode:Dark_Light,type:selected,tri:triplus,table:doc})
        });
      }
      else{
        dbo.collection('article').find({"type":selected}).toArray().then((doc)=> {
          res.render('liste.html',{utilisateur: Visiteur,dark_mode:Dark_Light,type:selected,table:doc})
        });
      }
    }
    else{
      if(plus_ou_moins==1 || plus_ou_moins==-1){
        dbo.collection('article').find({"type":selected},{sort:{[trieur]:plus_ou_moins}}).toArray().then((doc)=> {
        res.render('liste2.html',{utilisateur: Visiteur,type:selected,tri:triplus,table:doc})
      });
    }
    else{
      dbo.collection('article').find({"type":selected}).toArray().then((doc)=> {
        res.render('liste2.html',{utilisateur: Visiteur,type:selected,table:doc})
      });
    }
    }
  });

  app.post('/deleteArticle',function(req,res,next){
        if ( req.session.userName){
          dbo.collection('article').deleteOne({"_id":ObjectID(req.body.id)})
          setTimeout(delay4,1)
          function delay4(){
            dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
              dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
                dbo.collection('article').find({}).toArray().then((doc3)=> {
        
              if (err) throw err;
                res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail, searchlist:doc.search, table:doc2, table2:doc3} );
                
              }); 
            }); 
            });
          }
        }
        else{
          res.render('connection.html',{othername:"",mauvaismdp:""} )
        }
  });

  app.post('/search',function(req,res,next){
    if( req.session.userName){
      var special_character = /[@#%^&*\\[\]{};\\|,.\/?]/;
      if (req.body.not_add=="true" || req.body.search.length>20 ||special_character.test(String(req.body.search))){
        dbo.collection('article').find({"type":String(req.body.type_search),$text: {$search: String(req.body.search)}}, {score: {$meta: "textScore"}}).sort({score:{$meta:"textScore"}}).toArray().then((doc4)=> {
          if (special_character.test(String(req.body.search))){
            res.render('liste.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:"special",table:doc4} );
          }
          else{
          res.render('liste.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:req.body.search,table:doc4} );
          }
        });
    }
      else{
      dbo.collection('user').updateOne({"userName":req.session.userName},{$addToSet:{search:[req.body.search,req.body.type_search]}})
      dbo.collection('article').find({"type":req.body.type_search,$text: {$search: String(req.body.search)}}, {score: {$meta: "textScore"}}).sort({score:{$meta:"textScore"}}).toArray().then((doc3)=> {
        res.render('liste.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:req.body.search,table:doc3} );
      });
    }
  }
    else{
      res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
  });
  

  app.post('/search2',function(req,res,next){
    var special_character = /[@#%^&*\\[\]{};\\|,.\/?]/;
    if (req.body.not_add=="true" || req.body.search.length>20 ||special_character.test(String(req.body.search))){
      dbo.collection('article').find({"type":String(req.body.type_search),$text: {$search: String(req.body.search)}}, {score: {$meta: "textScore"}}).sort({score:{$meta:"textScore"}}).toArray().then((doc4)=> {
        if (special_character.test(String(req.body.search))){
          res.render('liste2.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:"special",table:doc4} );
        }
        else{
        res.render('liste2.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:req.body.search,table:doc4} );
        }
      });
  }
    else{
    dbo.collection('user').updateOne({"userName":req.session.userName},{$addToSet:{search:[req.body.search,req.body.type_search]}})
    dbo.collection('article').find({"type":req.body.type_search,$text: {$search: String(req.body.search)}}, {score: {$meta: "textScore"}}).sort({score:{$meta:"textScore"}}).toArray().then((doc3)=> {
      res.render('liste2.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:req.body.search,table:doc3} );
    });
  }
  });

  app.post('/darktolight',function(req,res,next){
    dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
      dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
        dbo.collection('article').find({}).toArray().then((doc3)=> {
    if( req.session.userName){
      if(Dark_Light=="dark"){
        Dark_Light="light";
        dbo.collection('user').updateOne({"userName":req.session.userName},{$set:{"mode":"light"}})
      res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail, searchlist:doc.search,table:doc2,table2:doc3} );
      }
      else{
        Dark_Light="dark";
        dbo.collection('user').updateOne({"userName":req.session.userName},{$set:{"mode":"dark"}})
        res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail,searchlist:doc.search, table:doc2, table2:doc3} );
      }
    }
    else{
      res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
  });
  });
  });
  });


  app.post('/deleteSearch',function(req,res,next){
    if ( req.session.userName){
      dbo.collection('user').updateOne({"userName":req.session.userName},{$set:{"search":[]}})
      setTimeout(delay3,1)
      function delay3(){
        dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
          dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
            dbo.collection('article').find({}).toArray().then((doc3)=> {
    
          if (err) throw err;
            res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail, searchlist:doc.search, table:doc2, table2:doc3} );
            
          }); 
        }); 
        });
      }
    }
    else{
      res.render('connection.html',{othername:"",mauvaismdp:""} )
    }
});
app.post('/deleteSearchAcheteur',function(req,res,next){
  if ( req.session.userName){
    dbo.collection('user').updateOne({"userName":req.session.userName},{$set:{"Buyer":[]}})
    setTimeout(delay2,1)
    function delay2(){
      dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
        dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
          dbo.collection('article').find({}).toArray().then((doc3)=> {
  
        if (err) throw err;
          res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail, searchlist:doc.search, table:doc2, table2:doc3} );
          
        }); 
      }); 
      });
    }
  }
  else{
    res.render('connection.html',{othername:"",mauvaismdp:""} )
  }
});
app.post('/deleteOneSearch',function(req,res,next){
  if ( req.session.userName){
    dbo.collection('user').updateOne({"userName":req.session.userName},{$pull:{search:[String(req.body.search),String(req.body.type)]}})
    setTimeout(delay1,1)
    function delay1(){
      dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
        dbo.collection('article').find({"Name":req.session.userName}).toArray().then((doc2)=> {
          dbo.collection('article').find({}).toArray().then((doc3)=> {
  
        if (err) throw err;
          res.render('utilisateur.html', {utilisateur: req.session.userName,dark_mode:Dark_Light, fullname:doc.fullName , mail:doc.mail, searchlist:doc.search, table:doc2, table2:doc3} );
          
        }); 
      }); 
      });
    }
  }
  else{
    res.render('connection.html',{othername:"",mauvaismdp:""} )
  }
});

app.post('/buyArticle',function(req,res,next){
  if ( req.session.userName){
    if (String(req.body.buyName)==String(req.session.userName)){
      dbo.collection('article').find({"type":"Mode"}).toArray().then((doc)=> {
      res.render('liste.html', {utilisateur: Visiteur,dark_mode:Dark_Light,type:req.body.type_search,search_alert:"true",search_result:"cantBuy",table:doc} );
    });
  }
    else{
      dbo.collection('user').findOne({"userName":req.session.userName}, (err, doc) => {
    dbo.collection('user').updateOne({"userName":req.body.buyName},{$addToSet:{Buyer:[req.session.userName,doc.mail,req.body.buyTitle]}})
    });
  }
  }
  else{
    res.render('connection.html',{othername:"",mauvaismdp:""} )
  }
});
  app.use(express.static('content'));
  https.createServer({
    key: fs.readFileSync('./key.pem'),
    cert: fs.readFileSync('./cert.pem'),
    passphrase: 'ingi'
  }, app).listen(8080);
  console.log('Express server started on port 8080');
});
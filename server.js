const express = require('express')
const mongoose = require('mongoose')
const morgan = require('morgan')
const router = express.Router();
const bodyParser = require('body-parser')
let config = require("./server/helpers/config")();
const fs = require("fs");
const Sharp = require("sharp");

// var cors = require("cors");
let app = express();

// app.use(cors());

// connect with database
require("./server/dbConnection/dao");
app.use(bodyParser.json());
app.use(
  bodyParser.urlencoded({
    limit: "50mb",
    extended: true,
    parameterLimit: 50000,
  })
);
app.use(
  bodyParser.urlencoded({
    extended: false,
  })
);

mongoose.Promise = global.Promise;
// global.imagePath = __dirname + '/images/';

// use morgan to log requests to the console
app.use(morgan("dev"));
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST,GET,DELETE,PUT");
  res.header("Access-Control-Allow-Headers","*");
  
  if ("OPTIONS" === req.method) {
    res.sendStatus(200);
  } else {
    next();
  }
});
app.use("/admin", require("./server/routes/admin/adminRoute"));
app.use("/user", require("./server/routes/user/userRoute"));
// app.use(express.static("user"));

app.use('/images', (req, res, next) => {
  let imageQuery = [];
  imageQuery = req.originalUrl.split('?');
//get the original image path
var imagePath = "./" + decodeURIComponent(imageQuery[0]);


//get the original image path
  //  var imagePath = "./" + decodeURIComponent(req.originalUrl);
   var fileArry = imagePath.split("/").pop().split(".");
   var extension = fileArry[fileArry.length -1];
   if(extension.toLocaleLowerCase() == "jpeg" || extension.toLocaleLowerCase() == "jpg" 
   || extension.toLocaleLowerCase() == "gif" || extension.toLocaleLowerCase() == "png"
   || extension.toLocaleLowerCase() == "tiff" || extension.toLocaleLowerCase() == "bmp"
   )
   {

     //check if it has a format, if not choose webp
     const format = req.query.format ? req.query.format : "webp";
     //if it cant find an image show the image not found image
     if (!fs.existsSync(imagePath)) {
       imagePath = "./default_image/noImage.png";
     }
     //get the variables from the url
     
     const width = req.query.width ? parseInt(req.query.width) : 590;
     const height = req.query.height ? parseInt(req.query.height) : 400;
    //  const top = req.query.top ? parseInt(req.query.top):30;
    //  const crop = req.query.crop ? req.query.crop : "cover";
    const crop = req.query.crop ? req.query.crop : "cover";//full video
     const quality = req.query.quality ? req.query.quality :50;
     const roundedCorners = Buffer.from(
       '<svg><rect x="0" y="0" width="'+width+'" height="'+height+'" rx="15" ry="15"/></svg>'
     );
    
         //create the stream — so basically read the path
     const stream = fs.createReadStream(imagePath);
    //  resizeImage(imagePath);
     //transform the image based on our variable, then output using the quality
     const transform = Sharp().resize(width, height, {
       fit: crop,background: { r: 93, g: 93, b:93, alpha: 0.5 }////colour:
     }).toFormat(format, {
       quality: parseInt(quality)
     }).composite([{
       input: roundedCorners,
       blend: 'dest-in',
       
     }]);
     //make sure the content type is set for the correct format.
     res.set("Content-Type", `image/${format}`);
     //then output the image
     stream.pipe(transform).on("error", (e) => {
     }).pipe(res);
     return stream;
   } else{
    var path = require("path");
    var f = path.basename("./" + imagePath);
    var contentType;
    switch (extension) {
      case 'pdf':
        contentType = 'application/pdf';
        break;
      case 'zip':
        contentType = 'application/zip';
        break;
      case 'txt':
        contentType = 'application/txt';
        break;
      case 'doc':
        contentType = 'application/msword';
        break;
      case 'docx':
        contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        break;
      case 'pptx':
        contentType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        break;
      case 'ppt':
        contentType = 'application/vnd.ms-powerpoint';
        break;
      case 'mp4':
        contentType = 'video/mp4';
        break;
      case 'flv':
        contentType = 'video/x-flv';
        break;
      case 'm3u8':
        contentType = 'application/x-mpegURL';
        break;
      case '3gp':
        contentType = 'video/3gpp';
        break;
      case 'mov':
        contentType = 'video/quicktime';
        break;
      case 'avi':
        contentType = 'video/x-msvideo';
        break;
      case 'wmv':
        contentType = 'video/x-ms-wmv';
        break;
        case 'mid':
        contentType = 'audio/mid';
        break;
      case 'mp3':
        contentType = 'audio/mpeg';
        break;
      case 'wav':
        contentType = 'audio/vnd.wav';
        break;
      case 'au':
        contentType = 'audio/basic';
        break;
      case 'm3u':
        contentType = 'audio/x-mpegurl';
        break;
      case 'mid':
        contentType = 'audio/mid';
        break;
      default:
        break;
    }    
        
     
    // var file = fs.createReadStream('./images/'+ f);
    // var stat = fs.statSync('./images/'+ f);
    //res.setHeader('Content-Length', stat.size);
    //res.setHeader('Content-Type', contentType);
    // res.setHeader('Content-Disposition', 'attachment; filename='+f);
    // file.pipe(res);
    var data =fs.readFileSync('./images/'+ f);
    res.contentType(contentType);
    res.send(data);
    
    /* got.stream(fullPath)
    .pipe(fs.createWriteStream(path.resolve("./storyImages/", f)))
    .on('close', function () {
      console.log('File written!');
    }); */
    

   }
   
});
module.exports = router;


let listener = app.listen(config.PORT, function(err, success) {
    console.log("Api started on port-->> " + listener.address().port);
  });
  listener.timeout = 1000000;

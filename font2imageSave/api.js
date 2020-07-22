var express = require('express');
var api = express.Router();
var multer = require('multer');
var storage = multer.diskStorage(
    {
        destination: './uploads/',
        filename: function ( req, file, cb ) {
            cb( null, file.originalname);
        }
    }
);
var uploadPackage = multer({ storage: storage }).single('imageFile');
api.post('/', uploadPackage, function (req, res) {
    console.log(req.file.originalname);
    res.send('upload complete');
});

api.get('/',function(req,res){
    res.send('hello');
});

module.exports = api;

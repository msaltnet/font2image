var express = require('express');
var app = express();
var api = require('./api');

app.use(express.static('public'));
app.use('/api', api);

var server = app.listen(3000, function(){
    console.log("Express server has started on port 3000")
});
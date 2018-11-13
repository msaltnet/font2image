function FontTester(fontElement) {
    // this.font = ['Raleway', 'Montserrat', 'Orbitron', 'Merriweather', 'Fredoka One', 'Prompt', 'Corben', 'Poiret One']; //, 'Permanent Marker', 'Spinnaker'];
    this.font = ['Raleway', 'Montserrat', 'Orbitron', 'Merriweather', 'Concert One', 'Prompt', 'Corben', 'Poiret One', 'Audiowide', 'Russo One'];
    this.fontRef = $(fontElement);
    this.letter = ['2', '1', '2']; //, '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', '.', '+', '-', '%', 'D'];
    // this.letter = ['D']; //'.', '%', '+', '-'];
    this.indexFont = 3;
    this.indexLetter = 0;
    this.canvas = document.getElementById('canvas');
    this.ctx = this.canvas.getContext('2d');
    // this.printAll();

    // this.estimateSize(this.letter[0], this.font[3], this.updateCanvasSize);
}

FontTester.prototype.startRunning = function () {
    // setTimeout(function (){
    setInterval(function (){
        if (this.indexLetter >= this.letter.length)
            return;

        // if (this.indexFont >= this.font.length)
        //     return;

        this.updateCanvasText(this.letter[this.indexLetter], this.font[this.indexFont]);
        this.indexLetter++;

        // if (this.indexLetter >= this.letter.length) {
        //     this.indexLetter = 0;
        //     this.indexFont++;
        // }
    }.bind(this), 5000);
}

FontTester.prototype.canvasDraw = function (index) {
    this.fontRef.css('font-family', this.font[index]);
    this.fontRef.text('ref');
    var canvasId = 'canvas' + index;
    var font = this.font[index];

    setTimeout(function () {
        var canvas = document.getElementById(canvasId);
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // ctx.fillRect(0, 10, canvas.width, 1);
        ctx.fillRect(0, 0, canvas.width, 1);
        ctx.fillRect(0, 180, canvas.width, 1);
        ctx.fillRect(0, 239, canvas.width, 1);
        console.log(canvasId + ', ' + font);
    
        if (font == 'Poiret One')
            ctx.font = "bold 200px '" + font + "'";
        else
            ctx.font = "200px '" + font + "'";

        ctx.fillText(this.letter.join(''), 0, 180);
    }.bind(this), 3000);
}

FontTester.prototype.printAll = function () {
    var str = '<span style="font-family: ';
    var str2 = '; font-size: 50px; vertical-align: top;">';
    var str3 = '</span>';

    for (var i = 0; i < this.font.length; i++) {
        $('.container').append(str + this.font[i] + str2 + this.letter.join(' ') + str3 + '<br>');
    }
}

FontTester.prototype.updateCanvasText = function (text, font) {
    console.log([font, text, this.indexFont, this.indexLetter].join(' : '));
    this.fontRef.css('font-family', font);
    this.fontRef.text(text);

    setTimeout(function () {
        this.updateCanvasSize(this.fontRef.width(), this.fontRef.height());
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
   
        // this.ctx.fillRect(0, 0, this.canvas.width, 1);
        // this.ctx.fillRect(0, 180, this.canvas.width, 1);
        // this.ctx.fillRect(0, 239, this.canvas.width, 1);
        console.log(text + ', ' + font);

        if (font == 'Poiret One')
            this.ctx.font = "bold 200px '" + font + "'";
        else
            this.ctx.font = "200px '" + font + "'";

        this.ctx.fillStyle = 'white';
        this.ctx.fillText(text, 0, 180);

        this.uploadFontImage(this.getImageFileName(font, text));
    }.bind(this), 3000);
}

FontTester.prototype.getImageFileName = function (font, text) {
    for (var i = 0; i < this.font.length; i++) {
        if (font == this.font[i])
            break;
    }

    if (text == '.')
        text = 'dot';

    if (text == '%')
        text = 'percent';

    if (text == '+')
        text = 'plus';

    if (text == '-')
        text = 'minus';

    return [i, text].join('_') + '.png';
}

FontTester.prototype.updateCanvasSize = function (width, height) {
    console.log(width + ' : ' + height);
    this.canvas.width = width;
}

FontTester.prototype.estimateSize = function (text, font, cb) {
    this.fontRef.css('font-family', font);
    this.fontRef.text(text);
    setTimeout(function () {
        console.log(this.fontRef.width() + ' : ' + this.fontRef.height());
        this.updateCanvasSize(this.fontRef.width(), this.fontRef.height());
        // cb(this.fontRef.width(), this.fontRef.height());
    }.bind(this), 2000);
}

FontTester.prototype.uploadFontImage = function (name) {
    var dataURL = this.canvas.toDataURL('image/png');
    var blobBin = atob(dataURL.split(',')[1]);
    var array = [];
    for(var i = 0; i < blobBin.length; i++) {
        array.push(blobBin.charCodeAt(i));
    }
    var file = new Blob([new Uint8Array(array)], {type: 'image/png'});
    
    var formdata = new FormData();
    formdata.append("imageFile", file, name);
    $.ajax({
       url: "/api",
       type: "POST",
       data: formdata,
       processData: false,
       contentType: false,
    });
}

$(document).ready(function(){
    var fontTester = new FontTester('#font-ref');
    fontTester.startRunning();
});

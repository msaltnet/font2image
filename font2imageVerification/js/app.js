function FontTester(fontElement) {
    //118, 122, 125, 126, 176, 122, 198, 185
    //Raleway 2
    this.font = ['Raleway', 'Montserrat', 'Orbitron', 'Merriweather', 'Concert One', 'Prompt', 'Corben', 'Poiret One', 'Audiowide', 'Russo One', 'Poller One', 'Fredoka One', 'Permanent Marker'];
    this.fontRef = $(fontElement);
    this.letter = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    this.index = 0;
    // this.canvas = document.getElementById('canvas');
    // this.ctx = this.canvas.getContext('2d');
    // this.printAll();

    setInterval(function (){
        if (this.index >= this.font.length)
            return;

        this.canvasDraw(this.index);
        this.index++;
    }.bind(this), 5000);

    // this.estimateSize(this.letter[0], this.font[3], this.updateCanvasSize);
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

FontTester.prototype.canvasDraw = function (index) {
    this.fontRef.css('font-family', this.font[index]);
    this.fontRef.text('ref');
    var canvasId = 'canvas' + index;
    var font = this.font[index];
    var checkElement = $('#check' + index);

    var str1 = '<img src="./image/';
    var str2 = '">';

    for (var i = 0; i < this.letter.length; i++) {
        console.log(str1 + this.getImageFileName(font, this.letter[i]) + str2);
        checkElement.append(str1 + this.getImageFileName(font, this.letter[i]) + str2);
    }

    setTimeout(function () {
        var canvas = document.getElementById(canvasId);
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillRect(0, 30, canvas.width, 1);
        ctx.fillRect(0, 75, canvas.width, 1);
        ctx.fillRect(0, 90, canvas.width, 1);
        ctx.fillRect(0, 100, canvas.width, 1);
        console.log(canvasId + ', ' + font);
    
        ctx.font = "50px '" + font + "'";
        ctx.fillText(this.letter.join(''), 0, 75);
    }.bind(this), 3000);
}

FontTester.prototype.printAll = function () {
    var str = '<span style="font-family: ';
    var str2 = '; font-size: 50px; vertical-align: top;">';
    var str3 = '</span>';

    for (var i = 0; i < this.font.length; i++) {
        $('.container').append(str + this.font[i] + str2 +this.letter.join(' ') + str3 + '<br>');
    }
}

FontTester.prototype.updateCanvasText = function (text, font) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillRect(0, 10, this.canvas.width, 1);
    this.ctx.fillRect(0, 25, this.canvas.width, 1);
    this.ctx.fillRect(0, 75, this.canvas.width, 1);
    this.ctx.fillRect(0, 90, this.canvas.width, 1);
    console.log(font);

    this.ctx.font = "50px '" + font + "'";
    this.ctx.fillText(text, 0, 75);
}

FontTester.prototype.updateCanvasSize = function (width, height) {
    console.log(this);
    this.updateCanvasText(this.letter[0], this.font[3]);

    // this.canvas.width = width;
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

$(document).ready(function(){
    var fontTester = new FontTester('#font-ref');

});

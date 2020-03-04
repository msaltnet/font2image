const config = {
    gradient: true
};

$(document).ready(function(){
    const fontRef = $('#font-ref');
    // for AoD Pro
    // const FONT_LIST = ['Audiowide', 'Montserrat', 'Orbitron', 'Acme'];
    const FONT_LIST = ['Audiowide', 'Montserrat', 'Orbitron', 'Michroma', 'Acme'];
    // const FONT_LIST = ['Montserrat'];
    // const LETTER_LIST = ['2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', '.', '-', '%'];
    // for App Watch
    // const LETTER_LIST = ['2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', '%'];
    const LETTER_LIST = ['2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', '.', '+', '-', '%', 'D', ':'];
    // const LETTER_LIST = ['2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', '.', '+', '-', '%', 'D', ':'];
    var colorCombination = [
        ["#12fff7", "#b3ffab"], // young green
        ["#f5efef", "#feada6"], // white tomato
        ["#fdffbf", "#d6bbff"], // ivory violet
        ["#f9f586", "#96fbc4"], //lemon green
        ["#00fcff", "#ff8e84"], //blue, tomato
        ["#fd4cff", "#68fdff"], //blue, viloet
        ["#46d8ff", "#1a73ff"], //blue, deep blue
        ["#fa709a", "#fee140"] //red, orange
        // for App Watch
        // ["#dddddd", "#c3c3c3"], //gray
        // ["#d33535", "#b62323"] //red
        //for AoD Pro
        // , ["#e0e0e0", "#e0e0e0"], // gray
        // ["#a0a0a0", "#a0a0a0"] // dark gray
    ];

    var colorIndex = 0;
    var currentFontIndex = 0;
    var currentLetterIndex = 0;
    var canvas = document.getElementById('canvas');
    var ctx = canvas.getContext('2d');
    var INTERVAL_ONE_DIGIT = 2000;

    startHacking();

    function hackingOneLetter(){
        if (currentFontIndex >= FONT_LIST.length)
            return;

        updateCanvasText(LETTER_LIST[currentLetterIndex], FONT_LIST[currentFontIndex], colorCombination[colorIndex]);

        colorIndex++;
        if (colorIndex >= colorCombination.length) {
            colorIndex = 0;
            currentLetterIndex++;
        }

        if (currentLetterIndex >= LETTER_LIST.length) {
            currentLetterIndex = 0;
            currentFontIndex++;
        }

        setTimeout(hackingOneLetter, INTERVAL_ONE_DIGIT);
    }

    function startHacking() {
        currentLetterIndex = 0;
        currentFontIndex = 0;
        setTimeout(hackingOneLetter, 3000);
    }

    function createMask() {
        return new Promise(function(resolve, reject) {
            const image = new Image(700, 240);
            ctx.globalCompositeOperation = "source-in";
            image.src = './mask.jpg';
            image.onload = function (e) {
                ctx.drawImage(this, 0, 0, this.width, this.height);
                resolve('ok');
            }; // Draw when image has loaded
        });
    };
    // font baseline 180 when 240, so ratio 180 / 240 = 0.75 * height
    function updateCanvasText(text, font, color) {
        console.log([font, text, currentFontIndex, currentLetterIndex].join(' : '));
        fontRef.css('font-family', font);
        fontRef.text(text);
        var colorIndex_local = colorIndex;

        setTimeout(function () {
            updateCanvasSize(fontRef.width(), fontRef.height());
            let baseline = 0.75 * fontRef.height();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
       
            //draw guide line
            // ctx.fillRect(0, 0, canvas.width, 1);
            // ctx.fillRect(0, 180, canvas.width, 1);
            // ctx.fillRect(0, 239, canvas.width, 1);
            // console.log(text + ', ' + font);
    
            ctx.font = "50px '" + font + "'";

            if (config.gradient) {
                var grd = ctx.createLinearGradient(canvas.width/2, 0, canvas.width/2, canvas.height);
                grd.addColorStop(0.2, color[0]);
                grd.addColorStop(0.8, color[1]);
                ctx.fillStyle = grd;
                ctx.fillText(text, 0, baseline);
            } else {
                ctx.fillStyle = 'white';
                ctx.fillText(text, 0, baseline);
            }

            if (config.gradient) {
                uploadFontImage(getImageFileName(font, text, colorIndex_local));
                return;
            }

            createMask()
            .then(result => {
                uploadFontImage(getImageFileName(font, text));
            });
        }, 500);
    }

    function updateCanvasSize(width, height) {
        console.log('canvas Update = ' + width + ' : ' + height);
        this.canvas.width = width;
        this.canvas.height = height;
    }
    
    function getImageFileName(font, text, color) {
        for (var i = 0; i < FONT_LIST.length; i++) {
            if (font == FONT_LIST[i])
                break;
        }
    
        if (text == '.') text = 'dot';
        else if (text == '%') text = 'percent';
        else if (text == '+') text = 'plus';
        else if (text == '-') text = 'minus';
        else if (text == ':') text = 'colon';
    
        return [i, text, color].join('_') + '.png';
    }
    
    function uploadFontImage(name) {
        var dataURL = canvas.toDataURL('image/png');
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
});

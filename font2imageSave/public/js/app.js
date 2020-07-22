const config = {
    gradient: true,
    masking: false
};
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
const COLORS = [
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
const INTERVAL_ONE_DIGIT = 2000;

var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');

function updateCanvasSize(canvas, width, height) {
    console.log('updateCanvasSize = ' + width + ' : ' + height);
    canvas.width = width;
    canvas.height = height;
}

function createImageFileName(fontIndex, text, colorIndex) {
    if (text == '.') text = 'dot';
    else if (text == '%') text = 'percent';
    else if (text == '+') text = 'plus';
    else if (text == '-') text = 'minus';
    else if (text == ':') text = 'colon';

    return [fontIndex, text, colorIndex].join('_') + '.png';
}

function uploadFontImageFromCanvas(canvas, name) {
    console.log('uploadFontImageFromCanvas : ' + name);
    var dataURL = canvas.toDataURL('image/png');
    var blobBin = atob(dataURL.split(',')[1]);
    var array = [];
    for(var i = 0; i < blobBin.length; i++) {
        array.push(blobBin.charCodeAt(i));
    }
    var file = new Blob([new Uint8Array(array)], {type: 'image/png'});

    var formdata = new FormData();
    formdata.append("imageFile", file, name);
    return $.ajax({
       url: "/api",
       type: "POST",
       data: formdata,
       processData: false,
       contentType: false,
       success: () => { console.log('Upload Success!')}
    });
}

async function startHacking() {
    for (var i = 0; i < FONT_LIST.length; i++) {
        for (var j = 0; j < COLORS.length; j++) {
            for (var k = 0; k < LETTER_LIST.length; k++) {
                console.log('hackingOneLetter ===================== START ' + [i, j, k].join(':'));
                await hackingOneLetter(i, j, k);
                console.log('hackingOneLetter --------------------- END');
            }
        }
    }
}

function hackingOneLetter(fontIndex, colorIndex, letterIndex){
    return updateCanvasText(
        LETTER_LIST[letterIndex],
        FONT_LIST[fontIndex],
        COLORS[colorIndex],
        createImageFileName(fontIndex, LETTER_LIST[letterIndex], colorIndex)
    );
}

function createMask() {
    console.log('createMask');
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

function updateRefFontElement(font, text) {
    console.log('updateRefFontElement');
    return new Promise(function(resolve, reject) {
        fontRef.css('font-family', font);
        fontRef.text(text);
        setTimeout(function (){
            resolve('ok');
        }, 2000);
    });
};

// font baseline 180 when 240, so ratio 180 / 240 = 0.75 * height
function updateCanvasText(text, font, color, filename) {
    console.log('updateCanvasText');
    console.log([font, text, color].join(' : '));

    return updateRefFontElement(font, text)
    .then(() => {
        updateCanvasSize(canvas, fontRef.width(), fontRef.height());
        let baseline = 0.75 * fontRef.height();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        //draw guide line
        // ctx.fillRect(0, 0, canvas.width, 1);
        // ctx.fillRect(0, 180, canvas.width, 1);
        // ctx.fillRect(0, 239, canvas.width, 1);
        // console.log(text + ', ' + font);
        ctx.font = "40px '" + font + "'";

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

        if (config.masking) {
            return createMask()
            .then(result => {
                return uploadFontImageFromCanvas(canvas, filename);
            });
        } else {
            return uploadFontImageFromCanvas(canvas, filename);
        }
    })
}

$(document).ready(function(){
    startHacking();
});

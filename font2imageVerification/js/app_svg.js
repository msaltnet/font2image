$(document).ready(function(){
    const fontRef = $('#font-ref');
    // const FONT_LIST = ['Audiowide', 'Montserrat', 'Orbitron', 'Acme'];
    // 1009 month -> week day
    const FONT_LIST = ['Montserrat']; //, 'Orbitron', 'Michroma', 'Acme', 'Audiowide'];
    const LETTER_LIST = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', '.', '+', '-', '%', 'D', ':'];

    // const FONT_LIST = ['Audiowide', 'Montserrat', 'Orbitron', 'Michroma', 'Acme'];
    // const LETTER_LIST = ['2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', '.', '-', '%'];
    // const LETTER_LIST = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', '.', '+', '-', '%', 'D', ':'];
    const COLOR_MAX = 1;
    startVerification();

    async function startVerification() {
        var index = 0;

        for (index = 0; index < FONT_LIST.length; index++) {
            await verifyOne(index);
        }

        for (index = 0; index < FONT_LIST.length; index++) {
            await verifyOne2(index);
        }
    }

    async function verifyOne(index) {
        fontRef.css('font-family', FONT_LIST[index]);
        fontRef.text('ref');
        var canvasId = 'canvas-' + index;
        var fontName = FONT_LIST[index];
        var checkingImageContainer = $('#check' + index);
        var isSvg = true;
        console.log(`Verify ${fontName} - ${fontName}`);
        updateImage('./image_svg/', isSvg, fontName, checkingImageContainer);
        await new Promise ((resolve, reject) => {
            setTimeout(() => {
                drawCanvas(canvasId, fontName);
                resolve('canvas draw');
            }, 1000);
        });
    }

    async function verifyOne2(index) {
        fontRef.css('font-family', FONT_LIST[index]);
        fontRef.text('ref');
        var canvasId = 'canvas2-' + index;
        var fontName = FONT_LIST[index];
        var checkingImageContainer = $('#check2' + index);
        var isSvg = false;
        console.log(`Verify ${fontName} - ${fontName}`);
        updateImage('./image/', isSvg, fontName, checkingImageContainer);
        await new Promise ((resolve, reject) => {
            setTimeout(() => {
                drawCanvas(canvasId, fontName);
                resolve('canvas draw');
            }, 1000);
        });
    }

    function updateImage(imagePath, isSvg, fontName, imageContainer) {
        var str1 = '<img src="' + imagePath;
        var str2 = '">';
        var ext = isSvg ? '.svg' : '.png';

        for (var j = 0; j < COLOR_MAX; j++) {
            for (var i = 0; i < LETTER_LIST.length; i++) {
                imageContainer.append(str1 + getImageFileName(fontName, LETTER_LIST[i], j) + ext + str2);
            }
        }

        imageContainer.append(fontName);
    }

    function drawCanvas(canvasId, fontName) {
        var canvas = document.getElementById(canvasId);
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        //draw guide line
        ctx.fillRect(0, 30, canvas.width, 1);
        ctx.fillRect(0, 75, canvas.width, 1);
        ctx.fillRect(0, 90, canvas.width, 1);
        ctx.fillRect(0, 100, canvas.width, 1);
        console.log(canvasId + ', ' + fontName);
    
        ctx.font = "50px '" + fontName + "'";
        ctx.fillText(LETTER_LIST.join(''), 0, 75);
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

        return [i, text, color].join('_');
    }
});

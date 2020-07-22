var makerjs = require('makerjs');

const svgElement = $('#svg-render');
const svgOutpuElement = $('#output-svg');
const fontNameLabelElement = $('#font-select');
const textLabelElement = $('#input-text');
const FONT_LIST = ['Audiowide']; //, 'Montserrat', 'Orbitron', 'Michroma', 'Acme'];
const FONT_URL_LIST = [
    "/font/Audiowide-Regular.ttf",
    ];
    // "/font/Montserrat-Regular.ttf",
//         "http://fonts.googleapis.com/css?family=Orbitron",
//     "http://fonts.googleapis.com/css?family=Audiowide",
//     "http://fonts.googleapis.com/css?family=Michroma",
//     "http://fonts.googleapis.com/css?family=Acme"
// ];
const LETTER_LIST = ['2'];//, '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'M', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', '.', '+', '-', '%', 'D', ':'];
const COLORS = [
    ["#12fff7", "#b3ffab"]];//, // young green
//     ["#f5efef", "#feada6"], // white tomato
//     ["#fdffbf", "#d6bbff"], // ivory violet
//     ["#f9f586", "#96fbc4"], //lemon green
//     ["#00fcff", "#ff8e84"], //blue, tomato
//     ["#fd4cff", "#68fdff"], //blue, viloet
//     ["#46d8ff", "#1a73ff"], //blue, deep blue
//     ["#fa709a", "#fee140"] //red, orange
// ];
const FONT_SIZE = 150;

var fontInfo = {
    maxHeight: 0,
    maxY: 0,
    marginTop: 0,
    marginBottom: 0,
    maxDepth: 0,
};

async function startHacking() {
    for (var i = 0; i < FONT_LIST.length; i++) {
        // console.log('start');
        await getMaxHeight(i);
        // console.log('end');
        for (var j = 0; j < COLORS.length; j++) {
            for (var k = 0; k < LETTER_LIST.length; k++) {
                // console.log('hackingOneLetter ===================== START ' + [i, j, k].join(':'));
                await hackingOneLetter(i, j, k);
                // console.log('hackingOneLetter --------------------- END');
            }
        }
    }
}

async function getMaxHeight(fontIndex) {
    var url = FONT_URL_LIST[fontIndex];
    return new Promise(function(resolve, reject) {
        opentype.load(url, function (err, font) {
            let maxHeight = 0;
            let maxDepth = 0;
            let maxY = 0;
            for (var k = 0; k < LETTER_LIST.length; k++) {
                let glyphs = font.stringToGlyphs(LETTER_LIST[k]);
                for (let i = 0; i < glyphs.length; i++) {
                    let height = glyphs[i].yMax - glyphs[i].yMin;
                    let depth = glyphs[i].yMin * -1;
                    maxHeight = height > maxHeight ? height : maxHeight;
                    maxDepth = depth > maxDepth ? depth : maxDepth;
                    maxY = glyphs[i].yMax > maxY ? glyphs[i].yMax : maxY;
                }
            }
            fontInfo.maxHeight = maxHeight;
            fontInfo.maxDepth = maxDepth;
            fontInfo.maxY = maxY;
            fontInfo.marginTop = Math.floor(maxHeight * 0.1);
            fontInfo.marginBottom = Math.floor(maxHeight * 0.1);
            console.log(fontInfo);
            resolve(fontInfo);
        });
    });
}

function createImageFileName(fontIndex, text, colorIndex) {
    if (text == '.') text = 'dot';
    else if (text == '%') text = 'percent';
    else if (text == '+') text = 'plus';
    else if (text == '-') text = 'minus';
    else if (text == ':') text = 'colon';

    return [fontIndex, text, colorIndex].join('_') + '.svg';
}

function uploadSvg(svgString, filename) {
    // console.log('uploadFontImageFromCanvas : ' + filename);
    var formdata = new FormData();
    formdata.append("imageFile", new File([new Blob([svgString])], filename));
    return $.ajax({
       url: "/api",
       type: "POST",
       data: formdata,
       processData: false,
       contentType: false,
       success: () => { }
    });
}

async function hackingOneLetter(fontIndex, colorIndex, letterIndex){
    await renderText(
        fontIndex,
        LETTER_LIST[letterIndex],
        colorIndex,
        FONT_SIZE);
    // console.log(svgOutpuElement.val());
    // console.log(createImageFileName(fontIndex, LETTER_LIST[letterIndex], colorIndex));
    uploadSvg(svgOutpuElement.val(), createImageFileName(fontIndex, LETTER_LIST[letterIndex], colorIndex));
}

function renderText(fontIndex, text, colorIndex, size, separate, bezierAccuracy) {
    var fontName = FONT_LIST[fontIndex];
    var url = FONT_URL_LIST[fontIndex];
    return new Promise(function(resolve, reject) {
        opentype.load(url, function (err, font) {
            //generate the text using a font
            let glyphs = font.stringToGlyphs(text);
            var textModel = new makerjs.models.Text(font, text, size, false, false, bezierAccuracy);
            // makerjs.path.move(textModel, [30, 0]);
            if (separate) {
                for (var i in textModel.models) {
                    textModel.models[i].layer = i;
                }
            }

            let ms = {
                models : {
                    s1: null,
                    s2: makerjs.model.move(textModel, [100, 0])
                }
            };

            var svg = makerjs.exporter.toSVG(ms);
            svg = replaceStrokeWithFill(svg, colorIndex);
            console.log(ms);
            let height = (/height="[0-9,.]*/).exec(svg);
            height = height[0].replace('height="', '');
            let maxY = 0;
            let minY = 1000;
            for (let i = 0; i < glyphs.length; i++) {
                maxY = glyphs[i].yMax > maxY ? glyphs[i].yMax : maxY;
                minY = glyphs[i].yMin < minY ? glyphs[i].yMin : minY;
            }
            let gHeight = maxY - minY;
            let ratio = gHeight/height;
            console.log(`Text ${text}, h ${height}, gh ${gHeight}, ratio ${ratio}`);
            let head = ratio * (fontInfo.marginTop + fontInfo.maxY - maxY);

            svgElement.html(svg);
            svgOutpuElement.val(svg);
            fontNameLabelElement.text(fontName);
            textLabelElement.text(text);
            resolve('ok');
        });
    });
};

async function test(){
    console.log('hit');
    await renderText(0, "2", 100, false);
    console.log('hit3');
}

function replaceStrokeWithFill(str, colorIndex) {
    let result = str.replace('stroke="#000" stroke-width="0.25mm"', '');
    result = result.replace('stroke:#000;stroke-width:0.25mm;', '');
    result = result.replace('fill:none', 'fill:url(#gradient)');
    result = result.replace('fill="none"', 'fill="url(#gradient)"');
    let insertPos = result.indexOf('<path');
    result = result.InsertAt(createGradientDefs(colorIndex), insertPos);
    return result;
}

function createGradientDefs(colorIndex) {
    return [
        '<linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">',
        '<stop offset="20%" stop-color="',
        COLORS[colorIndex][0],
        '"/><stop offset="100%" stop-color="',
        COLORS[colorIndex][1],
        '"/></linearGradient>'
    ].join('');
}

String.prototype.InsertAt = function (CharToInsert, Position) {
    return this.slice(0,Position) + CharToInsert + this.slice(Position)
}

$(document).ready(function(){
    startHacking();
    // hackingOneLetter(0,0,12);
});

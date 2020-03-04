$(document).ready(function(){
    const fontRef = $('#font-ref');
    const FONT_LIST = [
        'Audiowide', 
        'Montserrat', 
        'Orbitron', 
        'Michroma', 
        'Acme',
        'Baloo Chettan',
        'Karla', 
        'Varela Round',
        'M PLUS Rounded 1c',
        'Arvo', 
        'Righteous', 
        'Play', 
        'Sniglet', 
        'Cuprum', 
        'Russo One',
        'Arbutus Slab'
    ];
    const LETTER_LIST = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', '.', '+', '-', '%', 'D', ':'];
    drawText();

    function drawText() {

        for (let font of FONT_LIST) {
            let str = [
                '<div style="font-family: '
            ];

            str.push(font);
            str.push(';">1234567890<small>');
            str.push(font);
            str.push('</small><div>');
            fontRef.append(str.join(''));
        }
    }
});

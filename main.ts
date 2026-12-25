//% weight=100 color=#e63946 icon="\uf0a1" block="Giọng Nói Việt"
namespace vietTTS {
    let basePitch = 135;
    let speechSpeed = 110;

    //% block="cài đặt giọng Việt|cao độ %pitch|tốc độ %speed"
    //% pitch.min=90 pitch.max=220 pitch.defl=135
    //% speed.min=60 speed.max=200 speed.defl=110
    export function caiDatGiong(pitch: number, speed: number): void {
        basePitch = pitch;
        speechSpeed = speed;
    }

    //% block="đọc tiếng Việt (Telex) %text"
    //% text.defl="xin chaof"
    export function docTiengViet(text: string): void {
        let clean = text.toLowerCase().trim();
        let words = clean.split(" ");
        for (let w of words) {
            if (w.length > 0) {
                phatAmTiet(w);
                basic.pause(35);
            }
        }
    }

    function layTanSoNguyenAm(body: string): number {
        if (body.indexOf("aa") >= 0) return 610;
        if (body.indexOf("aw") >= 0) return 750;
        if (body.indexOf("ee") >= 0) return 760;
        if (body.indexOf("oo") >= 0) return 450;
        if (body.indexOf("ow") >= 0) return 650;
        if (body.indexOf("uw") >= 0) return 560;
        if (body.indexOf("a") >= 0) return 680;
        if (body.indexOf("e") >= 0) return 830;
        if (body.indexOf("i") >= 0 || body.indexOf("y") >= 0) return 860;
        if (body.indexOf("o") >= 0) return 480;
        if (body.indexOf("u") >= 0) return 400;
        return 600;
    }

    function phatAmTiet(word: string): void {
        let tone = 0;
        let lastChar = word.charAt(word.length - 1);
        let body = word;

        if (lastChar == "s") { tone = 1; body = word.substr(0, word.length - 1); }
        else if (lastChar == "f") { tone = 2; body = word.substr(0, word.length - 1); }
        else if (lastChar == "r") { tone = 3; body = word.substr(0, word.length - 1); }
        else if (lastChar == "x") { tone = 4; body = word.substr(0, word.length - 1); }
        else if (lastChar == "j") { tone = 5; body = word.substr(0, word.length - 1); }

        let firstChar = body.charAt(0);
        if ("bcdghklmnpqrstvx".indexOf(firstChar) >= 0) {
            phatPhuAm(firstChar);
        }

        let baseFormant = layTanSoNguyenAm(body);
        let duration = (tone == 5) ? Math.idiv(speechSpeed * 6, 10) : speechSpeed;
        let steps = 6;
        let stepTime = Math.idiv(duration, steps);

        for (let i = 0; i < steps; i++) {
            let pitchMult = 100;
            if (tone == 1) pitchMult = 100 + i * 8;
            else if (tone == 2) pitchMult = 100 - i * 5;
            else if (tone == 3) pitchMult = (i < 3) ? (95 - i * 6) : (80 + (i - 3) * 7);
            else if (tone == 4) {
                if (i == 2) { music.rest(15); continue; }
                pitchMult = 105 + i * 7;
            }
            else if (tone == 5) pitchMult = 85 - i * 7;

            let currentF0 = Math.idiv(basePitch * pitchMult, 100);
            let formFreq = baseFormant + currentF0;
            music.ringTone(formFreq);
            basic.pause(stepTime);
        }
        music.stopAllSounds();
    }

    function phatPhuAm(c: string): void {
        if ("stxckpq".indexOf(c) >= 0) {
            music.ringTone(2400);
            basic.pause(18);
        } else {
            music.ringTone(160);
            basic.pause(20);
        }
        music.stopAllSounds();
    }
}

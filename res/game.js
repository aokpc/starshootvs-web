const PIXI = globalThis.PIXI;
function p2m(password) {
    let str = "";
    password = decodeXYZ(password);
    for(let i = 0; i < password.length; i++){
        let s = password.substr(i, 1);
        let num = parseInt(s, 16);
        let bit = toBit(num, 4);
        str += bit;
    }
    return toMap(str);
}
function toMap(str) {
    str = checkSkin(str);
    const map = [];
    for(let j = 0; j < 16; j++){
        map[j] = [];
        for(let i = 16 * j; i < 16 * j + 16; i++){
            if (str.length < i) {
                map[j][i % 16] = 0;
                continue;
            }
            map[j][i % 16] = parseInt(str[i]);
        }
    }
    return map;
}
function checkSkin(bits) {
    var countPixel = 0;
    bits.split("").forEach((e)=>{
        if (e === "1") {
            countPixel += 1;
        }
    });
    if (countPixel > 16 * 2) {
        return bits;
    }
    return "1".repeat(16 * 16);
}
function toBit(num, size) {
    let s = num.toString(2);
    for(let i = 0; i < 999; i++){
        if (s.length >= size) {
            return s;
        }
        s = "0" + s;
    }
    return s;
}
function decodeXYZ(str) {
    return str.replace(/z/g, "00000000").replace(/y/g, "0000").replace(/x/g, "00").replace(/Z/g, "ffffffff").replace(/Y/g, "ffff").replace(/X/g, "ff");
}
const tasks = new Set();
let timer;
function ensureTimer() {
    if (timer !== undefined) return;
    timer = setInterval(()=>{
        const now = Date.now();
        for (const task of [
            ...tasks
        ]){
            if (task.cancelled) {
                tasks.delete(task);
                continue;
            }
            if (now >= task.next) {
                task.next += task.ms;
                if (task.next <= now) task.next = now + task.ms;
                try {
                    task.fn();
                } catch (e) {
                    console.error("tick task error", e);
                }
            }
        }
        if (tasks.size === 0 && timer !== undefined) {
            clearInterval(timer);
            timer = undefined;
        }
    }, 10);
}
function every(ms, fn) {
    const task = {
        ms,
        next: Date.now() + ms,
        fn,
        cancelled: false
    };
    tasks.add(task);
    ensureTimer();
    return ()=>{
        task.cancelled = true;
        tasks.delete(task);
    };
}
const del = ()=>[
        10000,
        0,
        0
    ];
function effect(callback) {
    return function(t) {
        callback(this);
        return [
            1401,
            0,
            0
        ];
    };
}
function kasoku(ddx = 0, ddy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
], dx = 0, dy = 0) {
    return (t)=>{
        t += add;
        return [
            (t * t * ddx + t * dx) / 10 * 4 + x,
            (t * t * ddy + t * dy) / 10 * 4 + y,
            size
        ];
    };
}
function kasoku1(ddx = 0, ddy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
], dx = 0, dy = 0) {
    return (t)=>{
        t += add;
        return [
            (t * t * t * ddx + t * t * dx) / 10 * 4 + x,
            (t * t * t * ddy + t * t * dy) / 10 * 4 + y,
            size
        ];
    };
}
function kasoku2(dx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            t * t * t * dx / 10 * 4 + x,
            t * t * dy / 10 * 4 + y,
            size
        ];
    };
}
function kasoku3(dx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            t * t * dx / 10 * 4 + x,
            t * t * t * dy / 10 * 4 + y,
            size
        ];
    };
}
function kasoku4(dx = 0, ddx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            (t * t * t * t * ddx + t * dx) / 10 * 4 + x,
            t * t * dy / 10 * 4 + y,
            size
        ];
    };
}
function kasoku5(dx = 0, ddx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            (t * t * t * ddx + t * dx) / 10 * 4 + x,
            t * t * dy / 10 * 4 + y,
            size
        ];
    };
}
function kasoku7(dx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            t ** 5 * dx + x,
            t ** 6 * dy + y,
            size
        ];
    };
}
function ruijo(dx = 0.2, dy = 0.3, size = 3) {
    return (t)=>{
        return [
            dx ** -(t / 80) * 100,
            t * t * dy,
            size
        ];
    };
}
function dFunc(dx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            t * dx / 10 * 4 + x,
            t * dy / 10 * 4 + y,
            size
        ];
    };
}
function dark(dy = 1.6, a = 35, b = 14, s = 5, size = 1.5, add = 0) {
    return function(t) {
        t += add;
        if (t % (4 * a + 2 * b) <= a) {
            return [
                0,
                t % (4 * a + 2 * b) * -dy + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= a + b) {
            return [
                0,
                a * -dy + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= 3 * a + b) {
            return [
                0,
                (2 * a + b - t % (4 * a + 2 * b)) * -dy + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= 3 * a + 2 * b) {
            return [
                0,
                -a * -dy + 0.4 * s * t,
                size
            ];
        } else {
            return [
                0,
                (t % (4 * a + 2 * b) - (4 * a + 2 * b)) * -dy + 0.4 * s * t,
                size
            ];
        }
    };
}
function dark2(z = 1, dy = 1.6, a = 35, b = 14, s = 5, size = 1.5, add = 0) {
    return function(t) {
        t += add;
        if (t % (4 * a + 2 * b) <= a) {
            return [
                z * dy * Math.cos(Math.PI / 6) * (t % (4 * a + 2 * b)),
                dy * Math.sin(Math.PI / 6) * (t % (4 * a + 2 * b)) + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= a + b) {
            return [
                z * dy * Math.cos(Math.PI / 6) * a,
                dy * Math.sin(Math.PI / 6) * a + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= 2 * a + b) {
            return [
                z * dy * Math.cos(Math.PI / 6) * (2 * a + b - t % (4 * a + 2 * b)),
                dy * Math.sin(Math.PI / 6) * (2 * a + b - t % (4 * a + 2 * b)) + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= 3 * a + b) {
            return [
                z * dy * Math.cos(Math.PI / 6) * (t % (4 * a + 2 * b) - (2 * a + b)),
                -dy * Math.sin(Math.PI / 6) * (t % (4 * a + 2 * b) - (2 * a + b)) + 0.4 * s * t,
                size
            ];
        } else if (t % (4 * a + 2 * b) <= 3 * a + 2 * b) {
            return [
                z * dy * Math.cos(Math.PI / 6) * a,
                -dy * Math.sin(Math.PI / 6) * a + 0.4 * s * t,
                size
            ];
        } else {
            return [
                z * dy * Math.cos(Math.PI / 6) * (4 * a + 2 * b - t % (4 * a + 2 * b)),
                -dy * Math.sin(Math.PI / 6) * (4 * a + 2 * b - t % (4 * a + 2 * b)) + 0.4 * s * t,
                size
            ];
        }
    };
}
function sena(dx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return function(t) {
        t += add;
        if (this.y > 1010 && !this.data) {
            this.by = 0;
            this.t = 1;
            this.data = true;
        }
        if (this.y < -10 && !this.data) {
            this.by = 0;
            this.t = 1;
            this.data = true;
        }
        return [
            t * dx / 10 * 4 + x,
            t * dy / 10 * 4 + y,
            size
        ];
    };
}
function dFunx(dx = 0, dy = 10, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        return [
            t * dx / 10 * 4 + x,
            t * dy / 10 * 4 + y,
            size * Math.sin(t * Math.PI / 20)
        ];
    };
}
function dCurve(θ = 0, dθ = 0, size = 3, speed = 7, [x, y] = [
    0,
    0
], add = 0, daen = 1) {
    return (t)=>{
        t += add;
        return [
            t * speed * Math.sin(θ + dθ * (t - add)) + x,
            t * speed * Math.cos(θ + dθ * (t - add)) * daen + y,
            size
        ];
    };
}
function dKaiten(θ = 0, dθ = 0.35, dy = 2, dx = 0, r = 5, dr = 0.13, size = 1.5, drx = 1, dry = 1, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            t * dx + drx * (r + dr * t) * Math.cos(θ + dθ * t) - x,
            t * dy + dry * (r + dr * t) * Math.sin(θ + dθ * t) - y,
            size
        ];
    };
}
function takino(θ = 0, dθ = 0.35, dy = 2, r = 5, dr = 0.13, size = 1.5, dry = 1, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            0 + x,
            t * dy + dry * (r + dr * t) * Math.sin(θ + dθ * t) + y,
            size
        ];
    };
}
function dKaitenFuncif(r = 13, dθ = -1 / 30 * Math.PI, θ = 4.5 / 6 * Math.PI, dθ2 = -1 / 30 * Math.PI, dx = 0, dy = 10, dx2 = 11, dy2 = 2, when = 60, add = 0, size = 3, [x, y] = [
    0,
    0
], dr = 0, dr2 = 0, s = 1) {
    return (t)=>{
        t += add;
        if (t <= when) {
            return [
                t * dx + t * ((r + dr * t) * Math.cos(θ + dθ * t)) + x,
                t * dy + t * ((r + dr * t) * Math.sin(θ + dθ * t)) + y,
                size
            ];
        } else {
            return [
                when * dx + when * ((r + dr * when + dr2 * (t - when) * s) * Math.cos(θ + dθ * when + dθ2 * (t - when) * s)) + x + (t - when) * s * dx2,
                when * dy + when * ((r + dr * when + dr2 * (t - when) * s) * Math.sin(θ + dθ * when + dθ2 * (t - when) * s)) + y + (t - when) * s * dy2,
                size
            ];
        }
    };
}
function KaitenFuncif(r = 13, θ = 4.5 / 6 * Math.PI, dθ = -1 / 30 * Math.PI, dθ2 = -1 / 30 * Math.PI, dx = 0, dy = 10, dx2 = 11, dy2 = 2, when = 60, add = 0, size = 3, [x, y] = [
    0,
    0
], dr = 0, dr2 = 0) {
    return (t)=>{
        t += add;
        if (t < when) {
            return [
                t * dx + (r + dr * t) * Math.cos(θ + dθ * t) + x,
                t * dy + (r + dr * t) * Math.sin(θ + dθ * t) + y,
                size
            ];
        } else {
            return [
                when * dx + (r + when * dr + dr2 * (t - when)) * Math.cos(θ + dθ * when + dθ2 * (t - when)) + (t - when) * dx2 + x,
                when * dy + (r + when * dr + dr2 * (t - when)) * Math.sin(θ + dθ * when + dθ2 * (t - when)) + (t - when) * dy2 + y,
                size
            ];
        }
    };
}
function dFuncif(dx = 0, dy = 10, dx2 = 11, dy2 = 2, when = 60, add = 0, size = 3, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        if (t <= when) {
            return [
                t * dx / 10 * 4 + x,
                t * dy / 10 * 4 + y,
                size
            ];
        } else {
            return [
                when * dx / 10 * 4 + x + dx2 * (t - when) / 10 * 4,
                when * dy / 10 * 4 + y + dy2 * (t - when) / 10 * 4,
                size
            ];
        }
    };
}
function dFuncifif(dx = 0, dy = 10, dx2 = 11, dy2 = 2, dx3 = 0, dy3 = 0, when = 60, when2 = 10, add = 0, size = 3, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        t += add;
        if (t <= when) {
            return [
                t * dx / 10 * 4 + x,
                t * dy / 10 * 4 + y,
                size
            ];
        } else if (t > when && t <= when + when2) {
            return [
                when * dx / 10 * 4 + x + dx2 * (t - when) / 10 * 4,
                when * dy / 10 * 4 + y + dy2 * (t - when) / 10 * 4,
                size
            ];
        } else {
            return [
                when * dx / 10 * 4 + x + dx2 * when2 / 10 * 4 + dx3 * (t - when - when2) / 10 * 4,
                when * dy / 10 * 4 + y + dy2 * when2 / 10 * 4 + dy3 * (t - when - when2) / 10 * 4,
                size
            ];
        }
    };
}
function xgiri1(s = 30, size = 5, o = 20) {
    return function(t) {
        this.bx = 625;
        if (t >= o) {
            return [
                700 / s * (t - o),
                840 / s * (t - o) - 30,
                size
            ];
        }
        return [
            0,
            -30,
            size
        ];
    };
}
function xgiri2(s = 30, size = 5, o = 20) {
    return function(t) {
        this.bx = 75;
        if (t >= o) {
            return [
                -700 / s * (t - o),
                840 / s * (t - o) - 30,
                size
            ];
        }
        return [
            0,
            -30,
            size
        ];
    };
}
function turumai1(s = 33, size = 3, o = 50) {
    return function(t) {
        this.bx = 250;
        if (t >= o) {
            return [
                -260 / s * (t - o),
                810 / s * (t - o),
                size
            ];
        }
        return [
            0,
            0,
            size
        ];
    };
}
function turumai2(s = 33, size = 3, o = 60) {
    return function(t) {
        this.bx = 450;
        if (t >= o) {
            return [
                260 / s * (t - o),
                810 / s * (t - o),
                size
            ];
        }
        return [
            0,
            0,
            size
        ];
    };
}
function turumai3(s = 33, size = 3, o = 70) {
    return function(t) {
        this.bx = 165;
        if (t >= o) {
            return [
                -470 / s * (t - o),
                810 / s * (t - o),
                size
            ];
        }
        return [
            0,
            0,
            size
        ];
    };
}
function turumai4(s = 33, size = 3, o = 80) {
    return function(t) {
        this.bx = 535;
        if (t >= o) {
            return [
                470 / s * (t - o),
                810 / s * (t - o),
                size
            ];
        }
        return [
            0,
            0,
            size
        ];
    };
}
function turumai5(s = 33, size = 3, o = 90) {
    return function(t) {
        this.bx = 80;
        if (t >= o) {
            return [
                -680 / s * (t - o),
                810 / s * (t - o),
                size
            ];
        }
        return [
            0,
            0,
            size
        ];
    };
}
function turumai6(s = 33, size = 3, o = 100) {
    return function(t) {
        this.bx = 620;
        if (t >= o) {
            return [
                680 / s * (t - o),
                810 / s * (t - o),
                size
            ];
        }
        return [
            0,
            0,
            size
        ];
    };
}
function longaim(s = 30, size = 3) {
    return function(t) {
        return [
            t * ((this.bx - 350) / s * ((950 - 500) * 2) / Math.sqrt((this.bx - 350) ** 2 + (this.by - 85) ** 2)),
            t * ((this.by - 85) / s * ((950 - 500) * 2) / Math.sqrt((this.bx - 350) ** 2 + (this.by - 85) ** 2)),
            size
        ];
    };
}
function shortaim(s = 30, size = 3) {
    return function(t) {
        const d = Math.sqrt(((this.bx - 350) * 2) ** 2 + ((this.by - 500) * 2) ** 2) || 1;
        return [
            t * ((this.bx - 350) * 2 / s * ((950 - 500) * 2) / d),
            t * ((this.by - 500) * 2 / s * ((950 - 500) * 2) / d),
            size
        ];
    };
}
function turnaim(s = 30, size = 3) {
    return function(t) {
        if (t === s / 2) {
            this.bx = 700 - this.bx;
        }
        return [
            -t * ((350 - this.bx) * 2 / s),
            -t * ((500 - this.by) * 2 / s),
            size
        ];
    };
}
function corneraim1(s = 30, size = 3) {
    return function(t) {
        return [
            t * (this.bx / s * ((950 - 500) * 2) / Math.sqrt((this.by - 80) ** 2 + this.bx ** 2)),
            t * ((this.by - 80) / s * ((950 - 500) * 2) / Math.sqrt((this.by - 80) ** 2 + this.bx ** 2)),
            size
        ];
    };
}
function corneraim2(s = 30, size = 3) {
    return function(t) {
        return [
            t * ((this.bx - 700) / s * ((950 - 500) * 2) / Math.sqrt((this.by - 80) ** 2 + (this.bx - 700) ** 2)),
            t * ((this.by - 80) / s * ((950 - 500) * 2) / Math.sqrt((this.by - 80) ** 2 + (this.bx - 700) ** 2)),
            size
        ];
    };
}
function mirror(dx = 0, dy = 10, size = 3) {
    return function(t, extra) {
        if (t * dy / 10 * 4 >= (extra?.y ?? this.parent.game.me.st.y) - 500) {
            return [
                2 * this.bx - 700 - t * dx / 10 * 4,
                t * dy / 10 * 4,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function center(dx = 0, dy = 10, size = 3) {
    return function(t, extra) {
        if (t * dy / 10 * 4 >= (extra?.y ?? this.parent.game.me.st.y) - 500) {
            return [
                this.bx - 350 - t * dx / 10 * 4,
                t * dy / 10 * 4,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function mirrorfusen(dx = 0, dy = 8.55, bsize = 1.5, tosize = 13) {
    return function(t, extra) {
        if (!this.data) {
            this.data = 0;
        }
        if (t * dy / 10 * 4 >= (extra?.y ?? this.parent.game.me.st.y) - 500 && bsize + (tosize - bsize) * (t - this.data) / 20 < tosize) {
            return [
                -((350 - this.bx) * 2) - t * dx / 10 * 4,
                t * dy / 10 * 4,
                bsize + (tosize - bsize) * (t - this.data) / 20
            ];
        } else if (bsize + (tosize - bsize) * (t - this.data) / 20 >= tosize) {
            return [
                -((350 - this.bx) * 2) - t * dx / 10 * 4,
                t * dy / 10 * 4,
                tosize
            ];
        }
        this.data = t;
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            bsize
        ];
    };
}
function sprit(dx = 0, dy = 10, size = 3, r = 1) {
    return function(t, extra) {
        if (t * dy / 10 * 4 >= (extra?.y ?? this.parent.game.me.st.y) - 500) {
            return [
                130 * r,
                t * dy / 10 * 4,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider1(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 >= (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                0,
                (extra?.y ?? this.parent.game.me.st.y) - 550,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider2(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 >= (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                0,
                (extra?.y ?? this.parent.game.me.st.y) - 550 + 30,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider3(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 > (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                0,
                (extra?.y ?? this.parent.game.me.st.y) - 550 - 30,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider4(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 > (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                15 * Math.sqrt(3),
                (extra?.y ?? this.parent.game.me.st.y) - 550 + 15,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider5(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 > (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                15 * Math.sqrt(3),
                (extra?.y ?? this.parent.game.me.st.y) - 550 - 15,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider6(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 > (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                -15 * Math.sqrt(3),
                (extra?.y ?? this.parent.game.me.st.y) - 550 + 15,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function spider7(dx = 0, dy = 10, size = 3, rl = 1, s = 100) {
    return function(t, extra) {
        if (t > 600) return [
            10000,
            0,
            0
        ];
        if (t * dy / 10 * 4 > (extra?.y ?? this.parent.game.me.st.y) - 550) {
            return [
                -15 * Math.sqrt(3),
                (extra?.y ?? this.parent.game.me.st.y) - 550 - 15,
                size
            ];
        }
        return [
            t * dx / 10 * 4,
            t * dy / 10 * 4,
            size
        ];
    };
}
function fusen(dx = 0, s = 10, bsize = 1, tosize = 3) {
    return function(t, extra) {
        if (!this.data) {
            this.data = 0;
        }
        if (t * s / 10 * 4 > (extra?.y ?? this.parent.game.me.st.y) - 520 && bsize + (tosize - bsize) * (t - this.data) / 43 < tosize) {
            return [
                t * dx / 10 * 4,
                t * s / 10 * 4,
                bsize + (tosize - bsize) * (t - this.data) / 43
            ];
        } else if (bsize + (tosize - bsize) * (t - this.data) / 43 >= tosize) {
            return [
                t * dx / 10 * 4,
                t * s / 10 * 4,
                tosize
            ];
        }
        this.data = t;
        return [
            t * dx / 10 * 4,
            t * s / 10 * 4,
            bsize
        ];
    };
}
function fuwa(dx = 0, dy = 0, kai = 0.05, z = 12, r = 65, size = 3, frame = 25, plus = 1) {
    return function(t) {
        if (t <= frame) {
            return [
                Math.sin(Math.PI * z / 180 + Math.PI * kai * t / 180) * r + dx / 10 * 4 * t - Math.sin(Math.PI * z / 180) * r,
                Math.cos(Math.PI * z / 180 + Math.PI * kai * t / 180) * r + (dy + plus) / 10 * 4 * t - Math.cos(Math.PI * z / 180) * r,
                size
            ];
        }
        {
            return [
                Math.sin(Math.PI * z / 180 + Math.PI * kai * t / 180) * r + dx / 10 * 4 * t - Math.sin(Math.PI * z / 180) * r,
                Math.cos(Math.PI * z / 180 + Math.PI * kai * t / 180) * r + dy / 10 * 4 * t + plus * frame / 10 * 4 - Math.cos(Math.PI * z / 180) * r,
                size
            ];
        }
    };
}
function curve(h = 1, w = 1.1, s = 13, size = 3, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            -Math.sin(t * w / 5.7) * h * 50 + x,
            t * s / 10 * 4 + y,
            size
        ];
    };
}
function yoic(dx = 10, h = 1, w = 1.1, s = 13, size = 3, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            -Math.sin(t * w / 5.7) * h * 50 + x + t * dx / 10 * 4,
            t * s / 10 * 4 + y,
            size
        ];
    };
}
function wave(h = 1, w = 1.1, s = 13, size = 3, x = 0, y = 0) {
    return function(t) {
        this.bx = x;
        this.by = y;
        return [
            -Math.sin(t * w / 5.7) * h * 50,
            t * s / 10 * 4,
            size
        ];
    };
}
function swim(h = 1, w = 1.1, s = 13, size = 3, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            -Math.sin(t * w / 5.7) * h * 50 * t + x,
            t * s / 10 * 4 + y,
            size
        ];
    };
}
function ago(h = 1, w = 1.1, s = 13, size = 3, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            -Math.abs(Math.sin(t * w / 5.7) * h * 50) + x,
            t * s / 10 * 4 + y,
            size
        ];
    };
}
function damashi(s = 19, l = 0, size = 3, w = 1) {
    if (l) {
        return function(t, extra) {
            if (!this.data) {
                this.data = 0;
            }
            if (t * s / 10 * 4 > ((extra?.y ?? this.parent.game.me.st.y) - 500) * 2 * 0.5) {
                return [
                    w * (t - this.data),
                    t * s / 10 * 4,
                    size
                ];
            }
            this.data = t;
            return [
                0,
                t * s / 10 * 4,
                size
            ];
        };
    } else {
        return function(t, extra) {
            if (!this.data) {
                this.data = 0;
            }
            if (t * s / 10 * 4 > ((extra?.y ?? this.parent.game.me.st.y) - 500) * 2 * 0.5) {
                return [
                    -w * (t - this.data),
                    t * s / 10 * 4,
                    size
                ];
            }
            this.data = t;
            return [
                0,
                t * s / 10 * 4,
                size
            ];
        };
    }
}
function yura2(h = 1, w = 1.1, s = 1, size = 3, dy = 0, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            -Math.sin(t * w / 20) * h + x,
            1 / (s * w) * (10 * Math.sin(t * w / 10) + t * w) + y + t * dy,
            size
        ];
    };
}
function charge(s = 0.5, size = 3) {
    return (t)=>{
        if (t > 240) return [
            10000,
            0,
            0
        ];
        return [
            0,
            1600 - s * 16000 / (t / 30 + 10 * s),
            size
        ];
    };
}
function rokuro(q = 112, dr = 0.45, p = 35, kaiten = 0.05, dy = 3, size = 3, z = 0, when = 10) {
    return (t)=>{
        if (t < when) {
            return [
                (q - dr * when) / 2 * Math.sin(t * Math.PI * 0.1 + 1 / 2 * Math.PI) - (q - dr * when) / 2,
                -((p - when * dr / 10) / 2) * Math.cos(t * Math.PI * 0.1 + 1 / 2 * Math.PI) + z + dy * t,
                size
            ];
        }
        return [
            (q - dr * (t - when)) * Math.sin((t - when) * Math.PI * kaiten - 1 / 2 * Math.PI),
            -(p - (t - when) * dr / 10) * Math.cos((t - when) * Math.PI * kaiten - 1 / 2 * Math.PI) + z + dy * t,
            size
        ];
    };
}
function delay(time, f) {
    return function(t, extra) {
        if (time > t) {
            this.data = t;
            return [
                700,
                0,
                0
            ];
        } else {
            return f.call(this, t - this.data, extra);
        }
    };
}
function syuki(param, count) {
    return function(t, extra) {
        return param[extra.count % count].call(this, t, extra);
    };
}
function X(param) {
    return function(t, extra) {
        if (extra && extra?.cost) {
            return param[extra.cost].call(this, t, extra);
        } else {
            return [
                10000,
                0,
                0
            ];
        }
    };
}
function huurie(x = 100, dx = 1, size = 3) {
    return (t)=>{
        return [
            -(4 * x / Math.PI) * (Math.sin(t * dx / 9) + Math.sin(t * dx * 3 / 9) / 3 + Math.sin(t * dx * 5 / 9) / 5 + Math.sin(t * dx * 7 / 9) / 7 + Math.sin(t * dx * 9 / 9) / 9),
            t * dx * Math.PI * 3,
            size
        ];
    };
}
function snake(size = 1.5, dy = 120 / 18, dx = 1.2, a = 18, b = 30, c = 25, add = 0) {
    return function(t) {
        t += add;
        if (t % (2 * a + 2 * b + 2 * c) <= a) {
            return [
                0,
                t % (2 * a + 2 * b + 2 * c) * dy + 2 * a * ((t - t % (2 * a + 2 * b + 2 * c)) / (2 * a + 2 * b + 2 * c)) * dy,
                size
            ];
        } else if (t % (2 * a + 2 * b + 2 * c) <= a + b) {
            return [
                0,
                a * dy + 2 * a * ((t - t % (2 * a + 2 * b + 2 * c)) / (2 * a + 2 * b + 2 * c)) * dy,
                size
            ];
        } else if (t % (2 * a + 2 * b + 2 * c) <= a + b + c) {
            return [
                -dx * (t % (2 * a + 2 * b + 2 * c) - a - b),
                a * dy + 2 * a * ((t - t % (2 * a + 2 * b + 2 * c)) / (2 * a + 2 * b + 2 * c)) * dy,
                size
            ];
        } else if (t % (2 * a + 2 * b + 2 * c) <= 2 * a + b + c) {
            return [
                -dx * c,
                (t % (2 * a + 2 * b + 2 * c) - b - c) * dy + 2 * a * ((t - t % (2 * a + 2 * b + 2 * c)) / (2 * a + 2 * b + 2 * c)) * dy,
                size
            ];
        } else if (t % (2 * a + 2 * b + 2 * c) <= 2 * a + 2 * b + c) {
            return [
                -dx * c,
                2 * a * dy + 2 * a * ((t - t % (2 * a + 2 * b + 2 * c)) / (2 * a + 2 * b + 2 * c)) * dy,
                size
            ];
        } else {
            return [
                -dx * c + dx * (t % (2 * a + 2 * b + 2 * c) - (2 * a + 2 * b + c)),
                2 * a * dy + 2 * a * ((t - t % (2 * a + 2 * b + 2 * c)) / (2 * a + 2 * b + 2 * c)) * dy,
                size
            ];
        }
    };
}
function inazuma(dy = 0.45, size = 3, x = 45, speed = 8, add = 3) {
    return (t)=>{
        t += add;
        return [
            8 * x / (Math.PI * Math.PI) * (Math.sin(t * dy / 2) - Math.sin(t * dy * 3 / 2) / 9 + Math.sin(t * dy * 5 / 2) / 25 - Math.sin(t * dy * 7 / 2) / 49 + Math.sin(t * dy * 9 / 2) / 81 - Math.sin(t * dy * 11 / 2) / 121 + Math.sin(t * dy * 13 / 2) / 169 - Math.sin(t * dy * 15 / 2) / 225 + Math.sin(t * dy * 17 / 2) / 289 - Math.sin(t * dy * 19 / 2) / 361 + Math.sin(t * dy * 21 / 2) / 441),
            t * dy * Math.PI * speed - 70,
            size
        ];
    };
}
function shinaru(speed = 10, s = 2500, z = 0, w = 700, size = 12, [x, y] = [
    0,
    -50
]) {
    return (t)=>{
        return [
            -(1 / s) * (t * speed - z) * (t * speed - w) + x,
            t * speed + y,
            size
        ];
    };
}
function daen2(p = 360, q = 40, speed = 0.015, size = 3, z = 300, θ = 2, add = 0) {
    return (t)=>{
        t += add;
        if (t * speed <= θ + 0.02) {
            return [
                q * Math.sin(t * Math.PI * speed),
                -p * Math.cos(t * Math.PI * speed) + z,
                size
            ];
        } else θ <= t * speed + 0.02;
        {
            return [
                0,
                -140000000,
                size
            ];
        }
    };
}
function darkmat(θ = Math.PI / 12, ddy = 1, dθ2 = 3 * Math.PI / 256, dθ = 3 * Math.PI / 256, k = 1.8, t1 = 0.65, t2 = 1.05, t3 = 1.6, a = 280, b = -210, c = 270, size = 1.7, [x, y] = [
    0,
    -50
]) {
    return function(t) {
        if (t / 40 <= t1) {
            return [
                -a * (t / 40 * (t / 40 - 1.2)) * Math.cos(θ + dθ * t) + x,
                -a * (t / 40 * (t / 40 - 1.2)) * Math.sin(θ + dθ * t) + y,
                size
            ];
        } else if (t1 < t / 40 && t / 40 <= t2) {
            return [
                (-a * (t1 * (t1 - 1.2)) + b * ((t / 40 - t1) * 2 / 3)) * Math.cos(θ + dθ * t1 * 40 + k * dθ * (t - t1 * 40)) + x,
                (-a * (t1 * (t1 - 1.2)) + b * ((t / 40 - t1) * 2 / 3)) * Math.sin(θ + dθ * t1 * 40 + k * dθ * (t - t1 * 40)) + y,
                size
            ];
        } else if (t2 < t / 40 && t / 40 <= t3) {
            return [
                (-a * (t1 * (t1 - 1.2)) + b * ((t2 - t1) * 2 / 3) + c * (t / 40 - t2)) * Math.cos(θ + dθ * t1 * 40 + k * dθ * (t - t1 * 40)) + x,
                (-a * (t1 * (t1 - 1.2)) + b * ((t2 - t1) * 2 / 3) + c * (t / 40 - t2)) * Math.sin(θ + dθ * t1 * 40 + k * dθ * (t - t1 * 40)) + y,
                size
            ];
        } else {
            return [
                (-a * (t1 * (t1 - 1.2)) + b * ((t2 - t1) * 2 / 3) + c * (t3 - t2) + 150 * (ddy - 0.85) * (t - t3 * 40) * (t / 40 - t3)) * Math.cos(θ + dθ * t3 * 40 + (k - 1) * dθ * (t3 - t1) * 40 + (dθ2 + 0.25) * (t - t3 * 40) / 80) + x,
                (-a * (t1 * (t1 - 1.2)) + b * ((t2 - t1) * 2 / 3) + c * (t3 - t2) + 150 * (ddy - 0.85) * (t - t3 * 40) * (t / 40 - t3)) * Math.sin(θ + dθ * t3 * 40 + (k - 1) * dθ * (t3 - t1) * 40 + (dθ2 + 0.25) * (t - t3 * 40) / 80) + 10 * (t - t3 * 40) + 2100 * (ddy - 0.2) * (t / 40 - t3) * (t / 40 - t3) + y,
                size
            ];
        }
    };
}
function tubo(d = 1, speed = 4.2, size = 3, [x, y] = [
    0,
    -20
], add = -4, a = 6.2) {
    return (t)=>{
        t += add;
        return [
            d * a * (t / 40) * (t * (t / 20 - 17) / 40 + 40) + x,
            t * speed + y,
            size
        ];
    };
}
function nizikansu(speed = 7.5, p = 0, q = 100, size = 3, r = 4500, [x, y] = [
    0,
    0
]) {
    return (t)=>{
        return [
            -((t * speed - p) * (t * speed - q)) / r + x,
            t * speed + y,
            size
        ];
    };
}
function load_skill(star) {
    star.skill = [
        skillById(star.skill_select[0]),
        skillById(star.skill_select[1]),
        skillById(star.skill_select[2])
    ];
    star.skill_gage[0].innerText = star.skill[0].name;
    star.skill_gage[1].innerText = star.skill[1].name;
    star.skill_gage[2].innerText = star.skill[2].name;
    star.skill_gage_cost[0].innerText = star.skill[0].X ? "X" : star.skill[0].cost + "";
    star.skill_gage_cost[1].innerText = star.skill[1].X ? "X" : star.skill[1].cost + "";
    star.skill_gage_cost[2].innerText = star.skill[2].X ? "X" : star.skill[2].cost + "";
    p_skill(star);
}
function p_skill(star) {
    const pStatus = [
        '<span class="pstar2">　　</span>',
        '<span class="pstar">　　</span>'
    ];
    star.skill_gage_cost[0].innerText = star.skill[0].X ? "X" : star.skill[0].cost + "";
    star.skill_gage_cost[1].innerText = star.skill[1].X ? "X" : star.skill[1].cost + "";
    star.skill_gage_cost[2].innerText = star.skill[2].X ? "X" : star.skill[2].cost + "";
    if (star.st.p < star.skill[1].p) {
        star.skill_gage_cost[1].innerHTML = pStatus[1].repeat(star.st.p);
        star.skill_gage_cost[1].innerHTML += pStatus[0].repeat(star.skill[1].p - star.st.p);
    }
    if (star.st.p < star.skill[1].p + star.skill[2].p) {
        star.skill_gage_cost[2].innerHTML = pStatus[1].repeat(star.st.p - star.skill[1].p > 0 ? star.st.p - star.skill[1].p : 0);
        star.skill_gage_cost[2].innerHTML += pStatus[0].repeat(star.skill[1].p + star.skill[2].p - star.st.p < star.skill[2].p ? star.skill[1].p + star.skill[2].p - star.st.p : star.skill[2].p);
    }
}
const skill_list = [
    {
        id: 0,
        p: 0,
        cost: 1,
        name: "しょぼショット",
        shots: [
            {
                func: dFunc(0, 6.2, 3)
            }
        ]
    },
    {
        id: 1,
        p: 2,
        cost: 5,
        name: "トリプルスター",
        shots: [
            {
                func: dFunc(15 * Math.sin(16.87 / 180 * Math.PI), 15 * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(0, 15, 5, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(-15 * Math.sin(16.87 / 180 * Math.PI), 15 * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            }
        ]
    },
    {
        id: 2,
        p: 2,
        cost: 7,
        name: "プチだんまく",
        shots: puchidanmaku()
    },
    {
        id: 3,
        p: 0,
        cost: 2,
        name: "ショット",
        shots: [
            {
                func: dFunc(0, 17, 3)
            }
        ]
    },
    {
        id: 4,
        p: 2,
        cost: 3,
        name: "だましレフト",
        shots: [
            {
                func: damashi(17, 1, 3, 1.7),
                delay: 0
            }
        ]
    },
    {
        id: 5,
        p: 2,
        cost: 7,
        name: "スピードショット",
        shots: [
            {
                func: dFunc(0, 46.5, 3, 0, [
                    0,
                    10
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 6,
        p: 0,
        cost: 2,
        name: "カーブショット",
        shots: [
            {
                func: curve(0.98, 0.93, 12.21),
                delay: 0
            }
        ]
    },
    {
        id: 7,
        p: 2,
        cost: 5,
        name: "さんれんぱつ",
        shots: [
            {
                func: dFunc(0, 18.8, 3),
                delay: 0
            },
            {
                func: dFunc(0, 18.8, 3),
                delay: 170
            },
            {
                func: dFunc(0, 18.8, 3),
                delay: 320
            }
        ]
    },
    {
        id: 8,
        p: 2,
        cost: 8,
        name: "はっぽんあし",
        shots: [
            {
                func: dFunc(0.00, 14, 3, 0, [
                    0,
                    10
                ]),
                delay: 270
            },
            {
                func: curve(0.40, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 415
            },
            {
                func: curve(0.80, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 560
            },
            {
                func: curve(1.20, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 705
            },
            {
                func: curve(1.60, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 850
            },
            {
                func: curve(2.00, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 995
            },
            {
                func: curve(2.40, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 1140
            },
            {
                func: curve(2.80, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 1285
            }
        ]
    },
    {
        id: 9,
        p: 0,
        cost: 2,
        name: "オバケショット",
        shots: [
            {
                func: dFunc(0, 14.28, 3),
                obake: true
            }
        ]
    },
    {
        id: 10,
        p: 2,
        cost: 3,
        name: "オバケカーブ",
        shots: [
            {
                func: curve(-0.98, 0.928, 12.21, 3),
                obake: true
            }
        ]
    },
    {
        id: 11,
        p: 2,
        cost: 8,
        name: "オバケファイブ",
        shots: five(22.3125, false, 300, true)
    },
    {
        id: 12,
        p: 0,
        cost: 2,
        name: "ドリルショット",
        shots: [
            {
                func: dFunc(0, 14.28, 3),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 13,
        p: 1,
        cost: 2,
        name: "スロードリル",
        shots: [
            {
                func: dFunc(0, 2.54, 3),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 14,
        p: 3,
        cost: 8,
        name: "ドリルファイブ",
        shots: five(24.62, true)
    },
    {
        id: 15,
        p: 0,
        cost: 2,
        name: "ヘヴィショット",
        shots: [
            {
                func: dFunc(0, 9, 9.9),
                delay: 0
            }
        ]
    },
    {
        id: 16,
        p: 3,
        cost: 5,
        name: "スーパーヘヴィ",
        shots: [
            {
                func: dFunc(0, 10.2, 20.5),
                delay: 0
            }
        ]
    },
    {
        id: 17,
        p: 2,
        cost: 9,
        name: "だんまく",
        shots: danmaku()
    },
    {
        id: 18,
        p: 0,
        cost: 1,
        name: "プチショット",
        shots: [
            {
                func: dFunc(0, 8.13, 1.5),
                delay: 0
            }
        ]
    },
    {
        id: 19,
        p: 1,
        cost: 2,
        name: "プチツイン",
        shots: [
            {
                func: dFunc(8.05 * Math.sin(16.69 / 180 * Math.PI), 8.05 * Math.cos(16.69 / 180 * Math.PI), 1.5),
                delay: 0
            },
            {
                func: dFunc(-8.05 * Math.sin(16.69 / 180 * Math.PI), 8.05 * Math.cos(16.69 / 180 * Math.PI), 1.5),
                delay: 0
            }
        ]
    },
    {
        id: 20,
        p: 2,
        cost: 6,
        name: "ジャンボふうせん",
        shots: [
            {
                func: fusen(0, 8.11, 1.5, 31),
                delay: 0
            }
        ]
    },
    {
        id: 21,
        p: 0,
        cost: 1,
        name: "ナメショット",
        shots: [
            {
                func: curve(0.45, 0.95, 2.56),
                delay: 0
            }
        ]
    },
    {
        id: 22,
        p: 1,
        cost: 4,
        name: "ナメヘヴィ",
        shots: [
            {
                func: curve(0.6, 0.7, 3.2, 10),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 23,
        p: 2,
        cost: 6,
        name: "ナメスプレッド",
        shots: name_spread()
    },
    {
        id: 24,
        p: 0,
        cost: 1,
        name: "ふわふわショット",
        shots: [
            {
                func: fuwafuwa()
            }
        ]
    },
    {
        id: 25,
        p: 1,
        cost: 3,
        name: "ヒツジをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 38);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 26,
        p: 2,
        cost: 8,
        name: "ふわふわスター",
        shots: [
            {
                func: fuwastar1(),
                delay: 300
            },
            {
                func: fuwastar2(),
                delay: 300
            },
            {
                func: fuwastar3(),
                delay: 300
            },
            {
                func: fuwastar4(),
                delay: 300
            },
            {
                func: fuwastar5(),
                delay: 300
            }
        ]
    },
    {
        id: 27,
        p: 0,
        cost: 2,
        name: "ゆらゆらショット",
        shots: [
            {
                func: yura2(65, 1.47, 100, 3, 4, [
                    0,
                    0
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 28,
        p: 2,
        cost: 5,
        name: "イカスプレッド",
        shots: i_spread()
    },
    {
        id: 29,
        p: 2,
        cost: 10,
        name: "じゅっぽんあし",
        shots: [
            {
                func: dFunc(0.00, 68 / 3, 3, 0, [
                    0,
                    10
                ]),
                delay: 300
            },
            {
                func: curve(0.375, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 460
            },
            {
                func: curve(0.750, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 620
            },
            {
                func: curve(1.125, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 780
            },
            {
                func: curve(1.500, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 940
            },
            {
                func: curve(1.875, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 1100
            },
            {
                func: curve(2.250, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 1260
            },
            {
                func: curve(2.625, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 1420
            },
            {
                func: curve(3.000, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 1580
            },
            {
                func: curve(3.375, 0.97, 68 / 3, 3, [
                    0,
                    10
                ]),
                delay: 1740
            }
        ]
    },
    {
        id: 30,
        p: 0,
        cost: 3,
        name: "ヘヴィドリル",
        shots: [
            {
                func: dFunc(0, 12.2, 11.5),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 31,
        p: 1,
        cost: 5,
        name: "ライオンボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 14);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 32,
        p: 4,
        cost: 10,
        name: "ハイパーショット",
        shots: [
            {
                func: dFunc(0, 44.625, 25),
                delay: 2500,
                drill: true,
                texture: "BOX"
            }
        ]
    },
    {
        id: 33,
        p: 0,
        cost: 2,
        name: "ショートエイム",
        shots: [
            {
                func: shortaim(95)
            }
        ]
    },
    {
        id: 34,
        p: 2,
        cost: 2,
        name: "ロングエイム",
        shots: [
            {
                func: longaim(95)
            }
        ]
    },
    {
        id: 35,
        p: 2,
        cost: 4,
        name: "ターンエイム つかうな",
        shots: [
            {
                func: turnaim(60)
            }
        ]
    },
    {
        id: 36,
        p: 0,
        cost: 2,
        name: "スイム",
        shots: [
            {
                func: swim(0.013, 0.5, 9.7, 3),
                delay: 0
            }
        ]
    },
    {
        id: 37,
        p: 2,
        cost: 5,
        name: "ソナー",
        shots: [
            {
                func: dFunc(0, 18, 1.5, 0, [
                    0,
                    -20
                ]),
                delay: 0
            },
            {
                func: dFuncif(9, 9, 0, 18, 30, 0, 1.5, [
                    0,
                    -20
                ]),
                delay: 0
            },
            {
                func: dFuncif(-9, 9, 0, 18, 30, 0, 1.5, [
                    0,
                    -20
                ]),
                delay: 0
            },
            {
                func: KaitenFuncif(0, 3 / 4 * Math.PI, 0.01, 0.075, 0, 3.6, 0, 7.2, 30, 0, 1.5, [
                    0,
                    -20
                ], 0.7, 0),
                delay: 0
            },
            {
                func: dFuncif(0, 0, 0, 18, 30, 0, 1.5, [
                    0,
                    -20
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 38,
        p: 2,
        cost: 6,
        name: "ぎょらい",
        shots: [
            {
                func: kasoku(0, 1.3, 6.5, 0, [
                    113,
                    -100
                ]),
                delay: 400
            },
            {
                func: kasoku(0, 1.3, 6.5, 0, [
                    -113,
                    -100
                ]),
                delay: 400
            }
        ]
    },
    {
        id: 39,
        p: 0,
        cost: 1,
        X: true,
        name: "てんびんショット",
        shots: [
            {
                func: X({
                    1: dFunc(0, 9.3, 1.5),
                    2: dFunc(0, 9.3, 5),
                    3: dFunc(0, 11, 15),
                    4: dFunc(0, 12, 19),
                    5: dFunc(0, 13, 23),
                    6: dFunc(0, 13, 23),
                    7: dFunc(0, 12, 19),
                    8: dFunc(0, 11, 15),
                    9: dFunc(0, 9.3, 5),
                    10: dFunc(0, 9.3, 1.5)
                }),
                delay: 0
            }
        ]
    },
    {
        id: 40,
        p: 2,
        cost: 6,
        name: "デルタ",
        shots: [
            {
                func: KaitenFuncif(0, 12 / 24 * Math.PI, -0.004 * Math.PI, -0.004 * Math.PI, 0, 2.5, 0, 2.5, 0.25 / 0.004, 0, 1.5, [
                    0,
                    -65
                ], 3, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, -4 / 24 * Math.PI, -0.004 * Math.PI, -0.004 * Math.PI, 0, 2.5, 0, 2.5, 0.25 / 0.004, 0, 1.5, [
                    0,
                    -65
                ], 3, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 28 / 24 * Math.PI, -0.004 * Math.PI, -0.004 * Math.PI, 0, 2.5, 0, 2.5, 0.25 / 0.004, 0, 1.5, [
                    0,
                    -65
                ], 3, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, -12 / 24 * Math.PI, -0.004 * Math.PI, -0.004 * Math.PI, 0, 2.5, 0, 2.5, 0.25 / 0.004, 0, 1.5, [
                    0,
                    -65
                ], 1.5, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 4 / 24 * Math.PI, -0.004 * Math.PI, -0.004 * Math.PI, 0, 2.5, 0, 2.5, 0.25 / 0.004, 0, 1.5, [
                    0,
                    -65
                ], 1.5, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 20 / 24 * Math.PI, -0.004 * Math.PI, -0.004 * Math.PI, 0, 2.5, 0, 2.5, 0.25 / 0.004, 0, 1.5, [
                    0,
                    -65
                ], 1.5, 0),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 41,
        p: 2,
        cost: 9,
        name: "ヘキサ",
        shots: [
            {
                func: KaitenFuncif(0, 12 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 8.9, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, -4 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 8.9, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 28 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 8.9, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, -12 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 8.9, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 4 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 8.9, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 20 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 8.9, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 16 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 4.45, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 0 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 4.45, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 32 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 4.45, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, -8 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 4.45, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 8 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 4.45, 0),
                delay: 100,
                drill: true
            },
            {
                func: KaitenFuncif(0, 24 / 24 * Math.PI, 0.0052 * Math.PI, 0.0052 * Math.PI, 0, 2.7, 0, 2.7, 1 / 6 / 0.0052, 0, 1.5, [
                    0,
                    -65
                ], 4.45, 0),
                delay: 100,
                drill: true
            }
        ]
    },
    {
        id: 42,
        p: 0,
        cost: 2,
        name: "ピエロショット",
        shots: [
            {
                func: dFunc(0, 17, 3),
                delay: 0
            }
        ]
    },
    {
        id: 43,
        p: 2,
        cost: 4,
        name: "ミラーショット",
        shots: [
            {
                func: mirror(0, 17, 3),
                delay: 0
            }
        ]
    },
    {
        id: 44,
        p: 2,
        cost: 5,
        name: "だましダブル",
        shots: [
            {
                func: damashi(17, 1, 3, 1.6),
                delay: 0
            },
            {
                func: damashi(17, 0, 3, 1.6),
                delay: 0
            }
        ]
    },
    {
        id: 45,
        p: 0,
        cost: 2,
        name: "よいどれショット",
        shots: [
            {
                func: yoidore(),
                delay: 0
            }
        ]
    },
    {
        id: 46,
        p: 1,
        cost: 4,
        name: "カピバラをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 17);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 47,
        p: 2,
        cost: 8,
        name: "よいどれラッシュ",
        shots: rush(80 / 71)
    },
    {
        id: 48,
        p: 0,
        cost: 3,
        name: "ドリルカーブ",
        shots: [
            {
                func: curve(1.5, 0.89, 10.273),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 49,
        p: 2,
        cost: 5,
        name: "ムーンサルト",
        shots: [
            {
                func: nizikansu(16.605 * 0.4, 0, 625, 3, -320, [
                    0,
                    0
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 50,
        p: 2,
        cost: 8,
        name: "ムーンスプレッド",
        shots: m_spread(-1)
    },
    {
        id: 51,
        p: 0,
        cost: 3,
        name: "あわショット",
        shots: [
            {
                func: dFunc(0, 4.08, 1.5),
                delay: 0
            },
            {
                func: dFunc(0, 9.18, 1.5),
                delay: 0
            },
            {
                func: dFunc(0, 14.28, 1.5),
                delay: 0
            }
        ]
    },
    {
        id: 52,
        p: 2,
        cost: 6,
        name: "あわスプレー",
        shots: awasp()
    },
    {
        id: 53,
        p: 2,
        cost: 8,
        name: "あわはなび",
        shots: awawash()
    },
    {
        id: 54,
        p: 0,
        cost: 3,
        name: "ダブルショット",
        shots: [
            {
                func: curve(0.63, 0.965, 12.102, 3, [
                    0,
                    10
                ]),
                delay: 0
            },
            {
                func: curve(-0.63, 0.965, 12.102, 3, [
                    0,
                    10
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 55,
        p: 2,
        cost: 4,
        name: "サイドアタック",
        shots: [
            {
                func: dFuncif(57.5 * 2, -160 * 8 / 16, 0, 22, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0
            },
            {
                func: dFuncif(29 * 2, -160 * 8 / 16, 0, 22, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0
            },
            {
                func: dFuncif(-57.5 * 2, -160 * 8 / 16, 0, 22, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0
            },
            {
                func: dFuncif(-29 * 2, -160 * 8 / 16, 0, 22, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 56,
        p: 2,
        cost: 8,
        name: "ダブルムーン",
        shots: [
            {
                func: curve(6, 0.235, 1428 / 71, 3, [
                    0,
                    -40
                ]),
                delay: 100
            },
            {
                func: curve(-6, 0.235, 1428 / 71, 3, [
                    0,
                    -40
                ]),
                delay: 100
            }
        ]
    },
    {
        id: 57,
        p: 0,
        cost: 2,
        name: "オバケヘヴィ",
        shots: [
            {
                func: dFunc(0, 7.2, 9.9, 0, [
                    0,
                    -10
                ]),
                obake: true
            }
        ]
    },
    {
        id: 58,
        p: 2,
        cost: 4,
        name: "きえる",
        shots: [
            {
                func: effect((s)=>{
                    const star = s.star;
                    const gen = star._kieruGen = (star._kieruGen ?? 0) + 1;
                    const min = s.isme ? 0.5 : 0;
                    let t = 0;
                    const id = every(50, ()=>{
                        if (star._kieruGen !== gen) {
                            id();
                            return;
                        }
                        if (s.parent.game.delete_box) {
                            s.star.star.alpha = 1;
                            id();
                            return;
                        }
                        t++;
                        const ms = t * 50;
                        if (ms < 1500) {
                            s.star.star.alpha = 1 - (1 - min) * (ms / 1500);
                        } else if (ms < 8500) {
                            s.star.star.alpha = min;
                        } else if (ms < 8800) {
                            s.star.star.alpha = min + (1 - min) * ((ms - 8500) / 300);
                        } else {
                            s.star.star.alpha = 1;
                            id();
                        }
                    });
                }),
                delay: 0
            }
        ]
    },
    {
        id: 59,
        p: 2,
        cost: 6,
        name: "スーパーオバケ",
        shots: [
            {
                func: dFunc(0, 12.7, 26, 0, [
                    0,
                    -20
                ]),
                obake: true
            }
        ]
    },
    {
        id: 60,
        p: 0,
        cost: 3,
        name: "はばたき",
        shots: [
            {
                func: dCurve(1 / 7 * Math.PI, -1 / 1280 * Math.PI, 3, 4.4, [
                    0,
                    -20
                ], 0, 1.7)
            },
            {
                func: dCurve(1 / 70 * Math.PI, -1 / 1240 * Math.PI, 3, 4.4, [
                    0,
                    -20
                ], 0, 1.7)
            }
        ]
    },
    {
        id: 61,
        p: 1,
        cost: 2,
        name: "たまごをうむ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 23);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 62,
        p: 2,
        cost: 7,
        name: "タマゴボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 25);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 63,
        p: 0,
        cost: 3,
        catchable: true,
        name: "ブーメラン",
        shots: [
            {
                func: daen2(400, 25, 0.012, 3, 380)
            }
        ]
    },
    {
        id: 64,
        p: 2,
        cost: 1,
        X: true,
        name: "ハテナスターズ",
        shots: [
            {
                func: X({
                    1: dFunc(0, 5.5, 1.5),
                    2: dFunc(5.5 * Math.sin(Math.PI * 10 / 180), 5.5 * Math.cos(Math.PI * 10 / 180), 1.5),
                    3: dFunc(0, 5.5, 1.5),
                    4: dFunc(5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5),
                    5: dFunc(0, 5.5, 1.5),
                    6: dFunc(5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5),
                    7: dFunc(0, 5.5, 1.5),
                    8: dFunc(5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5),
                    9: dFunc(0, 5.5, 1.5),
                    10: dFunc(5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: dFunc(-5.5 * Math.sin(Math.PI * 10 / 180), 5.5 * Math.cos(Math.PI * 10 / 180), 1.5),
                    3: dFunc(5.5 * Math.sin(Math.PI * 12 / 180), 5.5 * Math.cos(Math.PI * 12 / 180), 1.5),
                    4: dFunc(-5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5),
                    5: dFunc(5.5 * Math.sin(Math.PI / 14), 5.5 * Math.cos(Math.PI / 14), 1.5),
                    6: dFunc(-5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5),
                    7: dFunc(5.5 * Math.sin(Math.PI * 13 / 180), 5.5 * Math.cos(Math.PI * 13 / 180), 1.5),
                    8: dFunc(-5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5),
                    9: dFunc(5.5 * Math.sin(Math.PI * 13 / 180), 5.5 * Math.cos(Math.PI * 13 / 180), 1.5),
                    10: dFunc(-5.5 * Math.sin(Math.PI * 6.5 / 180), 5.5 * Math.cos(Math.PI * 6.5 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: dFunc(-5.5 * Math.sin(Math.PI * 12 / 180), 5.5 * Math.cos(Math.PI * 12 / 180), 1.5),
                    4: dFunc(5.5 * Math.sin(Math.PI * 19 / 180), 5.5 * Math.cos(Math.PI * 19 / 180), 1.5),
                    5: dFunc(-5.5 * Math.sin(Math.PI / 13), 5.5 * Math.cos(Math.PI / 13), 1.5),
                    6: dFunc(5.5 * Math.sin(Math.PI * 18.5 / 180), 5.5 * Math.cos(Math.PI * 18.5 / 180), 1.5),
                    7: dFunc(-5.5 * Math.sin(Math.PI * 13 / 180), 5.5 * Math.cos(Math.PI * 13 / 180), 1.5),
                    8: dFunc(5.5 * Math.sin(Math.PI * 18.5 / 180), 5.5 * Math.cos(Math.PI * 18.5 / 180), 1.5),
                    9: dFunc(-5.5 * Math.sin(Math.PI * 13 / 180), 5.5 * Math.cos(Math.PI * 13 / 180), 1.5),
                    10: dFunc(5.5 * Math.sin(Math.PI * 19.5 / 180), 5.5 * Math.cos(Math.PI * 19.5 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: dFunc(-5.5 * Math.sin(Math.PI * 19 / 180), 5.5 * Math.cos(Math.PI * 19 / 180), 1.5),
                    5: dFunc(5.5 * Math.sin(Math.PI / 7), 5.5 * Math.cos(Math.PI / 7), 1.5),
                    6: dFunc(-5.5 * Math.sin(Math.PI * 18.5 / 180), 5.5 * Math.cos(Math.PI * 18.5 / 180), 1.5),
                    7: dFunc(5.5 * Math.sin(Math.PI * 25 / 180), 5.5 * Math.cos(Math.PI * 25 / 180), 1.5),
                    8: dFunc(-5.5 * Math.sin(Math.PI * 18.5 / 180), 5.5 * Math.cos(Math.PI * 18.5 / 180), 1.5),
                    9: dFunc(5.5 * Math.sin(Math.PI * 25 / 180), 5.5 * Math.cos(Math.PI * 25 / 180), 1.5),
                    10: dFunc(-5.5 * Math.sin(Math.PI * 19.5 / 180), 5.5 * Math.cos(Math.PI * 19.5 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: del,
                    5: dFunc(-5.5 * Math.sin(Math.PI / 7), 5.5 * Math.cos(Math.PI / 7), 1.5),
                    6: dFunc(5.5 * Math.sin(Math.PI * 30 / 180), 5.5 * Math.cos(Math.PI * 30 / 180), 1.5),
                    7: dFunc(-5.5 * Math.sin(Math.PI * 25 / 180), 5.5 * Math.cos(Math.PI * 25 / 180), 1.5),
                    8: dFunc(5.5 * Math.sin(Math.PI * 30 / 180), 5.5 * Math.cos(Math.PI * 30 / 180), 1.5),
                    9: dFunc(-5.5 * Math.sin(Math.PI * 25 / 180), 5.5 * Math.cos(Math.PI * 25 / 180), 1.5),
                    10: dFunc(5.5 * Math.sin(Math.PI * 30 / 180), 5.5 * Math.cos(Math.PI * 30 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: del,
                    5: del,
                    6: dFunc(-5.5 * Math.sin(Math.PI * 30 / 180), 5.5 * Math.cos(Math.PI * 30 / 180), 1.5),
                    7: dFunc(5.5 * Math.sin(Math.PI * 36 / 180), 5.5 * Math.cos(Math.PI * 36 / 180), 1.5),
                    8: dFunc(-5.5 * Math.sin(Math.PI * 30 / 180), 5.5 * Math.cos(Math.PI * 30 / 180), 1.5),
                    9: dFunc(5.5 * Math.sin(Math.PI * 36 / 180), 5.5 * Math.cos(Math.PI * 36 / 180), 1.5),
                    10: dFunc(-5.5 * Math.sin(Math.PI * 30 / 180), 5.5 * Math.cos(Math.PI * 30 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: del,
                    5: del,
                    6: del,
                    7: dFunc(-5.5 * Math.sin(Math.PI * 36 / 180), 5.5 * Math.cos(Math.PI * 36 / 180), 1.5),
                    8: dFunc(5.5 * Math.sin(Math.PI * 41 / 180), 5.5 * Math.cos(Math.PI * 41 / 180), 1.5),
                    9: dFunc(-5.5 * Math.sin(Math.PI * 36 / 180), 5.5 * Math.cos(Math.PI * 36 / 180), 1.5),
                    10: dFunc(5.5 * Math.sin(Math.PI * 38.5 / 180), 5.5 * Math.cos(Math.PI * 38.5 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: del,
                    5: del,
                    6: del,
                    7: del,
                    8: dFunc(-5.5 * Math.sin(Math.PI * 41 / 180), 5.5 * Math.cos(Math.PI * 41 / 180), 1.5),
                    9: dFunc(5.5 * Math.sin(Math.PI * 45 / 180), 5.5 * Math.cos(Math.PI * 45 / 180), 1.5),
                    10: dFunc(-5.5 * Math.sin(Math.PI * 38.5 / 180), 5.5 * Math.cos(Math.PI * 38.5 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: del,
                    5: del,
                    6: del,
                    7: del,
                    8: del,
                    9: dFunc(-5.5 * Math.sin(Math.PI * 45 / 180), 5.5 * Math.cos(Math.PI * 45 / 180), 1.5),
                    10: dFunc(5.5 * Math.sin(Math.PI * 46 / 180), 5.5 * Math.cos(Math.PI * 46 / 180), 1.5)
                }),
                delay: 0
            },
            {
                func: X({
                    1: del,
                    2: del,
                    3: del,
                    4: del,
                    5: del,
                    6: del,
                    7: del,
                    8: del,
                    9: del,
                    10: dFunc(-5.5 * Math.sin(Math.PI * 46 / 180), 5.5 * Math.cos(Math.PI * 46 / 180), 1.5)
                }),
                delay: 0
            }
        ]
    },
    {
        id: 65,
        p: 2,
        cost: 8,
        name: "ハサミアタック",
        shots: [
            {
                func: dFunc(-6, 28.35, 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(-11.1, Math.sqrt(716.5125), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(-15.81, Math.sqrt(589.7664), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(6, 28.35, 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(11.1, Math.sqrt(716.5125), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(15.81, Math.sqrt(589.7664), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 100,
                drill: true
            }
        ]
    },
    {
        id: 66,
        p: 0,
        cost: 2,
        name: "れんしゅうショット",
        shots: [
            {
                func: kakashi1(),
                drill: true
            },
            {
                func: kakashi2(),
                obake: true
            },
            {
                func: kakashi3()
            }
        ]
    },
    {
        id: 67,
        p: 2,
        cost: 3,
        name: "にれんぱつ",
        shots: [
            {
                func: dFunc(0, 1428 / 77, 3),
                delay: 0
            },
            {
                func: dFunc(0, 1428 / 77, 3),
                delay: 200
            }
        ]
    },
    {
        id: 68,
        p: 2,
        cost: 8,
        name: "カカシだんまく",
        shots: kakashidanmaku()
    },
    {
        id: 69,
        p: 0,
        cost: 2,
        name: "ジャブ",
        shots: [
            {
                func: kasoku1(0.00027, 0, 5, 0, [
                    50,
                    -40
                ], -0.04, 0.28)
            }
        ]
    },
    {
        id: 70,
        p: 2,
        cost: 4,
        name: "ストレート",
        shots: [
            {
                func: kasoku1(0.0022, 0, 5, 0, [
                    -100,
                    -150
                ], 0, 0.95),
                delay: 40
            }
        ]
    },
    {
        id: 71,
        p: 2,
        cost: 7,
        name: "カミソリアッパー",
        shots: [
            {
                func: kasoku3(0.15, 0.015, 18, 0, [
                    -150,
                    -70
                ]),
                delay: 500,
                drill: true
            }
        ]
    },
    {
        id: 72,
        p: 0,
        cost: 3,
        name: "ボーイフレンド",
        shots: [
            {
                func: syuki({
                    1: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 26);
                    }),
                    2: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 27);
                    }),
                    0: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 28);
                    })
                }, 3)
            }
        ]
    },
    {
        id: 73,
        p: 1,
        cost: 3,
        name: "ウインク",
        shots: [
            {
                func: effect((s)=>{
                    if (s.isme) {
                        s.enemy.star.alpha = s.enemy.star.alpha === 0.5 ? 1 : 0.5;
                    } else {
                        s.enemy.mesmerized = !s.enemy.mesmerized;
                        s.enemy.star.alpha = s.enemy.mesmerized ? 0.5 : 1;
                    }
                })
            }
        ]
    },
    {
        id: 74,
        p: 2,
        cost: 5,
        name: "ウェーブ",
        shots: [
            {
                func: wave(0.35, 0.92, 8.5, 1.5, 50, 850),
                delay: 10
            },
            {
                func: wave(0.35, 0.92, 8.5, 1.5, 170, 850),
                delay: 210
            },
            {
                func: wave(0.35, 0.92, 8.5, 1.5, 290, 850),
                delay: 410
            },
            {
                func: wave(0.35, 0.92, 8.5, 1.5, 410, 850),
                delay: 610
            },
            {
                func: wave(0.35, 0.92, 8.5, 1.5, 530, 850),
                delay: 810
            },
            {
                func: wave(0.35, 0.92, 8.5, 1.5, 650, 850),
                delay: 1010
            }
        ]
    },
    {
        id: 75,
        p: 0,
        cost: 2,
        name: "リーダーショット",
        shots: [
            {
                func: dFunc(0, 8.8, 3)
            }
        ]
    },
    {
        id: 76,
        p: 2,
        cost: 3,
        name: "スケープゴート",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 20);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 77,
        p: 2,
        cost: 10,
        name: "へんしん🔧",
        shots: [
            {
                func: effect((s)=>{
                    s.star.mesmerized = false;
                    if (s.star.star) s.star.star.alpha = 1;
                    if (s.isme) {
                        s.parent.game.me.skill_select = [
                            218,
                            219,
                            220
                        ];
                        load_skill(s.parent.game.me);
                        s.parent.game.gs.set([
                            "skill_select",
                            "cost"
                        ]);
                    }
                })
            }
        ]
    },
    {
        id: 78,
        p: 0,
        cost: 2,
        name: "ツボショット",
        shots: [
            {
                func: tubo()
            },
            {
                func: tubo(-1)
            }
        ]
    },
    {
        id: 79,
        p: 2,
        cost: 4,
        name: "かやくのツボ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 2);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 80,
        p: 1,
        cost: 1,
        name: "ツボをわる",
        shots: []
    },
    {
        id: 81,
        p: 0,
        cost: 3,
        name: "なげナイフ",
        shots: [
            {
                func: dFunc(0, 20.5, 1.5, 0, [
                    -50,
                    -35
                ]),
                delay: 0
            },
            {
                func: dFunc(0, 20.5, 1.5, 0, [
                    50,
                    -35
                ]),
                delay: 230,
                drill: true
            }
        ]
    },
    {
        id: 82,
        p: 2,
        cost: 6,
        name: "ハルパー",
        shots: [
            {
                func: KaitenFuncif(0, 3 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, 1 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, -1 / 10 * Math.PI, 0.002 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, -3 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, -5 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, -7 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, -9 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 1.5, [
                    0,
                    -50
                ], 19.3, 0)
            },
            {
                func: KaitenFuncif(0, 9 / 10 * Math.PI, 0.003 * Math.PI, 0.29 / 60 * Math.PI, 0, 0.05, 0, 3.5, 12, 0, 3, [
                    0,
                    -50
                ], 19.3, 0),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 83,
        p: 2,
        cost: 8,
        name: "つるぎのまい",
        shots: [
            {
                func: turumai2()
            },
            {
                func: turumai1()
            },
            {
                func: turumai4()
            },
            {
                func: turumai3()
            },
            {
                func: turumai6()
            },
            {
                func: turumai5()
            }
        ]
    },
    {
        id: 84,
        p: 0,
        cost: 2,
        name: "しょぼツイン",
        shots: [
            {
                func: dFunc(6.1 * Math.sin(1.1 / 12 * Math.PI), 6.1 * Math.cos(1.1 / 12 * Math.PI), 3),
                delay: 0
            },
            {
                func: dFunc(6.1 * Math.sin(-1.1 / 12 * Math.PI), 6.1 * Math.cos(-1.1 / 12 * Math.PI), 3),
                delay: 0
            }
        ]
    },
    {
        id: 85,
        p: 1,
        cost: 2,
        name: "キエるマキュウ",
        shots: [
            {
                func: dFunc(0, 6.48, 3),
                obake: true
            }
        ]
    },
    {
        id: 86,
        p: 2,
        cost: 7,
        name: "ファイブスター",
        shots: five(20)
    },
    {
        id: 87,
        p: 2,
        cost: 8,
        name: "ビッグスター",
        shots: [
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, 0 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.044, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, -2 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.044, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, 2 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.044, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, 4 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.044, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, -4 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.044, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, 1 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.021, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, -1 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.021, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, 3 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.021, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, -3 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.021, 0),
                delay: 100,
                drill: true
            },
            {
                func: dKaitenFuncif(0, -0.006 * Math.PI, 5 / 5 * Math.PI, -0.0051 * Math.PI, 0, 2.63, 0, 2.63, 80, 0, 1.5, [
                    0,
                    65
                ], 0.021, 0),
                delay: 100,
                drill: true
            }
        ]
    },
    {
        id: 88,
        p: 2,
        cost: 3,
        name: "だましライト",
        shots: [
            {
                func: damashi(17, 0, 3, 1.7),
                delay: 0
            }
        ]
    },
    {
        id: 89,
        p: 2,
        cost: 4,
        name: "ファストショット",
        shots: [
            {
                func: dFunc(0, 27, 3),
                delay: 0
            }
        ]
    },
    {
        id: 90,
        p: 2,
        cost: 5,
        name: "ファストレフト",
        shots: [
            {
                func: damashi(27, 1, 3, 2),
                delay: 0
            }
        ]
    },
    {
        id: 91,
        p: 2,
        cost: 5,
        name: "ファストライト",
        shots: [
            {
                func: damashi(27, 0, 3, 2),
                delay: 0
            }
        ]
    },
    {
        id: 92,
        p: 0,
        cost: 1,
        name: "しょぼカーブ",
        shots: [
            {
                func: yura2(22, 3.5, 20, 3, 2),
                delay: 0
            }
        ]
    },
    {
        id: 93,
        p: 2,
        cost: 4,
        name: "ファストカーブ",
        shots: [
            {
                func: curve(1.05, 0.94, 21),
                delay: 0
            }
        ]
    },
    {
        id: 94,
        p: 2,
        cost: 6,
        name: "さんぼんあし",
        shots: [
            {
                func: dFunc(0.00, 20, 3, 0, [
                    0,
                    10
                ]),
                delay: 0
            },
            {
                func: curve(0.80, 1, 20, 3, [
                    0,
                    10
                ]),
                delay: 250
            },
            {
                func: curve(1.60, 1, 20, 3, [
                    0,
                    10
                ]),
                delay: 500
            }
        ]
    },
    {
        id: 95,
        p: 2,
        cost: 8,
        name: "のびのびカーブ",
        shots: [
            {
                func: curve(3.20, 0.47, 10, 3, [
                    0,
                    10
                ]),
                delay: 300
            },
            {
                func: curve(3.60, 0.47, 10, 3, [
                    0,
                    10
                ]),
                delay: 300
            },
            {
                func: curve(4.00, 0.47, 10, 3, [
                    0,
                    10
                ]),
                delay: 300
            },
            {
                func: curve(4.40, 0.47, 10, 3, [
                    0,
                    10
                ]),
                delay: 300
            },
            {
                func: curve(4.80, 0.47, 10, 3, [
                    0,
                    10
                ]),
                delay: 300
            }
        ]
    },
    {
        id: 96,
        p: 1,
        cost: 2,
        name: "スローオバケ",
        shots: [
            {
                func: dFunc(0, 2.2, 3),
                obake: true
            }
        ]
    },
    {
        id: 97,
        p: 2,
        cost: 3,
        name: "オバケレフト",
        shots: [
            {
                func: damashi(14.28, 1, 3, 1.7 * 14.28 / 17),
                delay: 0,
                obake: true
            }
        ]
    },
    {
        id: 98,
        p: 2,
        cost: 3,
        name: "オバケライト",
        shots: [
            {
                func: damashi(14.28, 0, 3, 1.7 * 14.28 / 17),
                delay: 0,
                obake: true
            }
        ]
    },
    {
        id: 99,
        p: 2,
        cost: 8,
        name: "オバケスプレッド",
        shots: name_spread(27, 12, 400, 0, true)
    },
    {
        id: 100,
        p: 1,
        cost: 4,
        name: "ツインドリル",
        shots: [
            {
                func: dFunc(3, 14, 3),
                delay: 0,
                drill: true
            },
            {
                func: dFunc(-3, 14, 3),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 101,
        p: 2,
        cost: 6,
        name: "スローファイブ",
        shots: [
            {
                func: dFunc(476 / 187 * Math.sin(0 / 12 * Math.PI), 476 / 187 * Math.cos(0 / 12 * Math.PI), 2.5),
                drill: true
            },
            {
                func: dFunc(476 / 187 * Math.sin(0.97 / 12 * Math.PI), 476 / 187 * Math.cos(0.97 / 12 * Math.PI), 1.5),
                drill: true
            },
            {
                func: dFunc(476 / 187 * Math.sin(-0.97 / 12 * Math.PI), 476 / 187 * Math.cos(-0.97 / 12 * Math.PI), 1.5),
                drill: true
            },
            {
                func: dFunc(476 / 187 * Math.sin(1.90 / 12 * Math.PI), 476 / 187 * Math.cos(1.90 / 12 * Math.PI), 1.5),
                drill: true
            },
            {
                func: dFunc(476 / 187 * Math.sin(-1.90 / 12 * Math.PI), 476 / 187 * Math.cos(-1.90 / 12 * Math.PI), 1.5),
                drill: true
            }
        ]
    },
    {
        id: 102,
        p: 2,
        cost: 5,
        name: "ドリルボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 3);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 103,
        p: 2,
        cost: 8,
        name: "ドリルアタック",
        shots: [
            {
                func: dFunc(2.14, 26.8, 1.5, 0, [
                    0,
                    -5
                ]),
                delay: 200,
                drill: true
            },
            {
                func: dFunc(1.07, 26.95, 1.5, 0, [
                    0,
                    -5
                ]),
                delay: 200,
                drill: true
            },
            {
                func: dFunc(0, 27, 1.5, 0, [
                    0,
                    -5
                ]),
                delay: 200,
                drill: true
            },
            {
                func: dFunc(-1.07, 26.95, 1.5, 0, [
                    0,
                    -5
                ]),
                delay: 200,
                drill: true
            },
            {
                func: dFunc(-2.14, 26.8, 1.5, 0, [
                    0,
                    -5
                ]),
                delay: 200,
                drill: true
            }
        ]
    },
    {
        id: 104,
        p: 0,
        cost: 3,
        name: "ヘヴィツイン",
        shots: [
            {
                func: dFunc(4, 10, 9),
                delay: 0
            },
            {
                func: dFunc(-4, 10, 9),
                delay: 0
            }
        ]
    },
    {
        id: 105,
        p: 1,
        cost: 4,
        name: "クジラボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 19);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 106,
        p: 2,
        cost: 1,
        X: true,
        name: "ハテナショット",
        shots: [
            {
                func: X({
                    1: dFunc(0, 13, 5),
                    2: dFunc(0, 13, 9),
                    3: dFunc(0, 13, 12),
                    4: dFunc(0, 13, 15),
                    5: dFunc(0, 13, 18),
                    6: dFunc(0, 13, 21),
                    7: dFunc(0, 13, 24),
                    8: dFunc(0, 13, 27),
                    9: dFunc(0, 13, 30),
                    10: dFunc(0, 13, 33)
                }),
                delay: 0
            }
        ]
    },
    {
        id: 107,
        p: 2,
        cost: 9,
        name: "マグナムショット",
        shots: [
            {
                func: dFunc(0, 26, 20),
                delay: 600
            }
        ]
    },
    {
        id: 108,
        p: 2,
        cost: 3,
        name: "ふうせんショット",
        shots: [
            {
                func: fusen(0, 8.114, 1.5, 15),
                delay: 0
            }
        ]
    },
    {
        id: 109,
        p: 2,
        cost: 6,
        name: "バルーンファイブ",
        shots: [
            {
                func: fusen(8.114 * Math.sin(0.00 / 12 * Math.PI), 8.114 * Math.cos(0.00 / 12 * Math.PI), 1.5, 5)
            },
            {
                func: fusen(8.114 * Math.sin(0.95 / 12 * Math.PI), 8.114 * Math.cos(0.95 / 12 * Math.PI), 1.5, 5)
            },
            {
                func: fusen(8.114 * Math.sin(-0.95 / 12 * Math.PI), 8.114 * Math.cos(-0.95 / 12 * Math.PI), 1.5, 5)
            },
            {
                func: fusen(8.114 * Math.sin(1.90 / 12 * Math.PI), 8.114 * Math.cos(1.90 / 12 * Math.PI), 1.5, 5)
            },
            {
                func: fusen(8.114 * Math.sin(-1.90 / 12 * Math.PI), 8.114 * Math.cos(-1.90 / 12 * Math.PI), 1.5, 5)
            }
        ]
    },
    {
        id: 110,
        p: 2,
        cost: 4,
        name: "ツインふうせん",
        shots: [
            {
                func: fusen(2.5, 8.31491712707, 1.5, 10),
                delay: 0
            },
            {
                func: fusen(-2.5, 8.31491712707, 1.5, 10),
                delay: 0
            }
        ]
    },
    {
        id: 111,
        p: 2,
        cost: 1,
        X: true,
        name: "ハテナふうせん",
        shots: [
            {
                func: X({
                    1: fusen(0, 8.114, 1.5, 6),
                    2: fusen(0, 8.114, 1.5, 9.5),
                    3: fusen(0, 8.114, 1.5, 13),
                    4: fusen(0, 8.114, 1.5, 16.5),
                    5: fusen(0, 8.114, 1.5, 20),
                    6: fusen(0, 8.114, 1.5, 23.5),
                    7: fusen(0, 8.114, 1.5, 27),
                    8: fusen(0, 8.114, 1.5, 30.5),
                    9: fusen(0, 8.114, 1.5, 34),
                    10: fusen(0, 8.114, 1.5, 37.5)
                }),
                delay: 0
            }
        ]
    },
    {
        id: 112,
        p: 0,
        cost: 2,
        name: "ナメドリル",
        shots: [
            {
                func: curve(0.45, 0.95, 2.56),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 113,
        p: 1,
        cost: 1,
        name: "Pボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 7);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 114,
        p: 2,
        cost: 5,
        name: "ゲジゲジ",
        shots: [
            {
                func: dFunc(0, 3.5, 3),
                delay: 0
            },
            {
                func: curve(0.7, 0.9, 3.5, 1.5),
                delay: 0
            },
            {
                func: curve(-0.7, 0.9, 3.5, 1.5),
                delay: 0
            },
            {
                func: dFunc(0, 3.5, 3),
                delay: 250
            },
            {
                func: curve(0.7, 0.9, 3.5, 1.5),
                delay: 250
            },
            {
                func: curve(-0.7, 0.9, 3.5, 1.5),
                delay: 250
            },
            {
                func: dFunc(0, 3.5, 3),
                delay: 500
            },
            {
                func: curve(0.7, 0.9, 3.5, 1.5),
                delay: 500
            },
            {
                func: curve(-0.7, 0.9, 3.5, 1.5),
                delay: 500
            },
            {
                func: dFunc(0, 3.5, 3),
                delay: 750
            },
            {
                func: curve(0.7, 0.9, 3.5, 1.5),
                delay: 750
            },
            {
                func: curve(-0.7, 0.9, 3.5, 1.5),
                delay: 750
            },
            {
                func: dFunc(0, 3.5, 3),
                delay: 1000
            },
            {
                func: curve(0.7, 0.9, 3.5, 1.5),
                delay: 1000
            },
            {
                func: curve(-0.7, 0.9, 3.5, 1.5),
                delay: 1000
            },
            {
                func: dFunc(0, 3.5, 3),
                delay: 1250
            },
            {
                func: curve(0.7, 0.9, 3.5, 1.5),
                delay: 1250
            },
            {
                func: curve(-0.7, 0.9, 3.5, 1.5),
                delay: 1250
            }
        ]
    },
    {
        id: 115,
        p: 2,
        cost: 7,
        name: "ナメアッパー",
        shots: [
            {
                func: nupper(),
                drill: true
            }
        ]
    },
    {
        id: 116,
        p: 10,
        cost: 10,
        name: "もこもこショット",
        shots: []
    },
    {
        id: 117,
        p: 10,
        cost: 10,
        name: "ふわふわスロー",
        shots: []
    },
    {
        id: 118,
        p: 10,
        cost: 10,
        name: "ふわふわふうせん",
        shots: []
    },
    {
        id: 119,
        p: 0,
        cost: 0,
        name: "ふわふわスプレッド",
        shots: fuwa_spread()
    },
    {
        id: 120,
        p: 0,
        cost: 1,
        name: "しょぼゆらゆら",
        shots: [
            {
                func: yura2(25, 1.7, 10, 3, 2),
                delay: 0
            }
        ]
    },
    {
        id: 121,
        p: 2,
        cost: 4,
        name: "ワイドカーブ",
        shots: [
            {
                func: curve(4.6, 0.2, 9.7),
                delay: 0
            }
        ]
    },
    {
        id: 122,
        p: 10,
        cost: 10,
        name: "イカスミ",
        shots: []
    },
    {
        id: 123,
        p: 2,
        cost: 7,
        name: "うずしお",
        shots: uzushio()
    },
    {
        id: 124,
        p: 0,
        cost: 3,
        name: "ふいうちショット",
        shots: [
            {
                func: fuiuchi(),
                drill: true
            }
        ]
    },
    {
        id: 125,
        p: 2,
        cost: 4,
        name: "ライオンツイン",
        shots: [
            {
                func: dFunc(4.2, 11, 9.8),
                delay: 0,
                drill: true
            },
            {
                func: dFunc(-4.2, 11, 9.8),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 126,
        p: 2,
        cost: 6,
        name: "ハイパースロー",
        shots: [
            {
                func: dFunc(0, 7.5, 28, 10),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 127,
        p: 2,
        cost: 6,
        name: "ファストライオン",
        shots: [
            {
                func: dFunc(0, 30, 13, 0),
                delay: 175,
                drill: true
            }
        ]
    },
    {
        id: 128,
        p: 10,
        cost: 10,
        name: "ハテナドリル",
        shots: []
    },
    {
        id: 129,
        p: 0,
        cost: 2,
        name: "チャージアロー",
        shots: [
            {
                func: charge(),
                delay: 100
            }
        ]
    },
    {
        id: 130,
        p: 2,
        cost: 3,
        name: "コーナーエイム",
        shots: [
            {
                func: corneraim1(85)
            },
            {
                func: corneraim2(85)
            }
        ]
    },
    {
        id: 131,
        p: 2,
        cost: 5,
        name: "トリプルエイム",
        shots: [
            {
                func: corneraim1(85)
            },
            {
                func: corneraim2(85)
            },
            {
                func: longaim(85)
            }
        ]
    },
    {
        id: 132,
        p: 2,
        cost: 7,
        name: "ビッグアロー",
        shots: bigarrow()
    },
    {
        id: 133,
        p: 0,
        cost: 2,
        name: "たきのぼり",
        shots: [
            {
                func: takino(0, 0.21, 3, 40, 0, 3, 1, [
                    0,
                    0
                ])
            }
        ]
    },
    {
        id: 134,
        p: 2,
        cost: 6,
        name: "ソナー'",
        shots: [
            {
                func: dFunc(0, 22, 3, 0, [
                    0,
                    -20
                ]),
                delay: 0
            },
            {
                func: dFuncif(11, 11, 0, 22, 30, 0, 3, [
                    0,
                    -20
                ]),
                delay: 0
            },
            {
                func: dFuncif(-11, 11, 0, 22, 30, 0, 3, [
                    0,
                    -20
                ]),
                delay: 0
            },
            {
                func: dKaitenFuncif(2, 0.028 * Math.PI, 1 / 2 * Math.PI, 0.028 * Math.PI, 0, 4.4, 0, 8.8, 30, 0, 1.5, [
                    0,
                    -20
                ], 0, 0),
                delay: 0
            },
            {
                func: dFuncif(0, 0, 0, 22, 30, 0, 3, [
                    0,
                    -20
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 135,
        p: 2,
        cost: 4,
        name: "ファストスイム",
        shots: [
            {
                func: swim(0.032, 0.5, 16, 3),
                delay: 0
            }
        ]
    },
    {
        id: 136,
        p: 10,
        cost: 10,
        name: "スイミー",
        shots: []
    },
    {
        id: 137,
        p: 2,
        cost: 7,
        name: "スーパーぎょらい",
        shots: [
            {
                func: kasoku3(0, 0.04, 6.5, 0, [
                    113,
                    -100
                ]),
                delay: 400
            },
            {
                func: kasoku3(0, 0.04, 6.5, 0, [
                    -113,
                    -100
                ]),
                delay: 400
            },
            {
                func: kasoku3(0, 0.04, 6.5, 0, [
                    280,
                    -100
                ]),
                delay: 400
            },
            {
                func: kasoku3(0, 0.04, 6.5, 0, [
                    -280,
                    -100
                ]),
                delay: 400
            }
        ]
    },
    {
        id: 138,
        p: 0,
        cost: 3,
        name: "プチデルタ",
        shots: [
            {
                func: dKaiten(-2 / 3 * Math.PI, 0.02, 3.3, 0, 30, 0, 1.5, -1, 1, [
                    0,
                    40
                ]),
                delay: 0
            },
            {
                func: dKaiten(2 / 3 * Math.PI, 0.02, 3.3, 0, 30, 0, 1.5, -1, 1, [
                    0,
                    40
                ]),
                delay: 0
            },
            {
                func: dKaiten(0 / 3 * Math.PI, 0.02, 3.3, 0, 30, 0, 1.5, -1, 1, [
                    0,
                    40
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 139,
        p: 2,
        cost: 4,
        name: "スクエア",
        shots: [
            {
                func: KaitenFuncif(0, -0.25 * Math.PI, 0.005 * Math.PI, 0.005 * Math.PI, 0, 3.9, 0, 3.9, 65, 0, 1.5, [
                    0,
                    -60
                ], 2.65, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 0.25 * Math.PI, 0.005 * Math.PI, 0.005 * Math.PI, 0, 3.9, 0, 3.9, 65, 0, 1.5, [
                    0,
                    -60
                ], 2.65, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, -0.75 * Math.PI, 0.005 * Math.PI, 0.005 * Math.PI, 0, 3.9, 0, 3.9, 65, 0, 1.5, [
                    0,
                    -60
                ], 2.65, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 0.75 * Math.PI, 0.005 * Math.PI, 0.005 * Math.PI, 0, 3.9, 0, 3.9, 65, 0, 1.5, [
                    0,
                    -60
                ], 2.65, 0),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 140,
        p: 2,
        cost: 5,
        name: "デルタツイン",
        shots: [
            {
                func: KaitenFuncif(0, -1 / 2 * Math.PI, -0.0036 * Math.PI, -0.0036 * Math.PI, 0.73, 2.89, 0.73, 2.89, 120, 0, 1.5, [
                    0,
                    -60
                ], 0.74, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 1 / 6 * Math.PI, -0.0036 * Math.PI, -0.0036 * Math.PI, 0.73, 2.89, 0.73, 2.89, 120, 0, 1.5, [
                    0,
                    -60
                ], 0.74, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 5 / 6 * Math.PI, -0.0036 * Math.PI, -0.0036 * Math.PI, 0.73, 2.89, 0.73, 2.89, 120, 0, 1.5, [
                    0,
                    -60
                ], 0.74, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, -1 / 2 * Math.PI, 0.0036 * Math.PI, 0.0036 * Math.PI, -0.73, 2.89, -0.73, 2.89, 120, 0, 1.5, [
                    0,
                    -60
                ], 0.74, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 1 / 6 * Math.PI, 0.0036 * Math.PI, 0.0036 * Math.PI, -0.73, 2.89, -0.73, 2.89, 120, 0, 1.5, [
                    0,
                    -60
                ], 0.74, 0),
                delay: 0,
                drill: true
            },
            {
                func: KaitenFuncif(0, 5 / 6 * Math.PI, 0.0036 * Math.PI, 0.0036 * Math.PI, -0.73, 2.89, -0.73, 2.89, 120, 0, 1.5, [
                    0,
                    -60
                ], 0.74, 0),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 141,
        p: 2,
        cost: 8,
        name: "クロック",
        shots: [
            {
                func: dFuncif(14 * Math.cos(0 * Math.PI), 14 * Math.sin(0 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(1 / 6 * Math.PI), 14 * Math.sin(1 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(2 / 6 * Math.PI), 14 * Math.sin(2 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(3 / 6 * Math.PI), 14 * Math.sin(3 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(4 / 6 * Math.PI), 14 * Math.sin(4 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(5 / 6 * Math.PI), 14 * Math.sin(5 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(1 * Math.PI), 14 * Math.sin(1 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(-1 / 6 * Math.PI), 14 * Math.sin(-1 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(-2 / 6 * Math.PI), 14 * Math.sin(-2 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(-3 / 6 * Math.PI), 14 * Math.sin(-3 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(-4 / 6 * Math.PI), 14 * Math.sin(-4 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(14 * Math.cos(-5 / 6 * Math.PI), 14 * Math.sin(-5 / 6 * Math.PI) + 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(0, 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dFuncif(0, 8, 0, 10, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dKaitenFuncif(4.8, 1 / 90 * Math.PI, 4.5 / 6 * Math.PI, 1 / 90 * Math.PI, 0, 3.2, 0, 4, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dKaitenFuncif(2.4, 1 / 90 * Math.PI, 4.5 / 6 * Math.PI, 1 / 90 * Math.PI, 0, 3.2, 0, 4, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            },
            {
                func: dKaitenFuncif(2.2, 0, 118 / 432 * Math.PI, 1 / 540 * Math.PI, 0, 3.2, 0, 4, 35, 0, 1.5, [
                    0,
                    0
                ]),
                delay: 300,
                drill: true
            }
        ]
    },
    {
        id: 142,
        p: 2,
        cost: 3,
        name: "センターマジック",
        shots: [
            {
                func: center(0, 17, 3),
                delay: 0
            }
        ]
    },
    {
        id: 143,
        p: 3,
        cost: 2,
        name: "だましスイッチ",
        shots: [
            {
                func: switchdamashi(),
                delay: 0
            }
        ]
    },
    {
        id: 144,
        p: 2,
        cost: 6,
        name: "スプリットマジック",
        shots: [
            {
                func: sprit(0, 17, 3, 1),
                delay: 0
            },
            {
                func: sprit(0, 17, 3, -1),
                delay: 0
            }
        ]
    },
    {
        id: 145,
        p: 10,
        cost: 10,
        name: "ラッキーセブン",
        shots: []
    },
    {
        id: 146,
        p: 0,
        cost: 1,
        name: "ほろよいショット",
        shots: [
            {
                func: yoidore(14 / 19),
                delay: 0
            }
        ]
    },
    {
        id: 147,
        p: 2,
        cost: 4,
        name: "ファストよいどれ",
        shots: [
            {
                func: yoidore(2),
                delay: 0
            }
        ]
    },
    {
        id: 148,
        p: 2,
        cost: 4,
        name: "ふりょうをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 18);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 149,
        p: 3,
        cost: 9,
        name: "でいすいラッシュ",
        shots: deisuirush(80 / 177.5)
    },
    {
        id: 150,
        p: 0,
        cost: 3,
        name: "ゆらゆらドリル",
        shots: [
            {
                func: yura2(75, 1.53, 13, 3, 5),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 151,
        p: 2,
        cost: 6,
        name: "ドリルムーン",
        shots: [
            {
                func: curve(-6.1, 0.21, 17),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 152,
        p: 3,
        cost: 4,
        name: "ムーンスイッチ",
        shots: [
            {
                func: moons()
            }
        ]
    },
    {
        id: 153,
        p: 2,
        cost: 9,
        name: "リバーススプレッド",
        shots: m_spread(1.15, 1.06)
    },
    {
        id: 154,
        p: 0,
        cost: 3,
        name: "あわリング",
        shots: [
            {
                func: dKaiten(0, 0.24, 2.5, 0, 5, 0.23),
                delay: 0
            },
            {
                func: dKaiten(Math.PI, 0.24, 2.5, 0, 5, 0.23),
                delay: 0
            }
        ]
    },
    {
        id: 155,
        p: 2,
        cost: 6,
        name: "あわウォール",
        shots: [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9
        ].map((e)=>({
                func: dFunc(0, 4.08 + 1.7 * e, 1.5),
                delay: 0
            }))
    },
    {
        id: 156,
        p: 2,
        cost: 4,
        name: "あわボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 6);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 157,
        p: 2,
        cost: 8,
        name: "あわサイクロン",
        shots: awa_ring()
    },
    {
        id: 158,
        p: 0,
        cost: 2,
        name: "しょぼダブル",
        shots: [
            {
                func: curve(0.6, 0.95, 6.155),
                delay: 0
            },
            {
                func: curve(-0.6, 0.95, 6.155),
                delay: 0
            }
        ]
    },
    {
        id: 159,
        p: 2,
        cost: 5,
        name: "サイドドリル",
        shots: [
            {
                func: dFuncif(57.5 * 2, -160 * 8 / 16, 0, 26, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0,
                drill: true
            },
            {
                func: dFuncif(29 * 2, -160 * 8 / 16, 0, 26, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0,
                drill: true
            },
            {
                func: dFuncif(-57.5 * 2, -160 * 8 / 16, 0, 26, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0,
                drill: true
            },
            {
                func: dFuncif(-29 * 2, -160 * 8 / 16, 0, 26, 5, 0, 3, [
                    0,
                    10
                ]),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 160,
        p: 2,
        cost: 3,
        name: "ダブルツイン",
        shots: [
            {
                func: dFunc(-2.8, 8.5, 3, 0, [
                    0,
                    -10
                ]),
                delay: 0
            },
            {
                func: dFunc(-6, Math.sqrt(44.09), 3, 0, [
                    0,
                    -10
                ]),
                delay: 0
            },
            {
                func: dFunc(6, Math.sqrt(44.09), 3, 0, [
                    0,
                    -10
                ]),
                delay: 0
            },
            {
                func: dFunc(2.8, 8.5, 3, 0, [
                    0,
                    -10
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 161,
        p: 3,
        cost: 9,
        name: "スーパークロス",
        shots: [
            {
                func: dFunc(13.5 * 0.9, 30 * 0.9, 3, 0, [
                    -140,
                    -150
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(-13.5 * 0.9, 30 * 0.9, 3, 0, [
                    140,
                    -150
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(13.5 * 0.9, 30 * 0.9, 3, 0, [
                    -300,
                    -150
                ]),
                delay: 100,
                drill: true
            },
            {
                func: dFunc(-13.5 * 0.9, 30 * 0.9, 3, 0, [
                    300,
                    -150
                ]),
                delay: 100,
                drill: true
            }
        ]
    },
    {
        id: 162,
        p: 0,
        cost: 3,
        name: "オバケツイン",
        shots: [
            {
                func: dFunc(3.8, 15, 3, 0, [
                    0.96,
                    -6.73
                ]),
                obake: true
            },
            {
                func: dFunc(-3.8, 15, 3, 0, [
                    -0.96,
                    -6.73
                ]),
                obake: true
            }
        ]
    },
    {
        id: 163,
        p: 2,
        cost: 6,
        name: "オバケスター",
        shots: [
            {
                func: dFunc(20 * Math.sin(16.87 / 180 * Math.PI), 20 * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                    0,
                    -10
                ]),
                obake: true
            },
            {
                func: dFunc(0, 20, 5, 0, [
                    0,
                    -10
                ]),
                obake: true
            },
            {
                func: dFunc(-20 * Math.sin(16.87 / 180 * Math.PI), 20 * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                    0,
                    -10
                ]),
                obake: true
            }
        ]
    },
    {
        id: 164,
        p: 2,
        cost: 5,
        name: "オバケボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 5);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 165,
        p: 2,
        cost: 9,
        name: "オバケマグナム",
        shots: [
            {
                func: dFunc(0, 26, 20),
                delay: 600,
                obake: true
            }
        ]
    },
    {
        id: 166,
        p: 10,
        cost: 10,
        name: "トリモチ",
        shots: []
    },
    {
        id: 167,
        p: 2,
        cost: 6,
        name: "ビッグウィング",
        shots: [
            {
                func: dCurve(1 / 6.5 * Math.PI, -1 / 930 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7)
            },
            {
                func: dCurve(1 / 70 * Math.PI, -1 / 900 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7)
            },
            {
                func: dCurve(-70 / 630 * Math.PI, -1 / 890 * Math.PI, 3, 5.1, [
                    0,
                    -20
                ], 0, 1.7)
            },
            {
                func: dCurve(170 / 630 * Math.PI, -1 / 1100 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7)
            },
            {
                func: dCurve(230 / 630 * Math.PI, -1 / 1200 * Math.PI, 3, 4.95, [
                    0,
                    -20
                ], 0, 1.7)
            },
            {
                func: dCurve(285 / 630 * Math.PI, -1 / 1400 * Math.PI, 3, 4.9, [
                    0,
                    -20
                ], 0, 1.7)
            }
        ]
    },
    {
        id: 168,
        p: 2,
        cost: 6,
        name: "トリカゴ",
        shots: [
            {
                func: dFunc(7.0 * Math.sin(0.000 / 12 * Math.PI), 7.0 * Math.cos(0.000 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(7.0 * Math.sin(1.430 / 12 * Math.PI), 7.0 * Math.cos(1.430 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(7.0 * Math.sin(-1.430 / 12 * Math.PI), 7.0 * Math.cos(-1.430 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(7.0 * Math.sin(-2.570 / 12 * Math.PI), 7.0 * Math.cos(-2.570 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(7.0 * Math.sin(2.570 / 12 * Math.PI), 7.0 * Math.cos(2.570 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(5.0 * Math.sin(0.515 / 12 * Math.PI), 5.0 * Math.cos(0.515 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(5.0 * Math.sin(-0.515 / 12 * Math.PI), 5.0 * Math.cos(-0.515 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(5.0 * Math.sin(-1.700 / 12 * Math.PI), 5.0 * Math.cos(-1.700 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            },
            {
                func: dFunc(5.0 * Math.sin(1.700 / 12 * Math.PI), 5.0 * Math.cos(1.700 / 12 * Math.PI), 3, 0, [
                    0,
                    -10
                ])
            }
        ]
    },
    {
        id: 169,
        p: 2,
        cost: 8,
        name: "ダブルウィング",
        shots: [
            {
                func: dCurve(1 / 6.5 * Math.PI, -1 / 930 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 400
            },
            {
                func: dCurve(1 / 70 * Math.PI, -1 / 900 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 400
            },
            {
                func: dCurve(-70 / 630 * Math.PI, -1 / 890 * Math.PI, 3, 5.1, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 400
            },
            {
                func: dCurve(170 / 630 * Math.PI, -1 / 1100 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 400
            },
            {
                func: dCurve(230 / 630 * Math.PI, -1 / 1200 * Math.PI, 3, 4.95, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 400
            },
            {
                func: dCurve(285 / 630 * Math.PI, -1 / 1400 * Math.PI, 3, 4.9, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 400
            },
            {
                func: dCurve(-1 / 6.5 * Math.PI, 1 / 930 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 1200
            },
            {
                func: dCurve(-1 / 70 * Math.PI, 1 / 900 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 1200
            },
            {
                func: dCurve(70 / 630 * Math.PI, 1 / 890 * Math.PI, 3, 5.1, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 1200
            },
            {
                func: dCurve(-170 / 630 * Math.PI, 1 / 1100 * Math.PI, 3, 5, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 1200
            },
            {
                func: dCurve(-230 / 630 * Math.PI, 1 / 1200 * Math.PI, 3, 4.95, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 1200
            },
            {
                func: dCurve(-285 / 630 * Math.PI, 1 / 1400 * Math.PI, 3, 4.9, [
                    0,
                    -20
                ], 0, 1.7),
                delay: 1200
            }
        ]
    },
    {
        id: 170,
        p: 0,
        cost: 3,
        catchable: true,
        name: "スローブーメラン",
        shots: [
            {
                func: daen2(400, 140, 0.01, 3, 380)
            }
        ]
    },
    {
        id: 171,
        p: 2,
        cost: 6,
        name: "ハサミショット",
        shots: [
            {
                func: dFunc(-4.6 * 0.9, Math.sqrt(352.86) * 0.9, 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 0,
                drill: true
            },
            {
                func: dFunc(-8.5 * 0.9, Math.sqrt(301.77) * 0.9, 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 0,
                drill: true
            },
            {
                func: dFunc(4.6 * 0.9, Math.sqrt(352.86) * 0.9, 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 0,
                drill: true
            },
            {
                func: dFunc(8.5 * 0.9, Math.sqrt(301.77) * 0.9, 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 172,
        p: 2,
        cost: 4,
        name: "オオガマ",
        catchable: true,
        shots: [
            {
                func: daen2(395, 380, 0.014, 3, 350, 2, 0),
                delay: 50
            }
        ]
    },
    {
        id: 173,
        p: 2,
        cost: 10,
        name: "ジャグリング",
        catchable: true,
        shots: [
            {
                func: daen2(410, 100, 0.0098, 3, 360),
                delay: 300
            },
            {
                func: daen2(410, 175, 0.0123, 3, 360),
                delay: 300
            },
            {
                func: daen2(410, 250, 0.0148, 3, 360),
                delay: 300
            },
            {
                func: daen2(410, -100, 0.0110, 3, 360),
                delay: 300
            },
            {
                func: daen2(410, -175, 0.0135, 3, 360),
                delay: 300
            },
            {
                func: daen2(410, -250, 0.0160, 3, 360),
                delay: 300
            }
        ]
    },
    {
        id: 174,
        p: 0,
        cost: 1,
        name: "スーパースロー",
        shots: [
            {
                func: dFunc(0, 1.8, 3),
                delay: 0
            }
        ]
    },
    {
        id: 175,
        p: 2,
        cost: 3,
        name: "カカシをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 15);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 176,
        p: 2,
        cost: 5,
        name: "カカシスター",
        shots: kakashistar(false, 13.5)
    },
    {
        id: 177,
        p: 3,
        cost: 10,
        name: "コメット",
        shots: [
            {
                func: dKaiten(0, 0.05 * Math.PI, 25.5, 0, 15, 2.3, 5, 1, 1, [
                    0,
                    -30
                ]),
                delay: 150
            },
            {
                func: dKaiten(2 / 3 * Math.PI, 0.05 * Math.PI, 25.5, 0, 15, 2.3, 5, 1, 1, [
                    0,
                    -30
                ]),
                delay: 150
            },
            {
                func: dKaiten(-2 / 3 * Math.PI, 0.05 * Math.PI, 25.5, 0, 15, 2.3, 5, 1, 1, [
                    0,
                    -30
                ]),
                delay: 150
            }
        ]
    },
    {
        id: 178,
        p: 2,
        cost: 4,
        name: "フットワーク",
        shots: [
            {
                func: huurie()
            }
        ]
    },
    {
        id: 179,
        p: 2,
        cost: 5,
        name: "フック",
        shots: [
            {
                func: kasoku4(14, -0.000168, 0.95, 5, 0, [
                    40,
                    -170
                ]),
                delay: 110
            }
        ]
    },
    {
        id: 180,
        p: 2,
        cost: 3,
        name: "コークスクリュー",
        shots: [
            {
                func: kasoku7(0.00000004, 0.000000009, 5, 0, [
                    -60,
                    -100
                ]),
                delay: 50,
                drill: true
            }
        ]
    },
    {
        id: 181,
        p: 3,
        cost: 8,
        name: "デンプシーロール",
        shots: [
            {
                func: kasoku5(21, -0.0125, 0.84, 5, 0, [
                    30,
                    -50
                ]),
                delay: 250
            },
            {
                func: kasoku5(21, -0.0125, 0.84, 5, 0, [
                    30,
                    -50
                ]),
                delay: 600
            },
            {
                func: kasoku5(21, -0.0125, 0.84, 5, 0, [
                    30,
                    -50
                ]),
                delay: 1050
            },
            {
                func: kasoku5(-21, 0.0125, 0.84, 5, 0, [
                    -30,
                    -50
                ]),
                delay: 475
            },
            {
                func: kasoku5(-21, 0.0125, 0.84, 5, 0, [
                    -30,
                    -50
                ]),
                delay: 825
            },
            {
                func: kasoku5(-21, 0.0125, 0.84, 5, 0, [
                    -30,
                    -50
                ]),
                delay: 1275
            }
        ]
    },
    {
        id: 182,
        p: 10,
        cost: 10,
        name: "サポーター",
        shots: []
    },
    {
        id: 183,
        p: 10,
        cost: 10,
        name: "かくれファン",
        shots: []
    },
    {
        id: 184,
        p: 2,
        cost: 4,
        name: "ボディガード",
        shots: [
            {
                func: syuki({
                    1: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 29);
                    }),
                    2: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 30);
                    }),
                    0: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 31);
                    })
                }, 3)
            }
        ]
    },
    {
        id: 185,
        p: 10,
        cost: 10,
        name: "バックダンサー",
        shots: []
    },
    {
        id: 186,
        p: 0,
        cost: 3,
        name: "リーダーカーブ",
        shots: [
            {
                func: curve(0.9, 0.92, 17.5, 3)
            }
        ]
    },
    {
        id: 187,
        p: 2,
        cost: 4,
        name: "デルタゴート",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 21);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 188,
        p: 2,
        cost: 4,
        name: "カーブゴート",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 22);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 189,
        p: 2,
        cost: 4,
        name: "ゴートボム",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 33);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 190,
        p: 0,
        cost: 2,
        name: "ろくろ",
        shots: [
            {
                func: rokuro()
            }
        ]
    },
    {
        id: 191,
        p: 1,
        cost: 2,
        name: "せなかのツボ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 16);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 192,
        p: 2,
        cost: 1,
        X: true,
        name: "へんかのツボ",
        shots: [
            {
                func: X({
                    1: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 8);
                    }),
                    2: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 9);
                    }),
                    3: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 9);
                    }),
                    4: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 10);
                    }),
                    5: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 10);
                    }),
                    6: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 11);
                    }),
                    7: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 11);
                    }),
                    8: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 12);
                    }),
                    9: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 12);
                    }),
                    10: effect((p)=>{
                        p.isme && p.parent.game.setStruct(p.parent.game.me, 13);
                    })
                }),
                delay: 0
            }
        ]
    },
    {
        id: 193,
        p: 1,
        cost: 5,
        name: "モノマネのツボ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 4);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 194,
        p: 0,
        cost: 3,
        name: "イナズマぎり",
        shots: [
            {
                func: inazuma()
            }
        ]
    },
    {
        id: 195,
        p: 2,
        cost: 4,
        name: "エックスぎり",
        shots: [
            {
                func: xgiri1(),
                delay: 160,
                drill: true
            },
            {
                func: xgiri2(),
                delay: 160,
                drill: true
            }
        ]
    },
    {
        id: 196,
        p: 2,
        cost: 4,
        name: "ヘビ",
        shots: [
            {
                func: snake(3),
                drill: true
            },
            {
                func: delay(36.5, snake(1.5))
            },
            {
                func: delay(73, snake(1.5))
            },
            {
                func: delay(109.5, snake(1.5))
            },
            {
                func: delay(146, snake(1.5))
            }
        ]
    },
    {
        id: 197,
        p: 3,
        cost: 9,
        catchable: true,
        name: "ツバメがえし",
        shots: [
            {
                func: daen2(420, 0, 0.044, 3, 380)
            }
        ]
    },
    {
        id: 198,
        p: 2,
        cost: 6,
        name: "ドリルスター",
        shots: [
            {
                func: dFunc(20 * Math.sin(16.87 / 180 * Math.PI), 20 * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                    0,
                    -10
                ]),
                drill: true
            },
            {
                func: dFunc(0, 20, 5, 0, [
                    0,
                    -10
                ]),
                drill: true
            },
            {
                func: dFunc(-20 * Math.sin(16.87 / 180 * Math.PI), 20 * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                    0,
                    -10
                ]),
                drill: true
            }
        ]
    },
    {
        id: 199,
        p: 2,
        cost: 4,
        name: "トビウオ",
        shots: [
            {
                func: ago(2.3, 0.92, 20, 3, [
                    0,
                    10
                ])
            }
        ]
    },
    {
        id: 200,
        p: 2,
        cost: 4,
        name: "サテライト",
        shots: [
            {
                func: dFunc(0, 16, 1.5, 0)
            },
            {
                func: dKaitenFuncif(5, 0.01 * Math.PI, 1 / 2 * Math.PI, 0.009 * Math.PI, 0, 6.4, 0, 6.4, 3, 0, 5, [
                    0,
                    0
                ], 5, 0)
            },
            {
                func: dKaitenFuncif(5, 0.01 * Math.PI, -1 / 2 * Math.PI, 0.009 * Math.PI, 0, 6.4, 0, 6.4, 3, 0, 5, [
                    0,
                    0
                ], 5, 0)
            }
        ]
    },
    {
        id: 201,
        p: 2,
        cost: 6,
        name: "ミックススター",
        shots: kakashistar(true, 22)
    },
    {
        id: 202,
        p: 2,
        cost: 4,
        name: "ヘヴィカーブ",
        shots: [
            {
                func: curve(1.05, 0.95, 12, 10, [
                    0,
                    10
                ]),
                delay: 0
            }
        ]
    },
    {
        id: 203,
        p: 0,
        cost: 2,
        name: "ドリルよいどれ",
        shots: [
            {
                func: yoidore(0.8),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 204,
        p: 2,
        cost: 3,
        name: "ドリルブーメラン",
        catchable: true,
        shots: [
            {
                func: daen2(400, -30, 0.012, 3, 380),
                drill: true
            }
        ]
    },
    {
        id: 205,
        p: 0,
        cost: 2,
        name: "オバケよいどれ",
        shots: [
            {
                func: yoidore(0.8),
                delay: 0,
                obake: true
            }
        ]
    },
    {
        id: 206,
        p: 0,
        cost: 2,
        name: "オバケドリル",
        shots: [
            {
                func: dFunc(0, 14, 3),
                drill: true,
                obake: true
            }
        ]
    },
    {
        id: 207,
        p: 2,
        cost: 4,
        name: "しんかショット",
        shots: [
            {
                func: shinka()
            }
        ]
    },
    {
        id: 208,
        p: 2,
        cost: 4,
        name: "ミラーふうせん",
        shots: [
            {
                func: mirrorfusen()
            }
        ]
    },
    {
        id: 209,
        p: 0,
        cost: 3,
        name: "ヘヴィモチ",
        shots: [
            {
                func: shinaru(9)
            }
        ]
    },
    {
        id: 210,
        p: 3,
        cost: 8,
        name: "ドリルラッシュ",
        shots: rush(1, true)
    },
    {
        id: 211,
        p: 3,
        cost: 1,
        X: true,
        name: "へんそくショット",
        shots: [
            {
                func: X({
                    1: dFunc(0, 9, 3),
                    2: dFunc(0, 15, 3),
                    3: dFunc(0, 21, 3),
                    4: dFunc(0, 27, 3),
                    5: dFunc(0, 33, 3),
                    6: dFunc(0, 39, 3),
                    7: dFunc(0, 45, 3),
                    8: dFunc(0, 51, 3),
                    9: dFunc(0, 57, 3),
                    10: dFunc(0, 63, 3)
                }),
                delay: 0
            }
        ]
    },
    {
        id: 212,
        p: 3,
        cost: 8,
        name: "ムーンエイト",
        shots: [
            {
                func: dFunc(0.00, 14, 3, 0, [
                    0,
                    10
                ]),
                delay: 300,
                drill: true
            },
            {
                func: curve(0.40, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 445,
                drill: true
            },
            {
                func: curve(0.80, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 590,
                drill: true
            },
            {
                func: curve(1.20, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 735,
                drill: true
            },
            {
                func: curve(1.60, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 880,
                drill: true
            },
            {
                func: curve(2.00, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 1025,
                drill: true
            },
            {
                func: curve(2.40, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 1170,
                drill: true
            },
            {
                func: curve(2.80, 0.93, 14, 3, [
                    0,
                    10
                ]),
                delay: 1315,
                drill: true
            }
        ]
    },
    {
        id: 213,
        p: 3,
        cost: 6,
        name: "バルーンファイブ'",
        shots: [
            {
                func: fusen(8.114 * Math.sin(0.00 / 12 * Math.PI), 8.114 * Math.cos(0.00 / 12 * Math.PI), 1.5, 8)
            },
            {
                func: fusen(8.114 * Math.sin(0.95 / 12 * Math.PI), 8.114 * Math.cos(0.95 / 12 * Math.PI), 1.5, 8)
            },
            {
                func: fusen(8.114 * Math.sin(-0.95 / 12 * Math.PI), 8.114 * Math.cos(-0.95 / 12 * Math.PI), 1.5, 8)
            },
            {
                func: fusen(8.114 * Math.sin(1.90 / 12 * Math.PI), 8.114 * Math.cos(1.90 / 12 * Math.PI), 1.5, 8)
            },
            {
                func: fusen(8.114 * Math.sin(-1.90 / 12 * Math.PI), 8.114 * Math.cos(-1.90 / 12 * Math.PI), 1.5, 8)
            }
        ]
    },
    {
        id: 214,
        p: 0,
        cost: 2,
        name: "ツボショットA",
        shots: [
            {
                func: tuboA()
            },
            {
                func: tuboA(-1)
            }
        ]
    },
    {
        id: 215,
        p: 2,
        cost: 3,
        name: "せなかのキズ",
        catchable: true,
        shots: [
            {
                func: syuki({
                    0: senaka(),
                    1: senaka(-5.5 / 6 * Math.PI, -0.00001 * Math.PI, 3, 8)
                }, 2)
            }
        ]
    },
    {
        id: 216,
        p: 0,
        cost: 3,
        name: "つぼショットB",
        shots: [
            {
                func: tuboB()
            },
            {
                func: tuboB(-1)
            }
        ]
    },
    {
        id: 217,
        p: 0,
        cost: 10,
        name: "ダークマター試",
        shots: [
            {
                func: kasoku2(-0.003, 1.6, 1.5, 0, [
                    270,
                    -50
                ]),
                drill: true
            },
            {
                func: kasoku(-0.35, 1.6, 1.5, 0, [
                    270,
                    -50
                ]),
                drill: true
            },
            {
                func: kasoku(-0.45, 1.6, 1.5, 0, [
                    270,
                    -50
                ]),
                drill: true
            },
            {
                func: kasoku5(9, -0.00005, 1.6, 1.5, 0, [
                    30,
                    -10
                ]),
                drill: true
            },
            {
                func: kasoku(-0.85, 1.6, 1.5, 0, [
                    280,
                    -50
                ]),
                drill: true
            }
        ]
    },
    {
        id: 218,
        p: 0,
        cost: 2,
        name: "ダークリーダー",
        shots: [
            {
                func: dFunc(0, 5, 3),
                drill: true
            },
            {
                func: dark(),
                drill: true
            },
            {
                func: dark2(),
                drill: true
            },
            {
                func: dark2(-1),
                drill: true
            }
        ]
    },
    {
        id: 219,
        p: 2,
        cost: 4,
        name: "ダークゴート",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 32);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 220,
        p: 2,
        cost: 7,
        name: "ダークマター",
        shots: [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11
        ].map((e)=>({
                func: darkmat(3 * Math.PI / 4 + e * Math.PI / 6, 0.825 + 0.10 * Math.sin(17 * e + 3) + 0.02 * Math.cos(7 * e * e + 2), Math.PI * Math.sin(17 * e + 3) / 4 + Math.PI * Math.cos(7 * e * e + 2) / 12),
                delay: 550,
                drill: true
            }))
    },
    {
        id: 221,
        p: 0,
        cost: 10,
        name: "ネット",
        shots: [
            {
                func: spider1(0, 12, 1.5)
            },
            {
                func: spider2(0, 12, 1.5)
            },
            {
                func: spider3(0, 12, 1.5)
            },
            {
                func: spider4(0, 12, 1.5)
            },
            {
                func: spider5(0, 12, 1.5)
            },
            {
                func: spider6(0, 12, 1.5)
            },
            {
                func: spider7(0, 12, 1.5)
            }
        ]
    },
    {
        id: 222,
        p: 10,
        cost: 10,
        name: "a",
        shots: [
            {
                func: ruijo()
            }
        ]
    },
    {
        id: 223,
        p: 1,
        cost: 4,
        name: "くものす",
        shots: [
            {
                func: effect((s)=>{
                    if (s.isme) {
                        s.parent.game.enemy.st.speed *= 0.98;
                    } else {
                        s.parent.game.me.st.speed *= 0.98;
                    }
                })
            }
        ]
    },
    {
        id: 224,
        p: 10,
        cost: 10,
        name: "てんめつショット",
        shots: [
            {
                func: dFunx()
            }
        ]
    },
    {
        id: 225,
        p: 1,
        cost: 2,
        name: "だましP",
        shots: [
            {
                func: dFunc(0, 4, 7.5),
                delay: 0,
                texture: "P"
            }
        ]
    },
    {
        id: 226,
        p: 2,
        cost: 3,
        name: "ヒトデをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 0);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 227,
        p: 1,
        cost: 3,
        name: "てっぺきをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 1);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 228,
        p: 1,
        cost: 3,
        name: "かやく",
        shots: kayaku(18, 7, 0, 10)
    },
    {
        id: 229,
        p: 1,
        cost: 3,
        name: "ドリル",
        shots: kayaku(20, 13, 0, 10, false, true)
    },
    {
        id: 230,
        p: 1,
        cost: 3,
        name: "オバケ",
        shots: kayaku(22, 11, 200, 10, true)
    },
    {
        id: 231,
        p: 1,
        cost: 3,
        name: "あわ",
        shots: awabomb(false, false)
    },
    {
        id: 232,
        p: 1,
        cost: 3,
        name: "へんか1",
        shots: kayaku(6, 7, 0, 5)
    },
    {
        id: 233,
        p: 1,
        cost: 3,
        name: "へんか2",
        shots: [
            {
                func: dFunc(0, 25, 1.5)
            }
        ]
    },
    {
        id: 234,
        p: 0,
        cost: 0,
        name: "へんか3",
        shots: tubo_spread(6, -1.42, 1.5, 3, 1)
    },
    {
        id: 235,
        p: 1,
        cost: 3,
        name: "へんか4",
        shots: [
            {
                func: dFunc(0, 18, 3)
            },
            {
                func: dFunc(0, 18, 3),
                delay: 170
            },
            {
                func: dFunc(0, 18, 3),
                delay: 320
            }
        ]
    },
    {
        id: 236,
        p: 0,
        cost: 0,
        name: "へんか5",
        shots: tubo_spread(8, 1.7, 1.5, 3, 1.5)
    },
    {
        id: 237,
        p: 1,
        cost: 3,
        name: "へんか6",
        shots: [
            {
                func: dFunc(0, 27, 11)
            }
        ]
    },
    {
        id: 238,
        p: 0,
        cost: 2,
        name: "カカシショット",
        shots: [
            {
                func: kakashi1(1.5),
                drill: true
            },
            {
                func: kakashi2(1.5),
                obake: true
            },
            {
                func: kakashi3(1.5)
            }
        ]
    },
    {
        id: 239,
        p: 0,
        cost: 0,
        name: "せなかショット",
        shots: [
            {
                func: sena(0, -5, 3, 0, [
                    0,
                    0
                ])
            }
        ]
    },
    {
        id: 240,
        p: 1,
        cost: 3,
        name: "プチよいどれ",
        shots: [
            {
                func: yoidore(0.45, 1.5)
            }
        ]
    },
    {
        id: 241,
        p: 1,
        cost: 3,
        name: "ふりょうよいどれ",
        shots: [
            {
                func: yoidore(0.55, 1.5),
                drill: true
            }
        ]
    },
    {
        id: 242,
        p: 2,
        cost: 4,
        name: "クジラツイン",
        shots: [
            {
                func: dFunc(5, 15, 8),
                delay: 0
            },
            {
                func: dFunc(-5, 15, 8),
                delay: 0
            }
        ]
    },
    {
        id: 243,
        p: 2,
        cost: 4,
        name: "ライオンツイン",
        shots: [
            {
                func: dFunc(5.2, 15, 9.8),
                delay: 0,
                drill: true
            },
            {
                func: dFunc(-5.2, 15, 9.8),
                delay: 0,
                drill: true
            }
        ]
    },
    {
        id: 244,
        p: 0,
        cost: 2,
        name: "子分ショット",
        shots: [
            {
                func: dFunc(0, 8.8, 1.5)
            }
        ]
    },
    {
        id: 245,
        p: 0,
        cost: 2,
        name: "デルタ子分ショット",
        shots: [
            {
                func: dFuncifif(0, 9, 0, 0, 0, 17, 25, 10, 0, 1.5, [
                    0,
                    0
                ])
            },
            {
                func: dFuncifif(-4.5 * Math.sqrt(3), -4.5, 0, 0, 0, 17, 25, 20, 0, 1.5, [
                    0,
                    0
                ])
            },
            {
                func: dFuncifif(4.5 * Math.sqrt(3), -4.5, 0, 0, 0, 17, 25, 30, 0, 1.5, [
                    0,
                    0
                ])
            }
        ]
    },
    {
        id: 246,
        p: 0,
        cost: 2,
        name: "カーブ子分ショット",
        shots: [
            {
                func: curve(0.5, 0.9, 8.8, 1.5, [
                    0,
                    0
                ])
            }
        ]
    },
    {
        id: 247,
        p: 0,
        cost: 2,
        name: "タマゴショット",
        shots: [
            {
                func: dFunc(0, 12, 1.5)
            }
        ]
    },
    {
        id: 248,
        p: 0,
        cost: 2,
        name: "タマゴ火薬",
        shots: eggbomb(0.7)
    },
    {
        id: 249,
        p: 1,
        cost: 3,
        name: "オバケボーイ",
        shots: [
            {
                func: dFunc(0, 16.5, 1.5),
                obake: true
            }
        ]
    },
    {
        id: 250,
        p: 1,
        cost: 3,
        name: "モグラボーイ",
        shots: [
            {
                func: dFunc(0, 16.5, 1.5),
                drill: true
            }
        ]
    },
    {
        id: 251,
        p: 1,
        cost: 3,
        name: "クジラボディ",
        shots: [
            {
                func: dFunc(0, 10, 7)
            }
        ]
    },
    {
        id: 252,
        p: 1,
        cost: 3,
        name: "ナメボディ",
        shots: [
            {
                func: curve(0.4, 0.75, 2.8, 7),
                drill: true
            }
        ]
    },
    {
        id: 253,
        p: 1,
        cost: 3,
        name: "シシボディ",
        shots: [
            {
                func: dFunc(0, 10.5, 7.5),
                drill: true
            }
        ]
    },
    {
        id: 254,
        p: 1,
        cost: 3,
        name: "ウサギボーイ",
        shots: [
            {
                func: dFunc(0, 18, 1.5)
            }
        ]
    },
    {
        id: 255,
        p: 1,
        cost: 3,
        name: "ダークゴート中身",
        shots: [
            {
                func: dFuncifif(0, 7.7, 0, 0, 0, 12.5, 30, 3, 0, 1.5, [
                    0,
                    -5
                ]),
                drill: true
            },
            {
                func: dFuncifif(7.7 * Math.sin(0.4 * Math.PI), 7.7 * Math.cos(0.4 * Math.PI), 0, 0, 0, 19.5, 30, 2, 0, 1.5, [
                    0,
                    -5
                ]),
                drill: true
            },
            {
                func: dFuncifif(-7.7 * Math.sin(0.4 * Math.PI), 7.7 * Math.cos(0.4 * Math.PI), 0, 0, 0, 19.5, 30, 2, 0, 1.5, [
                    0,
                    -5
                ]),
                drill: true
            },
            {
                func: dFuncifif(7.7 * Math.sin(0.8 * Math.PI), 7.7 * Math.cos(0.8 * Math.PI), 0, 0, 0, 26, 30, 2, 0, 1.5, [
                    0,
                    -5
                ]),
                drill: true
            },
            {
                func: dFuncifif(-7.7 * Math.sin(0.8 * Math.PI), 7.7 * Math.cos(0.8 * Math.PI), 0, 0, 0, 26, 30, 2, 0, 1.5, [
                    0,
                    -5
                ]),
                drill: true
            }
        ]
    },
    {
        id: 256,
        p: 1,
        cost: 3,
        name: "ゴートボム中身",
        shots: [
            {
                func: dCurve(0, -0.00615 * Math.PI, 1.5, 4, [
                    0,
                    -5
                ])
            },
            {
                func: dCurve(0.4 * Math.PI, -0.00615 * Math.PI, 1.5, 4, [
                    0,
                    -5
                ])
            },
            {
                func: dCurve(-0.4 * Math.PI, -0.00615 * Math.PI, 1.5, 4, [
                    0,
                    -5
                ])
            },
            {
                func: dCurve(0.8 * Math.PI, -0.00615 * Math.PI, 1.5, 4, [
                    0,
                    -5
                ])
            },
            {
                func: dCurve(-0.8 * Math.PI, -0.00615 * Math.PI, 1.5, 4, [
                    0,
                    -5
                ])
            }
        ]
    },
    {
        id: 257,
        p: 0,
        cost: 3,
        name: "よいどれカーブ",
        shots: [
            {
                func: curveyoidore(),
                delay: 0
            }
        ]
    },
    {
        id: 258,
        p: 3,
        cost: 8,
        name: "カーブラッシュ",
        shots: curverush(80 / 71)
    },
    {
        id: 259,
        p: 1,
        cost: 3,
        name: "プチカーブよいどれ",
        shots: [
            {
                func: curveyoidore(0.45, 1.5)
            }
        ]
    },
    {
        id: 260,
        p: 1,
        cost: 5,
        name: "あくとうをよぶ",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 39);
                }),
                delay: 0
            }
        ]
    },
    {
        id: 261,
        p: 1,
        cost: 3,
        name: "ファンタボディ",
        shots: [
            {
                func: dFunc(0, 7.2, 7.5),
                obake: true
            }
        ]
    },
    {
        id: 262,
        p: 2,
        cost: 7,
        name: "ダンス",
        shots: [
            {
                func: effect((p)=>{
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 34, undefined, {
                        x: 50
                    });
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 35, undefined, {
                        x: -70
                    });
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 36, undefined, {
                        x: 30
                    });
                    p.isme && p.parent.game.setStruct(p.parent.game.me, 37, undefined, {
                        x: -10
                    });
                }),
                delay: 0
            }
        ]
    },
    {
        id: 263,
        p: 0,
        cost: 2,
        name: "子ヒツジショット",
        shots: [
            {
                func: fuwafuwa(1.5, 0.5)
            }
        ]
    },
    {
        id: 264,
        p: 0,
        cost: 0,
        name: "子ヒツジショット",
        shots: [
            {
                func: fuwa(10 * Math.sin(22 * Math.PI / 180), 10 * Math.cos(22 * Math.PI / 180), 5.0, 0, 60, 3, 0, 0)
            }
        ]
    }
];
const skillMap = new Map(skill_list.map((s)=>[
        s.id,
        s
    ]));
function skillById(id) {
    const skill = skillMap.get(id);
    if (!skill) throw new Error(`unknown skill id: ${id}`);
    return skill;
}
const chara_list = [
    {
        name: "ヒトデせいじん",
        desc: "バランスのとれた使いやすいやつ！",
        skill1: [
            0,
            84
        ],
        skill2: [
            1,
            85,
            198,
            199,
            200,
            201,
            226
        ],
        skill3: [
            2,
            86
        ]
    },
    {
        name: "ウサギせいじん",
        desc: "こいつのショットはシンプルにはやい！",
        skill1: [
            3
        ],
        skill2: [
            4,
            88,
            89
        ],
        skill3: [
            5,
            90,
            91,
            211
        ]
    },
    {
        name: "タコせいじん",
        desc: "クネクネまがるショットをうつひねくれものだ！",
        skill1: [
            6,
            92
        ],
        skill2: [
            7,
            93,
            94,
            202
        ],
        skill3: [
            8,
            95
        ]
    },
    {
        name: "オバケせいじん",
        desc: "おそろしいオバケショットの使い手だ！",
        skill1: [
            9,
            205,
            206
        ],
        skill2: [
            10,
            96,
            97,
            98
        ],
        skill3: [
            11,
            99
        ]
    },
    {
        name: "モグラせいじん",
        desc: "Pボックスをつらぬくドリルをあやつる！",
        skill1: [
            12,
            203,
            206
        ],
        skill2: [
            13,
            100,
            101,
            102,
            198,
            204
        ],
        skill3: [
            14,
            103
        ]
    },
    {
        name: "クジラせいじん",
        desc: "ショットがデカい! へヴィ級ファイター！",
        skill1: [
            15,
            104
        ],
        skill2: [
            16,
            105,
            106,
            202
        ],
        skill3: [
            17,
            107
        ]
    },
    {
        name: "カエルせいじん",
        desc: "突然ふくらむ風船みたいなやつだ！",
        skill1: [
            18
        ],
        skill2: [
            19,
            108,
            109,
            110,
            207,
            208,
            213
        ],
        skill3: [
            20,
            111
        ]
    },
    {
        name: "ナメクジせいじん",
        desc: "いやらしい戦法をとる！",
        skill1: [
            21,
            112
        ],
        skill2: [
            22,
            113,
            114,
            208
        ],
        skill3: [
            23,
            115
        ]
    },
    {
        name: "ヒツジせいじん",
        desc: "ふわふわしててもあたればちめいしょうだ！",
        skill1: [
            24
        ],
        skill2: [
            25
        ],
        skill3: [
            26
        ]
    },
    {
        name: "イカせいじん",
        desc: "きたない戦法をこのむイカれたやつだ！",
        skill1: [
            27,
            120
        ],
        skill2: [
            28,
            121
        ],
        skill3: [
            29,
            123
        ]
    },
    {
        name: "シシせいじん",
        desc: "ハイパーショットはすべてをふんさいする！",
        skill1: [
            30,
            124
        ],
        skill2: [
            31,
            125,
            126,
            127
        ],
        skill3: [
            32
        ]
    },
    {
        name: "イテせいじん",
        desc: "ねらったエモノをクールにおいこむスペース狩人だ！",
        skill1: [
            33,
            129
        ],
        skill2: [
            34,
            130,
            131
        ],
        skill3: [
            35,
            132
        ]
    },
    {
        name: "ウオせいじん",
        desc: "むじゅうりょくの海をすいすいおよぐ！",
        skill1: [
            36,
            133
        ],
        skill2: [
            37,
            134,
            135,
            199
        ],
        skill3: [
            38,
            137
        ]
    },
    {
        name: "テンビンせいじん",
        desc: "宇宙の秩序をみだすものにさばきをくだす！",
        skill1: [
            39,
            138
        ],
        skill2: [
            40,
            139,
            140
        ],
        skill3: [
            41,
            141
        ]
    },
    {
        name: "ピエロせいじん",
        desc: "鏡の法則をつかんだら一人前のピエロ星人だ！",
        skill1: [
            42
        ],
        skill2: [
            43,
            142,
            143,
            208,
            225
        ],
        skill3: [
            44,
            144
        ]
    },
    {
        name: "カピバラせいじん",
        desc: "おだやかな性格でともだちが多い！",
        skill1: [
            45,
            146,
            203,
            205,
            257
        ],
        skill2: [
            46,
            147,
            148,
            260
        ],
        skill3: [
            47,
            149,
            210,
            258
        ]
    },
    {
        name: "ムーンせいじん",
        desc: "ゆらゆらうごくミステリアスな存在だ！",
        skill1: [
            48,
            150
        ],
        skill2: [
            49,
            151,
            152,
            200
        ],
        skill3: [
            50,
            153,
            212
        ]
    },
    {
        name: "カニせいじん",
        desc: "怒るとあわをたくさんはいてくる！",
        skill1: [
            51,
            154
        ],
        skill2: [
            52,
            155,
            156
        ],
        skill3: [
            53,
            157
        ]
    },
    {
        name: "フタゴせいじん",
        desc: "1度に2発うってくるやっかいなフタゴだ！",
        skill1: [
            54,
            158
        ],
        skill2: [
            55,
            159,
            160
        ],
        skill3: [
            56,
            161
        ]
    },
    {
        name: "ファントムせいじん",
        desc: "顔ににあわずおくびょうな性格だ！",
        skill1: [
            57,
            162,
            205,
            206
        ],
        skill2: [
            58,
            163,
            164
        ],
        skill3: [
            59,
            165
        ]
    },
    {
        name: "ニワトリせいじん",
        desc: "大切なタマゴをこわすものは絶対にゆるさない！",
        skill1: [
            60
        ],
        skill2: [
            61,
            167,
            168
        ],
        skill3: [
            62,
            169
        ]
    },
    {
        name: "サソリせいじん",
        desc: "じまんのハサミでブーメランをキャッチ！",
        skill1: [
            63,
            170
        ],
        skill2: [
            64,
            171,
            172,
            204
        ],
        skill3: [
            65,
            173
        ]
    },
    {
        name: "カカシせいじん",
        desc: "練習にきた宇宙人を返りうちにするのが生きがいだ！",
        skill1: [
            66,
            174
        ],
        skill2: [
            67,
            175,
            176,
            201
        ],
        skill3: [
            68,
            177
        ]
    },
    {
        name: "オウシせいじん",
        desc: "あいさつがわりのジャブであいてをノックアウト！",
        skill1: [
            69
        ],
        skill2: [
            70,
            178,
            179,
            180
        ],
        skill3: [
            71,
            181
        ]
    },
    {
        name: "オトメせいじん",
        desc: "じぶんの手は汚さない宇宙のトップアイドルだ！",
        skill1: [
            72
        ],
        skill2: [
            73,
            184
        ],
        skill3: [
            74,
            262
        ]
    },
    {
        name: "ヤギせいじん",
        desc: "おだやかにみえるがすべてをぶっこわしたいとおもっている！",
        skill1: [
            75,
            186
        ],
        skill2: [
            76,
            187,
            188
        ],
        skill3: [
            77,
            189
        ]
    },
    {
        name: "ミズガメせいじん",
        desc: "まかふしぎなパワーをたくわえている！",
        skill1: [
            78,
            190,
            214,
            216
        ],
        skill2: [
            79,
            191,
            192
        ],
        skill3: [
            80,
            193
        ]
    },
    {
        name: "ペルセウスせいじん",
        desc: "あらゆる武器をつかいこなすウェポンマスターだ！",
        skill1: [
            81,
            194
        ],
        skill2: [
            82,
            195,
            196,
            215
        ],
        skill3: [
            83,
            197
        ]
    }
];
function yoidore(s = 1, size = 3, dx1 = 3.4, dx2 = -4.6, dx3 = 8, dx4 = -6.9, dx5 = -2.8, dx6 = 6.6, dx7 = 2.5, dy1 = 18.8125, dy2 = 18.35, dy3 = 17.3, dy4 = 18.13, dy5 = 19.55, dy6 = 17.92, dy7 = 19.3, add = 0, [x, y] = [
    0,
    0
]) {
    return syuki({
        0: dFunc(dx7 * s, dy7 * s, size, add, [
            x,
            y
        ]),
        1: dFunc(dx1 * s, dy1 * s, size, add, [
            x,
            y
        ]),
        2: dFunc(dx2 * s, dy2 * s, size, add, [
            x,
            y
        ]),
        3: dFunc(dx3 * s, dy3 * s, size, add, [
            x,
            y
        ]),
        4: dFunc(dx4 * s, dy4 * s, size, add, [
            x,
            y
        ]),
        5: dFunc(dx5 * s, dy5 * s, size, add, [
            x,
            y
        ]),
        6: dFunc(dx6 * s, dy6 * s, size, add, [
            x,
            y
        ])
    }, 7);
}
function curveyoidore(s = 1, size = 3, dx1 = 3.4, dx2 = -4.6, dx3 = 8, dx4 = -6.9, dx5 = -2.8, dx6 = 6.6, dx7 = 2.5, dy1 = 18.8125, dy2 = 18.35, dy3 = 17.3, dy4 = 18.13, dy5 = 19.55, dy6 = 17.92, dy7 = 19.3, [x, y] = [
    0,
    0
]) {
    return syuki({
        0: yoic(dx7 * s, 0.98, 0.93, dy7 * s, size, [
            x,
            y
        ]),
        1: yoic(dx1 * s, 0.98, 0.93, dy1 * s, size, [
            x,
            y
        ]),
        2: yoic(dx2 * s, 0.98, 0.93, dy2 * s, size, [
            x,
            y
        ]),
        3: yoic(dx3 * s, 0.98, 0.93, dy3 * s, size, [
            x,
            y
        ]),
        4: yoic(dx4 * s, 0.98, 0.93, dy4 * s, size, [
            x,
            y
        ]),
        5: yoic(dx5 * s, 0.98, 0.93, dy5 * s, size, [
            x,
            y
        ]),
        6: yoic(dx6 * s, 0.98, 0.93, dy6 * s, size, [
            x,
            y
        ])
    }, 7);
}
function switchdamashi(s = 17) {
    return syuki({
        0: damashi(s, 0, 3, 1.7 * s / 17),
        1: damashi(s, 1, 3, 1.7 * s / 17)
    }, 2);
}
function fuiuchi() {
    return syuki({
        0: curve(0, 1, 4, 1.5),
        1: curve(0.3, 1, 25, 13),
        2: curve(0.25, 1, 23, 11),
        3: curve(0.23, 1, 20, 9),
        4: curve(0.2, 1, 15, 8),
        5: curve(0.15, 1, 12, 6),
        6: curve(0.15, 1, 10, 5),
        7: curve(0.1, 1, 6, 4),
        8: curve(0.1, 1, 5.5, 3.5),
        9: curve(0, 1, 5, 2.5)
    }, 10);
}
function fuwafuwa(size = 3, puchi = 1) {
    return syuki({
        1: fuwa(0, 6.2, -0.55, 0, 40 * puchi, size),
        2: fuwa(0, 6.2, -0.9, 0, 65 * puchi, size),
        3: fuwa(0, 6.2, -0.4, 0, 40 * puchi, size),
        4: fuwa(0, 6.2, -0.51, 0, 65 * puchi, size),
        5: fuwa(0, 6.2, -0.83, 0, 40 * puchi, size),
        6: fuwa(0, 6.2, -0.38, 0, 65 * puchi, size, 30, 2),
        7: fuwa(0, 6.2, -0.49, 0, 40 * puchi, size),
        8: fuwa(0, 6.2, -0.58, 0, 65 * puchi, size),
        9: fuwa(0, 6.2, -0.95, 0, 40 * puchi, size),
        10: fuwa(0, 6.2, -0.47, 0, 65 * puchi, size),
        11: fuwa(0, 6.2, -0.43, 0, 40 * puchi, size),
        12: fuwa(0, 6.2, -0.72, 0, 65 * puchi, size),
        13: fuwa(0, 6.2, -0.33, 0, 40 * puchi, size),
        0: fuwa(0, 6.2, -0.7, 0, 65 * puchi, size)
    }, 14);
}
function fuwastar1(size = 5) {
    return syuki({
        1: fuwa(0, 20, -0.55, 0, 60, size, 0, 0),
        2: fuwa(0, 20, 0.4, 0, 95, size, 0, 0),
        3: fuwa(0, 20, -0.4, 0, 60, size, 0, 0),
        4: fuwa(0, 20, 0.51, 0, 95, size, 0, 0),
        5: fuwa(0, 20, -0.3, 0, 60, size, 0, 0),
        6: fuwa(0, 20, 0.38, 0, 95, size, 0, 0),
        7: fuwa(0, 20, -0.49, 0, 60, size, 0, 0),
        8: fuwa(0, 20, -0.58, 0, 95, size, 0, 0),
        9: fuwa(0, 20, 0.45, 0, 60, size, 0, 0),
        10: fuwa(0, 20, -0.47, 0, 95, size, 0, 0),
        11: fuwa(0, 20, -0.43, 0, 60, size, 0, 0),
        12: fuwa(0, 20, -0.32, 0, 95, size, 0, 0),
        13: fuwa(0, 20, 0.33, 0, 60, size, 0, 0),
        0: fuwa(0, 20, 0.5, 0, 95, size, 0, 0)
    }, 14);
}
function fuwastar2(size = 3, s = 20, kaku = 22) {
    return syuki({
        2: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.75, 0, 60, size, 0, 0),
        3: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -1.1, 0, 95, size, 0, 0),
        4: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.6, 0, 60, size, 0, 0),
        5: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.71, 0, 95, size, 0, 0),
        6: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -1.03, 0, 60, size, 0, 0),
        7: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.58, 0, 95, size, 0, 0),
        8: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.69, 0, 60, size, 0, 0),
        9: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.78, 0, 95, size, 0, 0),
        10: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -1.15, 0, 60, size, 0, 0),
        11: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.67, 0, 95, size, 0, 0),
        12: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.63, 0, 60, size, 0, 0),
        13: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.92, 0, 95, size, 0, 0),
        0: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.53, 0, 60, size, 0, 0),
        1: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.9, 0, 95, size, 0, 0)
    }, 14);
}
function fuwastar3(size = 3, s = 20, kaku = 22) {
    return syuki({
        3: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.35, 0, 60, size, 0, 0),
        4: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.6, 0, 95, size, 0, 0),
        5: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.8, 0, 60, size, 0, 0),
        6: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.61, 0, 95, size, 0, 0),
        7: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.73, 0, 60, size, 0, 0),
        8: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.48, 0, 95, size, 0, 0),
        9: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.59, 0, 60, size, 0, 0),
        10: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.98, 0, 95, size, 0, 0),
        11: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 1.95, 0, 60, size, 0, 0),
        12: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.87, 0, 95, size, 0, 0),
        13: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.33, 0, 60, size, 0, 0),
        0: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.42, 0, 95, size, 0, 0),
        1: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 1.3, 0, 60, size, 0, 0),
        2: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 1.1, 0, 95, size, 0, 0)
    }, 14);
}
function fuwastar4(size = 3, s = 20, kaku = 40) {
    return syuki({
        4: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.5, 0, 60, size, 0, 0),
        5: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.5, 0, 95, size, 0, 0),
        6: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.8, 0, 60, size, 0, 0),
        7: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.31, 0, 95, size, 0, 0),
        8: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -1.53, 0, 60, size, 0, 0),
        9: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.48, 0, 95, size, 0, 0),
        10: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.49, 0, 60, size, 0, 0),
        11: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.58, 0, 95, size, 0, 0),
        12: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.95, 0, 60, size, 0, 0),
        13: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.67, 0, 95, size, 0, 0),
        0: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.83, 0, 60, size, 0, 0),
        1: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.72, 0, 95, size, 0, 0),
        2: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.33, 0, 60, size, 0, 0),
        3: fuwa(s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), -0.7, 0, 95, size, 0, 0)
    }, 14);
}
function fuwastar5(size = 3, s = 20, kaku = 40) {
    return syuki({
        5: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.55, 0, 60, size, 0, 0),
        6: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.9, 0, 95, size, 0, 0),
        7: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 1.4, 0, 60, size, 0, 0),
        8: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.51, 0, 95, size, 0, 0),
        9: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.83, 0, 60, size, 0, 0),
        10: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 1.28, 0, 95, size, 0, 0),
        11: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.99, 0, 60, size, 0, 0),
        12: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.58, 0, 95, size, 0, 0),
        13: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.45, 0, 60, size, 0, 0),
        0: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.47, 0, 95, size, 0, 0),
        1: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.43, 0, 60, size, 0, 0),
        2: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.32, 0, 95, size, 0, 0),
        3: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.33, 0, 60, size, 0, 0),
        4: fuwa(-s * Math.sin(kaku * Math.PI / 180) * 0.9, s * Math.cos(kaku * Math.PI / 180), 0.7, 0, 95, size, 0, 0)
    }, 14);
}
function shinka() {
    return function(t, extra) {
        switch(extra?.count || 0){
            case 1:
                return dFunc(0, 8.13, 1.5).call(this, t);
            case 2:
                return curve(0.15, 1, 8.13, 1.5).call(this, t);
            case 3:
                return curve(0.3, 1, 8.13, 1.5).call(this, t);
            case 4:
                return fusen(0, 8.13, 1.5, 4).call(this, t);
            case 5:
                return fusen(0, 8.13, 1.5, 7).call(this, t);
            case 6:
                return fusen(0, 8.13, 1.5, 10).call(this, t);
            case 7:
                return fusen(0, 8.13, 1.5, 13).call(this, t);
            case 8:
                return fusen(0, 8.13, 1.5, 16).call(this, t);
            case 9:
                return fusen(0, 8.13, 1.5, 19).call(this, t);
            case 10:
                return fusen(0, 8.13, 1.5, 23).call(this, t);
            case 11:
                return fusen(0, 8.13, 1.5, 27).call(this, t);
            case 12:
                return fusen(0, 8.13, 1.5, 31).call(this, t);
            case 13:
                return fusen(0, 8.13, 1.5, 35).call(this, t);
            case 14:
                return fusen(0, 8.13, 1.5, 39).call(this, t);
            case 15:
                return fusen(0, 8.13, 1.5, 43).call(this, t);
            default:
                return fusen(0, 8.13, 1.5, 43).call(this, t);
        }
    };
}
function nupper() {
    return function(t, extra) {
        switch(extra?.count || 0){
            case 1:
                return curve(0.45, 0.95, 3.2, 5).call(this, t);
            case 2:
                return curve(0.45, 0.95, 3.2, 13).call(this, t);
            case 3:
                return curve(0.45, 0.95, 3.2, 20).call(this, t);
            case 4:
                return curve(0.45, 0.95, 3.2, 30).call(this, t);
            case 5:
                return curve(0.45, 0.95, 3.2, 35).call(this, t);
            case 6:
                return curve(0.45, 0.95, 3.2, 40).call(this, t);
            case 7:
                return curve(0.45, 0.95, 3.2, 45).call(this, t);
            case 8:
                return curve(0.45, 0.95, 3.2, 50).call(this, t);
            default:
                return curve(0.45, 0.95, 3.2, 50).call(this, t);
        }
    };
}
function kakashi1(size = 3) {
    return syuki({
        0: dFunc(0, 1428 / 99, size),
        1: ()=>[
                10000,
                0,
                0
            ],
        2: ()=>[
                10000,
                0,
                0
            ],
        3: ()=>[
                10000,
                0,
                0
            ]
    }, 4);
}
function kakashi3(size = 3) {
    return syuki({
        0: ()=>[
                10000,
                0,
                0
            ],
        1: dFunc(0, 1428 / 99, size),
        2: curve(0.9, 0.97, 1428 / 99, size, [
            0,
            10
        ]),
        3: ()=>[
                10000,
                0,
                0
            ]
    }, 4);
}
function kakashi2(size = 3) {
    return syuki({
        0: ()=>[
                10000,
                0,
                0
            ],
        1: ()=>[
                10000,
                0,
                0
            ],
        2: ()=>[
                10000,
                0,
                0
            ],
        3: dFunc(0, 1428 / 99, size)
    }, 4);
}
function moons() {
    return syuki({
        0: curve(-6, 0.2, 16.605),
        1: curve(6, 0.2, 16.605)
    }, 2);
}
function rush(s = 17.85 / 18.8125, drill = false, dx1 = 3.4, dx2 = -4.6 * 18.8125 / 18.35, dx3 = 8 * 18.8125 / 17.3, dx4 = -6.9 * 18.8125 / 18.13, dx5 = -2.8 * 18.8125 / 19.55, dx6 = 6.6 * 18.8125 / 17.92, dx7 = 2.5 * 18.8125 / 19.3, dy1 = 18.8125, dy2 = 18.8125, dy3 = 18.8125, dy4 = 18.8125, dy5 = 18.8125, dy6 = 18.8125, dy7 = 18.8125, size = 3, add = 0, [x, y] = [
    0,
    0
]) {
    const a = [];
    {
        a.push({
            func: syuki({
                1: dFunc(dx1 * s, dy1 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx1 * s, dy1 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 100,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx2 * s, dy2 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx2 * s, dy2 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 225,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx3 * s, dy3 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx3 * s, dy3 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 350,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx4 * s, dy4 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx4 * s, dy4 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 475,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx5 * s, dy5 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx5 * s, dy5 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 600,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx6 * s, dy6 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx6 * s, dy6 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 725,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx7 * s, dy7 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx7 * s, dy7 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 850,
            drill
        });
        a.push({
            func: syuki({
                1: dFunc(dx1 * s, dy1 * s, size, add, [
                    x,
                    y
                ]),
                0: dFunc(-dx1 * s, dy1 * s, size, add, [
                    x,
                    y
                ])
            }, 2),
            delay: 975,
            drill
        });
    }
    return a;
}
function curverush(s = 17.85 / 18.8125, drill = false, dx1 = 3.4, dx2 = -4.6 * 18.8125 / 18.35, dx3 = 8 * 18.8125 / 17.3, dx4 = -6.9 * 18.8125 / 18.13, dx5 = -2.8 * 18.8125 / 19.55, dx6 = 6.6 * 18.8125 / 17.92, dx7 = 2.5 * 18.8125 / 19.3, dy1 = 18.8125, dy2 = 18.8125, dy3 = 18.8125, dy4 = 18.8125, dy5 = 18.8125, dy6 = 18.8125, dy7 = 18.8125, size = 3, [x, y] = [
    0,
    0
]) {
    const a = [];
    {
        a.push({
            func: syuki({
                1: yoic(dx1 * s, 0.98, 0.93, dy1 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx1 * s, 0.98, 0.93, dy1 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 100,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx2 * s, 0.98, 0.93, dy2 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx2 * s, 0.98, 0.93, dy2 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 225,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx3 * s, 0.98, 0.93, dy3 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx3 * s, 0.98, 0.93, dy3 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 350,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx4 * s, 0.98, 0.93, dy4 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx4 * s, 0.98, 0.93, dy4 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 475,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx5 * s, 0.98, 0.93, dy5 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx5 * s, 0.98, 0.93, dy5 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 600,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx6 * s, 0.98, 0.93, dy6 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx6 * s, 0.98, 0.93, dy6 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 725,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx7 * s, 0.98, 0.93, dy7 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx7 * s, 0.98, 0.93, dy7 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 850,
            drill
        });
        a.push({
            func: syuki({
                1: yoic(dx1 * s, 0.98, 0.93, dy1 * s, size, [
                    x,
                    y
                ]),
                0: yoic(-dx1 * s, 0.98, 0.93, dy1 * s, size, [
                    x,
                    y
                ])
            }, 2),
            delay: 975,
            drill
        });
    }
    return a;
}
function deisuirush(s = 1, drill = false, dx1 = 5.6, dx2 = -6.3, dx3 = 9.7, dx4 = -8.6, dx5 = -4.5, dx6 = 8.3, dx7 = 4.7, dy1 = 18.8125, dy2 = 18.35, dy3 = 17.3, dy4 = 18.13, dy5 = 19.55, dy6 = 17.92, dy7 = 19.3, size = 3, [x, y] = [
    0,
    0
]) {
    const a = [];
    {
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, dx1 * s, dy1 * s, dx1 * s, dy1 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, -dx1 * s, dy1 * s, -dx1 * s, dy1 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 100,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, dx2 * s, dy2 * s, dx2 * s, dy2 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, -dx2 * s, dy2 * s, -dx2 * s, dy2 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 230,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, dx3 * s, dy3 * s, dx3 * s, dy3 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, -dx3 * s, dy3 * s, -dx3 * s, dy3 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 360,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, dx4 * s, dy4 * s, dx4 * s, dy4 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, -dx4 * s, dy4 * s, -dx4 * s, dy4 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 490,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, dx5 * s, dy5 * s, dx5 * s, dy5 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, -dx5 * s, dy5 * s, -dx5 * s, dy5 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 620,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, dx6 * s, dy6 * s, dx6 * s, dy6 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, -dx6 * s, dy6 * s, -dx6 * s, dy6 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 750,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, dx7 * s, dy7 * s, dx7 * s, dy7 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, -dx7 * s, dy7 * s, -dx7 * s, dy7 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 880,
            drill
        });
        a.push({
            func: syuki({
                1: dKaitenFuncif(1, -0.22, -1 * Math.PI, -1, dx1 * s, dy1 * s, dx1 * s, dy1 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0),
                0: dKaitenFuncif(1, 0.22, -1 * Math.PI, -1, -dx1 * s, dy1 * s, -dx1 * s, dy1 * s, 160, 0, size, [
                    x,
                    y
                ], 0, 0)
            }, 2),
            delay: 1010,
            drill
        });
    }
    return a;
}
function kakashidanmaku(s = 6.5) {
    const a = [];
    {
        {
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 250
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 250,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 250,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 400
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 400,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 400,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 550
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 550,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 550,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 700
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 700,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 700,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 850
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 850,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 850,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1000
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1000,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 1000,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1150
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1150,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 1150,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1300
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1300,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                delay: 1300,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1450
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1450,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 1450,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1600
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1600,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 1600,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1750
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1750,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 1750,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 1900
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 1900,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 1900,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2050
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2050,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2050,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2200
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2200,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2200,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2350
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2350,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2350,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2500
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2500,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2500,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2650
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2650,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2650,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2800
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2800,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2800,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 2950
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 2950,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 2950,
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                delay: 3100
            });
            a.push({
                func: syuki({
                    2: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                delay: 3100,
                obake: true
            });
            a.push({
                func: syuki({
                    0: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    1: del
                }, 3),
                delay: 3100,
                drill: true
            });
        }
        return a;
    }
}
function puchidanmaku(s = 6.5) {
    const a = [];
    {
        {
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 250
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 400
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 550
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 700
            });
            a.push({
                func: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 850
            });
            a.push({
                func: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1000
            });
            a.push({
                func: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1150
            });
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1300
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1450
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1600
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1750
            });
            a.push({
                func: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1900
            });
            a.push({
                func: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2050
            });
            a.push({
                func: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2200
            });
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2350
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2500
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2650
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2800
            });
            a.push({
                func: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2950
            });
        }
        return a;
    }
}
function danmaku(s = 6.5) {
    const a = [];
    {
        {
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 250
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 400
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 550
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 700
            });
            a.push({
                func: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 850
            });
            a.push({
                func: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1000
            });
            a.push({
                func: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1150
            });
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1300
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1450
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1600
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1750
            });
            a.push({
                func: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 1900
            });
            a.push({
                func: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2050
            });
            a.push({
                func: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2200
            });
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2350
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2500
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2650
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2800
            });
            a.push({
                func: dFunc(s * Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 2950
            });
            a.push({
                func: dFunc(s * -Math.sin(8.5475 / 180 * Math.PI), s * Math.cos(8.5475 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 3100
            });
            a.push({
                func: dFunc(s * -Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 3250
            });
            a.push({
                func: dFunc(s * Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 3400
            });
            a.push({
                func: dFunc(s * Math.sin(0 / 180 * Math.PI), s * Math.cos(0 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 3550
            });
            a.push({
                func: dFunc(s * -Math.sin(16.835 / 180 * Math.PI), s * Math.cos(16.835 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 3700
            });
            a.push({
                func: dFunc(s * Math.sin(24.4075 / 180 * Math.PI), s * Math.cos(24.4075 / 180 * Math.PI), 1.5, 0, [
                    0,
                    -10
                ]),
                delay: 3850
            });
        }
        return a;
    }
}
function kakashistar(kakashi = false, s = 20) {
    const a = [];
    if (kakashi) {
        {
            a.push({
                func: syuki({
                    0: dFunc(s * Math.sin(16.87 / 180 * Math.PI), s * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3)
            });
            a.push({
                func: syuki({
                    1: dFunc(s * Math.sin(16.87 / 180 * Math.PI), s * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                drill: true
            });
            a.push({
                func: syuki({
                    2: dFunc(s * Math.sin(16.87 / 180 * Math.PI), s * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                obake: true
            });
            a.push({
                func: syuki({
                    1: dFunc(0, s, 5, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3)
            });
            a.push({
                func: syuki({
                    2: dFunc(0, s, 5, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3),
                drill: true
            });
            a.push({
                func: syuki({
                    0: dFunc(0, s, 5, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                obake: true
            });
            a.push({
                func: syuki({
                    2: dFunc(-s * Math.sin(16.87 / 180 * Math.PI), s * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                        0,
                        -10
                    ]),
                    0: del,
                    1: del
                }, 3)
            });
            a.push({
                func: syuki({
                    0: dFunc(-s * Math.sin(16.87 / 180 * Math.PI), s * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                        0,
                        -10
                    ]),
                    1: del,
                    2: del
                }, 3),
                drill: true
            });
            a.push({
                func: syuki({
                    1: dFunc(-s * Math.sin(16.87 / 180 * Math.PI), s * Math.cos(16.87 / 180 * Math.PI), 3, 0, [
                        0,
                        -10
                    ]),
                    2: del,
                    0: del
                }, 3),
                obake: true
            });
        }
        return a;
    } else {
        {
            a.push({
                func: syuki({
                    1: dFunc(4.75 * s / 20, 19.5 * s / 20, 3, 0, [
                        1.25 * s / 20,
                        -8.75 * s / 20
                    ]),
                    2: del,
                    0: del
                }, 3)
            });
            a.push({
                func: syuki({
                    0: dFunc(4.75 * s / 20, 19.5 * s / 20, 3, 0, [
                        1.25 * s / 20,
                        -8.75 * s / 20
                    ]),
                    1: del,
                    2: del
                }, 3),
                drill: true
            });
            a.push({
                func: syuki({
                    2: dFunc(4.75 * s / 20, 19.5 * s / 20, 3, 0, [
                        1.25 * s / 20,
                        -8.75 * s / 20
                    ]),
                    0: del,
                    1: del
                }, 3),
                obake: true
            });
            a.push({
                func: syuki({
                    1: dFunc(0, s, 5, 0, [
                        0,
                        -8.75 * s / 20
                    ]),
                    2: del,
                    0: del
                }, 3)
            });
            a.push({
                func: syuki({
                    0: dFunc(0, s, 5, 0, [
                        0,
                        -8.75 * s / 20
                    ]),
                    1: del,
                    2: del
                }, 3),
                drill: true
            });
            a.push({
                func: syuki({
                    2: dFunc(0, s, 5, 0, [
                        0,
                        -8.75 * s / 20
                    ]),
                    0: del,
                    1: del
                }, 3),
                obake: true
            });
            a.push({
                func: syuki({
                    1: dFunc(-4.75 * s / 20, 19.5 * s / 20, 3, 0, [
                        -1.25 * s / 20,
                        -8.75 * s / 20
                    ]),
                    2: del,
                    0: del
                }, 3)
            });
            a.push({
                func: syuki({
                    0: dFunc(-4.75 * s / 20, 19.5 * s / 20, 3, 0, [
                        -1.25 * s / 20,
                        -8.75 * s / 20
                    ]),
                    1: del,
                    2: del
                }, 3),
                drill: true
            });
            a.push({
                func: syuki({
                    2: dFunc(-4.75 * s / 20, 19.5 * s / 20, 3, 0, [
                        -1.25 * s / 20,
                        -8.75 * s / 20
                    ]),
                    0: del,
                    1: del
                }, 3),
                obake: true
            });
        }
        return a;
    }
}
function tuboB(l = 1, r = 190, size = 3, dθ = -0.007, dy = 1.5, y = 1) {
    return (t)=>{
        if (t < 5) {
            return [
                r * Math.sin((5 * dθ - 1) * Math.PI) * l * t / 5,
                (r * Math.cos((5 * dθ - 1) * Math.PI) * y + 5 * dy + 50) * t / 5,
                size
            ];
        } else if (t * dθ - 1 < 2) {
            return [
                r * Math.sin((t * dθ - 1) * Math.PI) * l,
                r * Math.cos((t * dθ - 1) * Math.PI) * y + t * dy + 50,
                size
            ];
        } else {
            return [
                -14000,
                0,
                0
            ];
        }
    };
}
function tuboA(r = 1, when = 0.7, size = 3, speed = 0.011, dx = 135, dy = 12, dx2 = -0.0375, dy2 = 0.115 * 19 / 20, f = 0.00015) {
    return (t)=>{
        if (t < when / speed) {
            return [
                r * (dx * Math.sin((t * speed - 1 / 5) * Math.PI) + 90),
                -dy * Math.cos((t * speed - 1 / 5) * Math.PI) - dy - 20 + t * t * t * f,
                size
            ];
        } else {
            return [
                r * (dx * Math.sin((when - 1 / 5) * Math.PI) + 90 + (t - when / speed) * (t - (when / speed - 22)) * dx2),
                -dy * Math.cos((when - 1 / 5) * Math.PI) - dy + (t - when / speed) * (t - (when / speed - 22)) * dy2 - 20 + when / speed * (when / speed) * (when / speed) * f,
                size
            ];
        }
    };
}
function name_spread(z = 27, df = 2.437, de = 250, st = 20, obake = false, d = 1) {
    const s = df;
    const a = [];
    for(let i = 0; i < z; i++){
        a.push({
            func: dFunc(Math.sin(Math.PI * (2 / z) * i) * s, Math.cos(Math.PI * (2 / z) * i) * s * d, 1.5, st, [
                0,
                -45
            ]),
            delay: de,
            obake
        });
    }
    return a;
}
function kayaku(z = 18, df = 8, de = 0, add = 20, obake = false, drill = false, d = 1) {
    const s = df;
    const a = [];
    for(let i = 0; i < z; i++){
        a.push({
            func: dFunc(Math.sin(Math.PI * (2 / z) * i) * s, Math.cos(Math.PI * (2 / z) * i) * s * d, 1.5, add, [
                0,
                0
            ]),
            delay: de,
            drill,
            obake
        });
    }
    return a;
}
function awawash(afg = false) {
    const a = [];
    for(let i = 0; i < 11; i++){
        a.push({
            func: dFunc(18.789 * Math.sin(2 * i / 11 * Math.PI), 18.789 * Math.cos(2 * i / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(15.024 * Math.sin(2 * i / 11 * Math.PI), 15.024 * Math.cos(2 * i / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(11.259 * Math.sin(2 * i / 11 * Math.PI), 11.259 * Math.cos(2 * i / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(7.494 * Math.sin(2 * i / 11 * Math.PI), 7.494 * Math.cos(2 * i / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(3.729 * Math.sin(2 * i / 11 * Math.PI), 3.729 * Math.cos(2 * i / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
    }
    for(let i = 0; i < 11; i++){
        a.push({
            func: dFunc(16.9065 * Math.sin((2 * i + 1) / 11 * Math.PI), 16.9065 * Math.cos((2 * i + 1) / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(13.1415 * Math.sin((2 * i + 1) / 11 * Math.PI), 13.1415 * Math.cos((2 * i + 1) / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(9.3765 * Math.sin((2 * i + 1) / 11 * Math.PI), 9.3765 * Math.cos((2 * i + 1) / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
        a.push({
            func: dFunc(5.6115 * Math.sin((2 * i + 1) / 11 * Math.PI), 5.6115 * Math.cos((2 * i + 1) / 11 * Math.PI), 1.5, 0, [
                0,
                -50
            ]),
            delay: 500,
            drill: afg
        });
    }
    return a;
}
function awasp(drill = false, obake = false, s = 180 / 16.35) {
    const a = [];
    for(let i = 0; i < 3; i++){
        a.push({
            func: dFunc(10.2 * Math.sin((-1 + i) / s * Math.PI), 10.2 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
        a.push({
            func: dFunc(8.16 * Math.sin((-1 + i) / s * Math.PI), 8.16 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
        a.push({
            func: dFunc(6.12 * Math.sin((-1 + i) / s * Math.PI), 6.12 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
        a.push({
            func: dFunc(4.08 * Math.sin((-1 + i) / s * Math.PI), 4.08 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
    }
    return a;
}
function eggbomb(s = 1, drill = false, obake = false) {
    const a = [];
    for(let i = 0; i < 7; i++){
        a.push({
            func: dCurve(54 * Math.PI / 180 - 13 * Math.PI * i / 180, -0.2 * Math.PI / 180, 1.5, 10 * s, [
                0,
                -10
            ], 0, 1.4),
            drill,
            obake
        });
    }
    return a;
}
function awabomb(drill = false, obake = false, s = 180 / 16.35) {
    const a = [];
    for(let i = 0; i < 3; i++){
        a.push({
            func: dFunc(8.16 * Math.sin((-1 + i) / s * Math.PI), 8.16 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
        a.push({
            func: dFunc(6.12 * Math.sin((-1 + i) / s * Math.PI), 6.12 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
        a.push({
            func: dFunc(4.08 * Math.sin((-1 + i) / s * Math.PI), 4.08 * Math.cos((-1 + i) / s * Math.PI), 1.5, 0, [
                0,
                0
            ]),
            drill,
            obake
        });
    }
    return a;
}
function five(s = 24.62, drill = false, delay = 300, obake = false, kaku = 22, kaku2 = 40, size = 1, daen = 0.88) {
    const a = [];
    a.push({
        func: dFunc(s * Math.sin(0 / 12 * Math.PI) * daen, s * Math.cos(0 / 12 * Math.PI), 5 * size, 0, [
            0,
            -10
        ]),
        drill,
        delay,
        obake
    });
    a.push({
        func: dFunc(s * Math.sin(kaku * Math.PI / 180) * daen, s * Math.cos(kaku * Math.PI / 180), 3 * size, 0, [
            0,
            -10
        ]),
        drill,
        delay,
        obake
    });
    a.push({
        func: dFunc(-s * Math.sin(kaku * Math.PI / 180) * daen, s * Math.cos(kaku * Math.PI / 180), 3 * size, 0, [
            0,
            -10
        ]),
        drill,
        delay,
        obake
    });
    a.push({
        func: dFunc(s * Math.sin(kaku2 * Math.PI / 180) * daen, s * Math.cos(kaku2 * Math.PI / 180), 3 * size, 0, [
            0,
            -10
        ]),
        drill,
        delay,
        obake
    });
    a.push({
        func: dFunc(-s * Math.sin(kaku2 * Math.PI / 180) * daen, s * Math.cos(kaku2 * Math.PI / 180), 3 * size, 0, [
            0,
            -10
        ]),
        drill,
        delay,
        obake
    });
    return a;
}
function awa_ring() {
    const a = [];
    for(let i = 0; i < 8; i++){
        a.push({
            func: dKaiten(Math.PI / 8 * (2 * i + 1), 0.13, 6.9, 0, 8, 1.5),
            delay: 350
        });
    }
    return a;
}
function uzu(dr1 = -1.5, q = 100, dr2 = 0, p = 250, kaiten = 0.06, dy = 2.6, size = 3, z = 0, when = 10, when2 = 2.6 / 0.06) {
    return (t)=>{
        if (t < when) {
            return [
                q / 2 * Math.sin(t * Math.PI * 0.1 + 1 / 2 * Math.PI) - q / 2,
                -(p / 10) * Math.cos(t * Math.PI * 0.1 + 1 / 2 * Math.PI) + z + dy * t,
                size
            ];
        } else if (t < when2 && t >= when) {
            return [
                (q - dr1 * (t - when)) * Math.sin((t - when) * Math.PI * kaiten - 1 / 2 * Math.PI),
                -((p - (t - when) * dr1) / 10) * Math.cos((t - when) * Math.PI * kaiten - 1 / 2 * Math.PI) + z + dy * t,
                size
            ];
        }
        return [
            (q - dr2 * (t - when2) - dr1 * (when2 - when)) * Math.sin((t - when2) * Math.PI * kaiten - 1 / 2 * Math.PI),
            -((p - (t - when2) * dr2 - dr1 * (when2 - when)) / 10) * Math.cos((t - when2) * Math.PI * kaiten - 1 / 2 * Math.PI) + z + dy * t,
            size
        ];
    };
}
function uzushio() {
    const a = [];
    for(let i = 0; i < 20; i++){
        a.push({
            func: delay((120 * i + 200) / 25, uzu(-2.2 + 0.25 * i)),
            delay: 0,
            drill: true
        });
    }
    return a;
}
function i_spread(r = -1) {
    const a = [];
    for(let i = 0; i < 24; i++){
        a.push({
            func: dCurve(Math.PI / 12 * i, r * (0.019 / 12) * Math.PI, 1.5, 4.5, [
                0,
                -50
            ], 6),
            delay: 0
        });
    }
    return a;
}
function m_spread(r = 1, s = 1) {
    const a = [];
    for(let i = 0; i < 12; i++){
        a.push({
            func: dCurve(i / 6 * Math.PI, r * (0.024 / 12) * Math.PI, 3, 6.8 * s, [
                0,
                -50
            ], 5),
            delay: 400,
            drill: true
        });
    }
    for(let i = 0; i < 12; i++){
        a.push({
            func: dCurve((2 * i + 1) / 12 * Math.PI, r * (0.024 / 12) * Math.PI, 1.5, 6.8 * s, [
                0,
                -50
            ], 5),
            delay: 400,
            drill: true
        });
    }
    return a;
}
function fuwa_spread(r = 10, size1 = 3, size2 = 1.5) {
    const a = [];
    for(let i = 0; i < 16; i++){
        a.push({
            func: syuki({
                1: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, -0.5, 0, 60, size1, 0, 0),
                2: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                3: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                4: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                5: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                6: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                7: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                8: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                9: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                10: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                11: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                12: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                13: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0),
                0: fuwa(Math.cos((2 * i + 1) * Math.PI / 16) * r, Math.sin((2 * i + 1) * Math.PI / 16) * r, 0.5, 0, 60, size1, 0, 0)
            }, 14)
        });
    }
    for(let i = 0; i < 16; i++){
        a.push({
            func: syuki({
                1: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, -0.5, 0, 60, size2, 0, 0),
                2: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                3: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                4: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                5: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                6: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                7: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                8: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                9: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                10: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                11: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                12: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                13: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0),
                0: fuwa(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r, 0.5, 0, 60, size2, 0, 0)
            }, 14)
        });
    }
    return a;
}
function tubo_spread(kazu = 6, r = 1, size1 = 1.5, size2 = 3, s = 1, add = 3, drill = false) {
    const a = [];
    for(let i = 0; i < kazu; i++){
        a.push({
            func: dCurve(2 * i / kazu * Math.PI, r * (0.024 / 12) * Math.PI, size1, 6.8 * s, [
                0,
                -10
            ], add),
            delay: 0,
            drill
        });
    }
    for(let i = 0; i < kazu; i++){
        a.push({
            func: dCurve((2 * i + 1) / kazu * Math.PI, r * (0.024 / 12) * Math.PI, size2, 6.8 * s, [
                0,
                -10
            ], add),
            delay: 0,
            drill
        });
    }
    return a;
}
function senaka(θ = 5.5 / 6 * Math.PI, dθ = 0.00001 * Math.PI, size = 3, speed = 8) {
    return function(t) {
        if (t <= 3) {
            this.by = 0;
            return [
                0,
                0,
                size
            ];
        } else {
            this.by = 0;
            return [
                t * speed * Math.sin(θ + dθ * t * t),
                t * speed * Math.cos(θ + dθ * t),
                size
            ];
        }
    };
}
function bigarrow() {
    const a = [];
    a.push({
        func: dFunc(0, 20.5, 3, 0, [
            0,
            10
        ]),
        delay: 300
    });
    a.push({
        func: dFuncif(1100 / 16, 0, 0, 16.5, 4, 0, 3, [
            0,
            10
        ]),
        delay: 300
    });
    a.push({
        func: dFuncif(-1100 / 16, 0, 0, 16.5, 4, 0, 3, [
            0,
            10
        ]),
        delay: 300
    });
    a.push({
        func: dFuncif(1100 / 16, 0, 0, 12.5, 8, 0, 3, [
            0,
            10
        ]),
        delay: 300
    });
    a.push({
        func: dFuncif(-1100 / 16, 0, 0, 12.5, 8, 0, 3, [
            0,
            10
        ]),
        delay: 300
    });
    a.push({
        func: dFuncif(1100 / 16, 0, 0, 8.5, 12, 0, 3, [
            0,
            10
        ]),
        delay: 300
    });
    a.push({
        func: dFuncif(-1100 / 16, 0, 0, 8.5, 12, 0, 3, [
            0,
            10
        ]),
        delay: 300
    });
    return a;
}
let app;
let pbox = [];
let pstar;
let textureSet;
function setApp(a) {
    app = a;
}
function setPbox(p) {
    pbox = p;
}
function setPstar(p) {
    pstar = p;
}
function setTextureSet(t) {
    textureSet = t;
}
const RGB_ME = 0x29B6F6;
const RGB_ENEMY = 0xEF5350;
const boxsize = 1.15;
const p_speed = 1.6;
const psize = 25;
const box_speeds = [
    2.4,
    1.2,
    0.8,
    0.6
];
const shot_speed = 1;
const network_delay = 100;
function parse(i = 350) {
    return Math.floor(app.canvas.height * i / 1000);
}
function reparse(i = 350) {
    return Math.floor(i * 1000 / app.canvas.height);
}
class P {
    x;
    y;
    d;
    parent;
    star;
    _id;
    removed;
    constructor(x, y, d, parent){
        this.x = x;
        this.y = y;
        this.d = d;
        this.parent = parent;
        this.removed = 0;
        const Star = new PIXI.Sprite(pstar);
        this.star = Star;
        Star.x = parse(this.x);
        Star.y = parse(this.y);
        app.stage.addChild(Star);
        Star.anchor.set(0.5);
        Star.width = parse(50);
        Star.height = parse(50);
        if (d == -1) {
            Star.rotation = Math.PI;
        }
        this._id = every(25, ()=>{
            Star.width = parse(50);
            Star.height = parse(50);
            Star.x = parse(this.x);
            Star.y = parse(this.y);
            this.y += d * p_speed;
            if (this.x > 700 || this.x < -10 || this.y < -10 || this.y > 1000) {
                this.remove();
            }
            if (parent.game.me.ishit(this.x, this.y, psize + 6 * 7 / 2)) {
                parent.game.botLogRecorder?.pGain("player", this);
                parent.game.me.hit(2);
                this.remove();
                this.parent.catch_p();
            }
            if (parent.game.enemy.ishit(this.x, this.y, 30)) {
                parent.game.enemy.hit(2);
            }
        });
    }
    remove() {
        this._id();
        app.stage.removeChild(this.star);
        this.removed = 1;
    }
}
class Box {
    v;
    d;
    y;
    game;
    allive;
    star;
    x;
    _id;
    child_P;
    i;
    constructor(v1, d, y, game){
        this.v = v1;
        this.d = d;
        this.y = y;
        this.game = game;
        this.i = 0;
        const texture = pbox[v1 - 1];
        texture.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        this.v = v1;
        this.allive = true;
        const star = new PIXI.Sprite(texture);
        this.star = star;
        this.x = -50;
        this.y = y;
        star.y = parse(this.y);
        star.x = parse(this.x);
        app.stage.addChild(star);
        star.anchor.set(0.5);
        star.width = parse(80);
        star.height = parse(80);
        if (d == -1) {
            this.x = 750;
        }
        this._id = every(25, ()=>{
            star.width = parse(80 * boxsize);
            star.height = parse(80 * boxsize);
            star.x = parse(this.x);
            star.y = parse(this.y);
            this.x += d * box_speeds[v1 - 1];
            if (this.x > 800 || this.x < -100 || this.y < -100 || this.y > 1200) {
                this.remove();
            }
        });
    }
    ishit(x, y, r) {
        return (x <= this.x && x > this.x - r || x > this.x && x < this.x + r) && (y < this.y && y > this.y - r || y > this.y && y < this.y + r);
    }
    hit(star, v1 = this.v, dropP = false, on) {
        this.v = v1;
        if (star == this.game.me) {
            this.game.on_box.forEach((e, i)=>{
                if (e == this) {
                    this.i = i;
                }
            });
            const value = this.v;
            if (this.game.start === 1) {
                this.game.gs.boxHit({
                    type: 0,
                    value,
                    id: this.i
                });
            }
        }
        if (this.v == 1) {
            if (star == this.game.me && this.allive) {
                this.child_P = new P(this.x, this.y, 1, this);
                this.remove();
                this.game.on_p.push(this.child_P);
            } else if (dropP && this.allive) {
                this.allive = false;
                this.child_P = new P(this.x, this.y + 1.3 * ((Date.now() - on) / 25), -1, this);
                this.remove();
                this.game.on_p.push(this.child_P);
            }
        } else if (star == this.game.me || dropP) {
            this.v -= 1;
            this.star.texture = pbox[this.v - 1];
            this.y += 5;
            setTimeout(()=>{
                this.y -= 5;
            }, 250);
        }
    }
    event(data, on) {
        if (data.type == 0) this.hit(this.game.enemy, data.value, true, on);
        if (data.type == 1 && this.child_P.d == -1) {
            this.child_P.remove();
        }
    }
    remove() {
        this._id();
        app.stage.removeChild(this.star);
        this.allive = false;
        this.x = 1000000;
    }
    catch_p() {
        if (this.game.start === 1) {
            this.game.gs.boxHit({
                type: 1,
                id: this.i
            });
        }
    }
}
class GameSocket {
    game;
    socket;
    constructor(game){
        this.game = game;
    }
    init(socket, box) {
        console.log("listening start");
        socket.addEventListener("message", (e)=>{
            this.event(e.data);
        });
        this.socket = socket;
        this.send({
            name: this.game.myName()
        });
        this.game.socket_side = socket.isOfferer ? 1 : 0;
        this.game.codeHash = box;
        this.game.delete_box = true;
        if (socket.isOfferer) {
            setTimeout(()=>{
                const start = Date.now() + 1000;
                this.send({
                    start
                });
                setTimeout(()=>{
                    this.game.init();
                }, start - Date.now());
            }, 1000);
        }
    }
    get _socket() {
        if (!this.socket) {
            throw new Error("Socket not initialized");
        }
        return this.socket;
    }
    send(data) {
        const out = {
            ...data,
            on: this._socket.toPeerTime(Date.now())
        };
        if (out.start !== undefined) out.start = this._socket.toPeerTime(out.start);
        if (out.skillBegin) {
            out.skillBegin = {
                ...out.skillBegin,
                on: this._socket.toPeerTime(out.skillBegin.on)
            };
        }
        if (out.struct?.on !== undefined) {
            out.struct = {
                ...out.struct,
                on: this._socket.toPeerTime(out.struct.on)
            };
        }
        if (out.shotDel) {
            out.shotDel = {
                ...out.shotDel,
                skillId: this._socket.toPeerTime(out.shotDel.skillId)
            };
        }
        if (out.skillstruct?.on !== undefined) {
            out.skillstruct = {
                ...out.skillstruct,
                on: this._socket.toPeerTime(out.skillstruct.on)
            };
        }
        this._socket.send(out);
    }
    st(k) {
        const data = {};
        for (const key of k){
            data[key] = this.game.me.st[key];
        }
        this.send({
            st: data
        });
    }
    set(k) {
        const data = {};
        for (const key of k){
            data[key] = this.game.me[key];
        }
        this.send({
            set: data
        });
    }
    skillBegin(skillBegin) {
        this.send({
            skillBegin
        });
    }
    shotDel(shotDel) {
        this.send({
            shotDel
        });
    }
    lose(finishSkill) {
        this.send({
            lose: true,
            finishSkill
        });
    }
    boxHit(boxHit) {
        this.send({
            boxHit
        });
    }
    event(e) {
        console.log(Date.now(), "event", e);
        const late = Date.now() - (e.on || 0);
        if (e.start) {
            setTimeout(()=>{
                this.game.init();
            }, e.start - Date.now());
        }
        if (e.st) {
            if (typeof e.st.y !== "undefined") {
                this.game.enemy.st.y = e.st.y;
            }
            if (typeof e.st.d !== "undefined") {
                this.game.enemy.st.d = e.st.d;
            }
            if (typeof e.st.speed !== "undefined") {
                this.game.enemy.st.speed = e.st.speed;
            }
            if (typeof e.st.cost_speed !== "undefined") {
                this.game.enemy.st.cost_speed = e.st.cost_speed;
            }
            if (typeof e.st.canShot !== "undefined") {
                this.game.enemy.st.canShot = e.st.canShot;
            }
            if (typeof e.st.position !== "undefined") {
                this.game.enemy.st.position = e.st.position + this.game.enemy.st.d * this.game.enemy.st.speed / 1000 * late;
            }
            if (typeof e.st.p !== "undefined") {
                this.game.enemy.st.p = e.st.p;
                p_skill(this.game.enemy);
            }
        }
        if (e.skillBegin) {
            this.game.skillBegin(this.game.enemy, e.skillBegin.target, e.skillBegin.on, e.skillBegin.extra);
        }
        if (typeof e.name === "string") {
            this.game.enemyName = e.name;
            if (this.game.battleStartAt) this.game.showVs();
        }
        if (e.lose) {
            this.game.enemy.star.rotation = Math.PI / 2;
            this.game.finish("WIN!", e.finishSkill);
            this.game.stop();
            this.game.enemy._anime?.();
        }
        if (typeof e.set !== "undefined") {
            if (typeof e.set.cost !== "undefined") {
                this.game.enemy.cost = e.set.cost + this.game.enemy.st.cost_speed * late / 10;
            }
            if (typeof e.set.custom !== "undefined") {
                this.game.enemy.custom = e.set.custom;
            }
            if (typeof e.set.skill_select !== "undefined") {
                this.game.enemy.skill_select = e.set.skill_select;
                load_skill(this.game.enemy);
            }
            if (typeof e.set.i !== "undefined") {
                this.game.enemy.i = e.set.i;
            }
        }
        if (e.boxHit && this.game.on_box[e.boxHit.id]) {
            this.game.on_box[e.boxHit.id].event(e.boxHit, e.on);
        }
        if (e.shotDel) {
            this.game.enemy.skills[e.shotDel.skillId]?.shots[e.shotDel.index]?.remove();
        }
        if (e.struct) {
            this.game.setStruct(this.game.enemy, e.struct.type, e.struct.x, e.struct.extra || {}, e.struct.id, e.struct.on);
        }
        if (e.rmstruct) {
            this.game.enemy.structures[e.rmstruct.id]?.remove();
        }
        if (e.skillstruct && this.game.enemy.structures[e.skillstruct.id]) {
            this.game.structSkillBegin(this.game.enemy.structures[e.skillstruct.id], e.skillstruct.skillid, e.skillstruct.on, e.skillstruct.extra);
        }
        if (e.emoji) {
            this.game.emojiBegin(this.game.enemy, e.emoji);
        }
    }
}
const structs = [
    {
        name: "プチヒトデ",
        texture: "Star",
        bomb: true,
        interval: {
            ms: 2000,
            handler: function(t) {
                this.skill(18);
                this.skill(19);
            }
        },
        onhit: function(by) {
            this.skill(20);
            this.skill(by.parent.define.id, {
                cost: by.parent.extra.cost
            });
        }
    },
    {
        name: "てっぺき",
        texture: "Fe",
        interval: {
            ms: 4500,
            handler: function(t) {
                this.skill(57);
            }
        },
        onhit: function(by) {
            by.remove();
            this.skill(86);
        }
    },
    {
        name: "かやく",
        texture: "kayaku",
        bomb: true,
        onhit: function(by) {
            this.skill(228);
        },
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 80) {
                this.skill(228);
                this.remove();
            }
        }
    },
    {
        name: "ドリル",
        texture: "Bomb",
        bomb: true,
        onhit: function(by) {
            this.skill(229);
        }
    },
    {
        name: "モノマネ",
        texture: "Monomane",
        bomb: true,
        onhit: function(by) {
            this.skill(by.parent.define.id, {
                cost: by.parent.extra.cost
            });
        }
    },
    {
        name: "オバケ",
        texture: "ghbomb",
        bomb: true,
        onhit: function(by) {
            this.skill(230);
        }
    },
    {
        name: "あわ",
        texture: "Bomb",
        bomb: true,
        onhit: function(by) {
            this.skill(231);
        }
    },
    {
        name: "だましp",
        texture: "Bomb",
        bomb: true,
        onhit: function(by) {
            this.skill(225);
        }
    },
    {
        name: "へんか1",
        texture: "henka1",
        bomb: true,
        onhit: function(by) {
            this.skill(232);
        },
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 80) {
                this.skill(232);
                this.remove();
            }
        }
    },
    {
        name: "へんか2",
        texture: "henka2",
        interval: {
            ms: 4500,
            handler: function(t) {
                this.skill(233);
            }
        }
    },
    {
        name: "へんか3",
        texture: "henka3",
        bomb: true,
        onhit: function(by) {
            this.skill(234);
        },
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 80) {
                this.skill(234);
                this.remove();
            }
        }
    },
    {
        name: "へんか4",
        texture: "henka4",
        chien0: true,
        interval: {
            ms: 4500,
            handler: function(t) {
                this.skill(235);
            }
        }
    },
    {
        name: "へんか5",
        texture: "henka5",
        bomb: true,
        onhit: function(by) {
            this.skill(236);
        },
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 80) {
                this.skill(236);
                this.remove();
            }
        }
    },
    {
        name: "へんか6",
        texture: "henka6",
        interval: {
            ms: 550,
            handler: function(t) {
                this.skill(237);
            }
        }
    },
    {
        name: "ライオンボム",
        texture: "bomb2",
        bomb: true,
        onhit: function(by) {
            this.skill(243);
        }
    },
    {
        name: "カカシ",
        texture: "kakasi",
        interval: {
            ms: 1800,
            handler: function(t) {
                this.skill(238);
            }
        }
    },
    {
        name: "背中",
        texture: "senaka",
        bomb: true,
        interval: {
            ms: 100,
            handler: function(t) {
                this.x += 1;
            }
        },
        onhit: function(by) {
            this.skill(239);
        },
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 80) {
                this.skill(239);
                this.remove();
            }
        }
    },
    {
        name: "子カピ",
        texture: "capy",
        interval: {
            ms: 3000,
            handler: function(t) {
                this.skill(240);
            }
        }
    },
    {
        name: "不良",
        texture: "capy",
        chien0: true,
        interval: {
            ms: 2400,
            handler: function(t) {
                this.skill(241);
            }
        }
    },
    {
        name: "クジラボム",
        texture: "bomb2",
        bomb: true,
        onhit: function(by) {
            this.skill(242);
        }
    },
    {
        name: "スケープゴート",
        texture: "scape",
        chien0: true,
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 75 || skill_list.indexOf(skill.define) === 186 || skill_list.indexOf(skill.define) === 218) {
                this.skill(244);
            }
        }
    },
    {
        name: "デルタゴート",
        texture: "scape",
        chien0: true,
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 75 || skill_list.indexOf(skill.define) === 186 || skill_list.indexOf(skill.define) === 218) {
                this.skill(245);
            }
        }
    },
    {
        name: "カーブゴート",
        texture: "scape",
        chien0: true,
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 75 || skill_list.indexOf(skill.define) === 186 || skill_list.indexOf(skill.define) === 218) {
                this.skill(246);
            }
        }
    },
    {
        name: "産卵",
        texture: "egg1",
        onhit: function(by) {
            if (this.isme && this.game.start === 1) {
                setTimeout(()=>this.game.setStruct(this.game.me, 24, undefined, {
                        x: this.x
                    }), 800);
            }
        }
    },
    {
        name: "孵化",
        texture: "egg2",
        chien0: true,
        interval: {
            ms: 2800,
            handler: function(t) {
                if (this.extra?.x !== undefined) this.x = this.extra.x;
                this.skill(247);
            }
        }
    },
    {
        name: "たまごボム",
        texture: "egg1",
        onhit: function(by) {
            this.skill(248);
        }
    },
    {
        name: "ウサギボーイ",
        texture: "rabboy",
        chien0: true,
        interval: {
            ms: 5000,
            handler: function(t) {
                this.skill(254);
            }
        }
    },
    {
        name: "オバケボーイ",
        texture: "ghoboy",
        chien0: true,
        interval: {
            ms: 5000,
            handler: function(t) {
                this.skill(249);
            }
        }
    },
    {
        name: "モグラボーイ",
        texture: "molboy",
        chien0: true,
        interval: {
            ms: 5000,
            handler: function(t) {
                this.skill(250);
            }
        }
    },
    {
        name: "クジラボディ",
        texture: "whabody",
        chien0: true,
        interval: {
            ms: 3600,
            handler: function(t) {
                this.skill(251);
            }
        }
    },
    {
        name: "ナメボディ",
        texture: "slubody",
        chien0: true,
        interval: {
            ms: 3600,
            handler: function(t) {
                this.skill(252);
            }
        }
    },
    {
        name: "シシボディ",
        texture: "leobody",
        chien0: true,
        interval: {
            ms: 3600,
            handler: function(t) {
                this.skill(253);
            }
        }
    },
    {
        name: "ダークゴート",
        texture: "dark",
        chien0: true,
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 75 || skill_list.indexOf(skill.define) === 186 || skill_list.indexOf(skill.define) === 218) {
                this.skill(255);
            }
        }
    },
    {
        name: "ゴートボム",
        texture: "scape",
        onhit: function(by) {
            this.skill(256);
        },
        onparentskill: function(skill) {
            if (skill_list.indexOf(skill.define) === 75 || skill_list.indexOf(skill.define) === 186 || skill_list.indexOf(skill.define) === 218) {
                this.skill(256);
                this.remove();
            }
        }
    },
    {
        name: "クジラダンス",
        texture: "whabody",
        chien0: true,
        interval: {
            ms: 10,
            handler: function(t) {
                if (t === 0) {
                    this.x += this.extra?.x || 0;
                }
                this.x += t % 500 > 250 ? 1 : -1;
                if (!(t % 640)) this.skill(251);
            }
        }
    },
    {
        name: "ナメダンス",
        texture: "slubody",
        chien0: true,
        interval: {
            ms: 20,
            handler: function(t) {
                if (t === 0) {
                    this.x += this.extra?.x || 0;
                }
                this.x += t % 700 < 350 ? 0.5 : -0.5;
                if (!(t % 340)) this.skill(252);
            }
        }
    },
    {
        name: "シシダンス",
        texture: "leobody",
        chien0: true,
        interval: {
            ms: 5,
            handler: function(t) {
                if (t === 0) {
                    this.x += this.extra?.x || 0;
                }
                this.x += t % 440 > 220 ? 0.5 : -0.5;
                if (!(t % 1200)) this.skill(253);
            }
        }
    },
    {
        name: "ファントムダンス",
        texture: "phabody",
        chien0: true,
        interval: {
            ms: 10,
            handler: function(t) {
                if (t === 0) {
                    this.x += this.extra?.x || 0;
                }
                this.x += t % 600 < 300 ? 0.5 : -0.5;
                if (!(t % 560)) this.skill(261);
            }
        }
    },
    {
        name: "子羊",
        texture: "babysheep",
        chien0: true,
        interval: {
            ms: 4800,
            handler: function(t) {
                this.skill(263);
            }
        }
    },
    {
        name: "あくとう",
        texture: "capy",
        interval: {
            ms: 3000,
            handler: function(t) {
                this.skill(259);
            }
        }
    }
];
const BOTLOG_KEY = "starshoot-botlog-csv";
class BotBattleLog {
    bot;
    rows;
    startAt;
    constructor(bot){
        this.bot = bot;
        this.rows = [];
        this.startAt = Date.now();
    }
    esc(v1) {
        const text = String(v1 ?? "");
        return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    }
    add(event, side, skillId, skillName, shotIndex, detail) {
        const time = Date.now() - this.startAt;
        this.rows.push([
            time,
            event,
            side,
            skillId,
            skillName,
            shotIndex,
            detail
        ].map((v1)=>this.esc(v1)).join(","));
        this.save();
    }
    save() {
        const game = this.bot.gameRef;
        const meta = [
            [
                "meta",
                "box_pattern_id",
                game.codeHash
            ],
            [
                "meta",
                "player_chara",
                game.me.i
            ],
            [
                "meta",
                "player_skills",
                game.me.skill_select.join(";")
            ],
            [
                "meta",
                "bot_chara",
                this.bot.charaId
            ],
            [
                "meta",
                "bot_skills",
                this.bot.skillIds.join(";")
            ],
            [
                "time_ms",
                "event",
                "side",
                "skill_id",
                "skill_name",
                "shot_index",
                "detail"
            ]
        ].map((r)=>r.map((v1)=>this.esc(v1)).join(","));
        try {
            localStorage.setItem(BOTLOG_KEY, [
                ...meta,
                ...this.rows
            ].join("\n"));
        } catch (_e) {}
    }
    battleStart() {
        this.startAt = Date.now();
        this.save();
    }
    skill(side, skillId, detail) {
        this.add("skill", side, skillId, skillById(skillId).name, "", detail);
    }
    boxHit(side, box, shot) {
        const detail = `box_v=${box.v} x=${Math.round(box.x)} y=${Math.round(box.y)}`;
        this.add("box_hit", side, shot.parent.define.id, shot.parent.define.name, shot.index, detail);
        if (box.v === 1) {
            this.add("box_destroy", side, shot.parent.define.id, shot.parent.define.name, shot.index, detail);
        }
    }
    pGain(side, p) {
        this.add("p_gain", side, "", "", "", `x=${Math.round(p.x)} y=${Math.round(p.y)}`);
    }
    structPlace(side, type, id, x, y) {
        this.add("struct_place", side, "", structs[type]?.name ?? "", "", `struct_type=${type} struct_id=${id} x=${Math.round(x)} y=${Math.round(y)}`);
    }
    structSkill(side, structId, skillId, detail = "") {
        this.add("struct_skill", side, skillId, skillById(skillId).name, "", `struct_id=${structId} ${detail}`.trim());
    }
    structKill(side, struct, shot) {
        this.add("struct_kill", side, shot.parent.define.id, shot.parent.define.name, shot.index, `struct_id=${struct.id} struct_name=${struct.define.name}`);
    }
    kill(side, shot) {
        this.add("kill", side, shot?.parent.define.id ?? "", shot?.parent.define.name ?? "", shot?.index ?? "", "");
    }
}
if (typeof window !== "undefined") {
    window.downloadBotBattle = ()=>{
        const csv = localStorage.getItem(BOTLOG_KEY);
        if (!csv) {
            alert("bot対戦の記録がありません (?botlog=true で対戦してください)");
            return;
        }
        const url = URL.createObjectURL(new Blob([
            csv
        ], {
            type: "text/csv"
        }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "bot-battle.csv";
        a.click();
        URL.revokeObjectURL(url);
    };
}
const COST_SPEED = 0.5;
const SKILL_DELAY = 400;
class BotSocket extends EventTarget {
    game;
    isOfferer;
    position;
    y;
    d;
    speed;
    p;
    cost;
    active;
    dead;
    chara;
    skillSelect;
    botName;
    skills;
    skillcount;
    cooldownUntil;
    battleStartAt;
    closed;
    cancelTick;
    lastStAt;
    lastSt;
    handledShots;
    shotPrev;
    lockedBox;
    drillHits;
    structures;
    structHitShots;
    dodgeLatch;
    log;
    get gameRef() {
        return this.game;
    }
    get charaId() {
        return this.chara;
    }
    get skillIds() {
        return this.skillSelect;
    }
    constructor(game, options = {}){
        super();
        this.game = game;
        this.isOfferer = true;
        this.position = 350;
        this.y = 860;
        this.d = 0;
        this.speed = 7;
        this.p = 0;
        this.cost = 0;
        this.active = false;
        this.dead = false;
        this.skillcount = [
            0,
            0,
            0
        ];
        this.cooldownUntil = [
            0,
            0,
            0
        ];
        this.battleStartAt = 0;
        this.closed = false;
        this.lastStAt = 0;
        this.lastSt = "";
        this.handledShots = new WeakSet();
        this.shotPrev = new WeakMap();
        this.drillHits = new WeakMap();
        this.structures = [];
        this.structHitShots = new WeakSet();
        this.chara = options.chara ?? Math.floor(Math.random() * chara_list.length);
        const def = chara_list[this.chara];
        this.skillSelect = options.skillSelect ?? [
            def.skill1[0] ?? chara_list[0].skill1[0],
            def.skill2[0] ?? chara_list[0].skill2[0],
            def.skill3[0] ?? chara_list[0].skill3[0]
        ];
        this.botName = options.name ?? "BOT";
        this.skills = this.skillSelect.map((id)=>skillById(id));
        if (new URLSearchParams(location.search).get("botlog") === "true") {
            this.log = new BotBattleLog(this);
            game.botLogRecorder = this.log;
        }
        queueMicrotask(()=>{
            this.emit({
                name: this.botName
            });
            this.emit({
                set: {
                    i: this.chara,
                    custom: [],
                    skill_select: this.skillSelect,
                    cost: 0
                }
            });
            this.emitSt(true);
        });
        this.cancelTick = every(25, ()=>this.tick());
    }
    toPeerTime(t) {
        return t;
    }
    send(data) {
        if (data.skillBegin) {
            const skill = this.game.me.skill[data.skillBegin.target];
            if (skill) {
                this.log?.skill("player", skill.id, `slot=${data.skillBegin.target} count=${data.skillBegin.extra?.count} cost=${data.skillBegin.extra?.cost ?? 0} ` + `x=${Math.round(this.game.me.st.position)} y=${Math.round(this.game.me.st.y)}`);
            }
        }
        if (data.struct) {
            this.log?.structPlace("player", data.struct.type, data.struct.id, data.struct.x, this.game.me.st.y - 70);
        }
        if (data.skillstruct) {
            const struct = this.game.me.structures[data.skillstruct.id];
            this.log?.structSkill("player", data.skillstruct.id, data.skillstruct.skillid, `count=${data.skillstruct.extra?.count}` + (struct ? ` x=${Math.round(struct.x)} y=${Math.round(this.game.me.st.y - 70)}` : ""));
        }
        if (data.lose) {
            this.active = false;
            this.clearStructures();
            return;
        }
        if (data.start) {
            const begin = data.start + 1000;
            setTimeout(()=>{
                if (this.closed) return;
                this.position = 350;
                this.y = 860;
                this.d = 0;
                this.speed = 7;
                this.p = 0;
                this.cost = 0;
                this.skillcount = [
                    0,
                    0,
                    0
                ];
                this.cooldownUntil = [
                    0,
                    0,
                    0
                ];
                this.dead = false;
                this.clearStructures();
                this.battleStartAt = Date.now();
                this.log?.battleStart();
                this.active = true;
                this.emitSt(true);
            }, Math.max(0, begin - Date.now()));
        }
    }
    close() {
        if (this.closed) return;
        this.closed = true;
        this.active = false;
        this.clearStructures();
        this.cancelTick?.();
        this.dispatchEvent(new Event("close"));
    }
    emit(event) {
        if (this.closed) return;
        this.dispatchEvent(new MessageEvent("message", {
            data: {
                ...event,
                on: Date.now()
            }
        }));
    }
    emitSt(force = false) {
        const st = {
            position: Math.round(this.position),
            y: Math.round(this.y),
            d: this.d,
            speed: this.speed,
            p: this.p,
            cost_speed: 0.5,
            canShot: this.cooldownUntil.map((t)=>Date.now() >= t ? 1 : 0)
        };
        const key = JSON.stringify(st);
        if (!force && key === this.lastSt) return;
        if (!force && Date.now() - this.lastStAt < 100) return;
        this.lastSt = key;
        this.lastStAt = Date.now();
        this.emit({
            st
        });
    }
    get screenX() {
        return 700 - this.position;
    }
    get screenY() {
        return 1000 - this.y;
    }
    canFire(n) {
        if (Date.now() < this.cooldownUntil[n]) return false;
        if (this.skills[n].X) {
            if (this.cost < 100) return false;
        } else if (this.cost < this.skills[n].cost * 100) return false;
        if (n === 1 && this.p < this.skills[1].p) return false;
        if (n === 2 && this.p < this.skills[1].p + this.skills[2].p) return false;
        return true;
    }
    fire(n) {
        let extraCost = 0;
        if (this.skills[n].X) {
            extraCost = Math.floor(this.cost / 100);
            this.cost -= extraCost * 100;
        } else {
            this.cost -= this.skills[n].cost * 100;
        }
        this.cooldownUntil[n] = Date.now() + SKILL_DELAY;
        this.skillcount[n]++;
        const extra = {
            cost: extraCost,
            count: this.skillcount[n],
            y: this.y
        };
        this.log?.skill("bot", this.skills[n].id, `slot=${n} count=${this.skillcount[n]} cost=${extraCost} ` + `x=${Math.round(this.screenX)} y=${Math.round(this.screenY)}`);
        this.emit({
            skillBegin: {
                target: n,
                on: Date.now() + 100,
                extra
            },
            set: {
                cost: this.cost
            }
        });
        const skill = this.skills[n];
        setTimeout(()=>{
            if (this.closed || !this.active) return;
            this.runSkillEffects(skill, extra);
            for (const st of this.structures){
                if (st?.alive && st.define.onparentskill) {
                    st.define.onparentskill.call(this.structThis(st), {
                        define: skill
                    });
                }
            }
        }, 100);
    }
    tick() {
        if (!this.active || this.dead || this.game.start !== 1) return;
        this.cost = Math.min(1000, this.cost + COST_SPEED * 2.5);
        if (Date.now() - this.battleStartAt > 60000 && this.y > 550) {
            this.y = Math.max(550, this.y - 0.05);
        }
        if (this.checkHitByPlayer()) return;
        this.checkStructHits();
        this.checkBoxHits();
        this.collectP();
        const target = this.decideTarget();
        const dx = target.position - this.position;
        this.d = Math.abs(dx) < 6 ? 0 : Math.sign(dx);
        this.decideFire(target);
        const next = this.position + this.d * this.speed / 10 * 2.5;
        if (next > 50 && next < 650) this.position = next;
        this.emitSt();
    }
    decideTarget() {
        const game = this.game;
        const dodge = this.dodgeTarget();
        if (dodge !== undefined) return {
            mode: "dodge",
            position: dodge
        };
        let bestP;
        for (const p of game.on_p){
            if (p.d !== -1 || p.removed) continue;
            if (p.y < this.screenY - 40) continue;
            const position = 700 - p.x;
            const timeBot = Math.abs(position - this.position) / (this.speed * 10) * 1000;
            const timeP = (p.y - this.screenY) / (1.6 / 25);
            if (timeBot > timeP + 500) continue;
            if (!bestP || timeBot < bestP.time) bestP = {
                position,
                time: timeBot
            };
        }
        if (bestP) return {
            mode: "p",
            position: bestP.position
        };
        const needP = this.p < this.skills[1].p + this.skills[2].p;
        if (needP) {
            const box = this.pickBox();
            if (box) return {
                mode: "box",
                ...box
            };
        }
        const me = game.me.st;
        return {
            mode: "player",
            position: 700 - (me.position + me.d * 30)
        };
    }
    dodgeTarget() {
        const latch = this.dodgeLatch;
        if (latch && !latch.shot.removed && latch.shot.y > this.screenY - 50) {
            return latch.position;
        }
        this.dodgeLatch = undefined;
        const now = Date.now();
        let threat;
        for (const skill of Object.values(this.game.me.skills)){
            for (const shot of skill.shots){
                if (!shot || shot.removed || shot.t === 0) continue;
                const prev = this.shotPrev.get(shot);
                this.shotPrev.set(shot, {
                    x: shot.x,
                    y: shot.y,
                    t: now
                });
                if (!prev || now === prev.t) continue;
                const vx = (shot.x - prev.x) / (now - prev.t);
                const vy = (shot.y - prev.y) / (now - prev.t);
                if (vy >= -0.01) continue;
                const time = (this.screenY - shot.y) / vy;
                if (time < 0 || time > 1200) continue;
                const predX = shot.x + vx * time;
                if (Math.abs(predX - this.screenX) > 100) continue;
                if (!threat || time < threat.time) threat = {
                    predX,
                    time,
                    shot
                };
            }
        }
        if (!threat) return undefined;
        const away = threat.predX > this.screenX ? 300 : -300;
        let position = Math.max(60, Math.min(640, this.position + away));
        if (Math.abs(700 - position - threat.predX) < 60) {
            position = Math.max(60, Math.min(640, this.position - away));
        }
        this.dodgeLatch = {
            shot: threat.shot,
            position
        };
        return position;
    }
    boxAim(box) {
        const travelTicks = Math.max(0, (box.y - this.screenY) / 6.8) + 20;
        const boxPredX = box.x + box.d * box_speeds[box.v - 1] * travelTicks;
        if (boxPredX < 40 || boxPredX > 660) return undefined;
        return {
            position: 700 - boxPredX,
            boxPredX
        };
    }
    pickBox() {
        const locked = this.lockedBox;
        if (locked?.allive && locked.x >= -60 && locked.x <= 760) {
            const aim = this.boxAim(locked);
            if (aim) return aim;
        }
        this.lockedBox = undefined;
        let best;
        for (const box of this.game.on_box){
            if (!box.allive || box.x < -60 || box.x > 760) continue;
            const aim = this.boxAim(box);
            if (!aim) continue;
            const score = Math.abs(aim.position - this.position) + (box.v - 1) * 60;
            if (!best || score < best.score) best = {
                ...aim,
                score,
                box
            };
        }
        if (best) this.lockedBox = best.box;
        return best;
    }
    decideFire(target) {
        const alignedPlayer = Math.abs(this.screenX - this.game.me.st.position);
        if (this.p >= this.skills[1].p + this.skills[2].p) {
            const costReady = this.skills[2].X ? this.cost >= 1000 : this.canFire(2);
            if (costReady && this.canFire(2) && alignedPlayer < 35) {
                this.fire(2);
            }
            return;
        }
        if (this.canFire(0)) {
            if (target.mode === "box" && target.boxPredX !== undefined && Math.abs(this.screenX - target.boxPredX) < 24) {
                return this.fire(0);
            }
            if (target.mode !== "box" && alignedPlayer < 24 && this.cost >= 400) {
                return this.fire(0);
            }
        }
    }
    checkBoxHits() {
        const game = this.game;
        for (const skill of Object.values(game.enemy.skills)){
            for (const shot of skill.shots){
                if (!shot || shot.removed || shot.t === 0) continue;
                if (this.handledShots.has(shot)) continue;
                const drill = skill.define.shots[shot.index]?.drill;
                for (const box of game.on_box){
                    if (!box.allive) continue;
                    if (!box.ishit(shot.x, shot.y, 50)) continue;
                    if (drill) {
                        let hits = this.drillHits.get(shot);
                        if (!hits) this.drillHits.set(shot, hits = new Map());
                        if (Date.now() - (hits.get(box) ?? 0) < 1000) continue;
                        hits.set(box, Date.now());
                    }
                    this.log?.boxHit("bot", box, shot);
                    this.emit({
                        boxHit: {
                            type: 0,
                            value: box.v,
                            id: game.on_box.indexOf(box)
                        }
                    });
                    if (!drill) {
                        this.handledShots.add(shot);
                        this.emit({
                            shotDel: {
                                skillId: skill.id,
                                index: shot.index
                            }
                        });
                        break;
                    }
                }
            }
        }
    }
    collectP() {
        for (const p of this.game.on_p){
            if (p.d !== -1 || p.removed) continue;
            if (Math.abs(p.x - this.screenX) < 46 && Math.abs(p.y - this.screenY) < 46) {
                this.p++;
                this.speed += 0.3;
                this.log?.pGain("bot", p);
                this.emit({
                    boxHit: {
                        type: 1,
                        id: this.game.on_box.indexOf(p.parent)
                    }
                });
                if (!p.removed) p.remove();
                this.emitSt(true);
            }
        }
    }
    clearStructures() {
        for (const st of this.structures){
            if (!st) continue;
            st.alive = false;
            st.cancelInterval?.();
            if (st.chien0Timer) clearTimeout(st.chien0Timer);
        }
        this.structures = [];
    }
    fakeGame() {
        const bot = this;
        const fakeStar = ()=>({
                star: {
                    alpha: 1
                },
                mesmerized: false,
                skill_select: [
                    ...bot.skillSelect
                ],
                skill: bot.skills,
                skill_gage: [
                    {
                        innerText: ""
                    },
                    {
                        innerText: ""
                    },
                    {
                        innerText: ""
                    }
                ],
                skill_gage_cost: [
                    {
                        innerText: "",
                        innerHTML: ""
                    },
                    {
                        innerText: "",
                        innerHTML: ""
                    },
                    {
                        innerText: "",
                        innerHTML: ""
                    }
                ],
                st: {
                    position: bot.position,
                    y: bot.y,
                    d: bot.d,
                    speed: bot.speed,
                    p: bot.p,
                    cost_speed: 0.5,
                    canShot: [
                        1,
                        1,
                        1
                    ]
                },
                cost: bot.cost,
                structures: [],
                custom: [],
                i: bot.chara
            });
        const me = fakeStar();
        return {
            me,
            enemy: fakeStar(),
            get start () {
                return bot.game.start;
            },
            get delete_box () {
                return bot.game.delete_box;
            },
            setStruct: (_star, type, x, extra)=>bot.createStruct(type, x, extra),
            gs: {
                set: ()=>{},
                send: ()=>{}
            }
        };
    }
    runSkillEffects(skill, extra) {
        const game = this.fakeGame();
        for (const shotDef of skill.shots){
            setTimeout(()=>{
                if (this.closed || !this.active) return;
                const fakeShot = {
                    isme: true,
                    star: game.me,
                    enemy: game.enemy,
                    bx: this.position,
                    by: this.y - 50,
                    t: 0,
                    parent: {
                        game,
                        extra,
                        define: skill
                    }
                };
                try {
                    shotDef.func.call(fakeShot, 0, extra);
                } catch (_e) {}
                const selected = game.me.skill_select;
                if (selected.some((id, i)=>id !== this.skillSelect[i])) {
                    this.skillSelect = selected;
                    this.skills = this.skillSelect.map((id)=>skillById(id));
                    this.emit({
                        set: {
                            skill_select: this.skillSelect
                        }
                    });
                }
            }, shotDef.delay || 0);
        }
    }
    createStruct(type, x, extra) {
        if (this.closed || !this.active || this.game.start === 2) return;
        const id = this.structures.length;
        const struct = {
            id,
            type,
            define: structs[type],
            x: x ?? this.position,
            extra,
            alive: true,
            skillcount: 0
        };
        this.structures[id] = struct;
        this.log?.structPlace("bot", type, id, 700 - struct.x, this.screenY + 70);
        const on = Date.now() + 200;
        this.emit({
            struct: {
                type,
                x: struct.x,
                id,
                on,
                extra
            }
        });
        setTimeout(()=>{
            if (!struct.alive || !struct.define.interval) return;
            let t = 0;
            const handler = struct.define.interval.handler;
            if (struct.define.chien0) {
                struct.chien0Timer = setTimeout(()=>{
                    if (struct.alive) handler.call(this.structThis(struct), t++);
                }, 500);
            }
            struct.cancelInterval = every(struct.define.interval.ms, ()=>{
                handler.call(this.structThis(struct), t);
                t++;
            });
        }, 200);
    }
    structThis(struct) {
        const bot = this;
        return {
            define: struct.define,
            id: struct.id,
            get x () {
                return struct.x;
            },
            set x (v){
                struct.x = v;
            },
            get y () {
                return bot.y - 70;
            },
            extra: struct.extra,
            isme: true,
            get alive () {
                return struct.alive;
            },
            get skillcount () {
                return struct.skillcount;
            },
            game: bot.fakeGame(),
            skill: (skillid, extra)=>bot.structSkill(struct, skillid, extra),
            remove: ()=>bot.removeStruct(struct)
        };
    }
    structSkill(struct, skillid, extra) {
        if (!struct.alive || this.closed || !this.active) return;
        struct.skillcount++;
        this.log?.structSkill("bot", struct.id, skillid, `count=${struct.skillcount} x=${Math.round(700 - struct.x)} ` + `y=${Math.round(this.screenY + 70)}`);
        const fullExtra = {
            ...extra,
            count: struct.skillcount,
            y: this.y
        };
        this.emit({
            skillstruct: {
                id: struct.id,
                skillid,
                on: Date.now() + 100,
                extra: fullExtra
            }
        });
        setTimeout(()=>{
            if (this.closed || !this.active) return;
            this.runSkillEffects(skillById(skillid), fullExtra);
        }, 100);
    }
    removeStruct(struct) {
        if (!struct.alive) return;
        struct.alive = false;
        struct.cancelInterval?.();
        if (struct.chien0Timer) clearTimeout(struct.chien0Timer);
        this.emit({
            rmstruct: {
                id: struct.id
            }
        });
    }
    checkStructHits() {
        if (!this.structures.some((st)=>st?.alive)) return;
        for (const skill of Object.values(this.game.me.skills)){
            for (const shot of skill.shots){
                if (!shot || shot.removed || shot.t === 0) continue;
                if (this.structHitShots.has(shot)) continue;
                const bx = 700 - shot.x;
                const by = 1000 - shot.y;
                for (const struct of this.structures){
                    if (!struct?.alive) continue;
                    if (Math.abs(bx - struct.x) < 24 && Math.abs(by - (this.y - 70)) < 24) {
                        this.structHitShots.add(shot);
                        this.log?.structKill("bot", struct, shot);
                        struct.define.onhit?.call(this.structThis(struct), shot);
                        this.removeStruct(struct);
                        break;
                    }
                }
            }
        }
    }
    checkHitByPlayer() {
        for (const skill of Object.values(this.game.me.skills)){
            for (const shot of skill.shots){
                if (!shot || shot.removed || shot.t === 0) continue;
                if (Math.abs(shot.x - this.screenX) < 36 && Math.abs(shot.y - this.screenY) < 36) {
                    this.dead = true;
                    this.active = false;
                    this.log?.kill("bot", shot);
                    this.emit({
                        lose: true,
                        finishSkill: skill.define.name
                    });
                    return true;
                }
            }
        }
        return false;
    }
}
class Skill {
    define;
    game;
    extra;
    id;
    shots;
    constructor(star, color, define, on, game, extra = {}, at){
        this.define = define;
        this.game = game;
        this.extra = extra;
        this.id = on;
        this.shots = Array(define.shots.length);
        define.shots.forEach((e, i)=>{
            setTimeout(()=>{
                const a = new Shot(e, star, color, i, this, at);
                this.shots[i] = a;
            }, e.delay);
        });
    }
    remove() {
        this.shots.forEach((e)=>{
            e.remove();
        });
    }
}
class Shot {
    index;
    parent;
    isme;
    enemy;
    movefunc;
    color;
    bx;
    by;
    graphics;
    t;
    undrils;
    star;
    _id;
    x;
    y;
    size;
    removed;
    data;
    sprite;
    constructor(def, star, color, index, parent, at){
        this.index = index;
        this.parent = parent;
        this.isme = false;
        this.x = 0;
        this.y = 0;
        this.size = 3;
        this.removed = false;
        console.log(def, this);
        if (star == parent.game.me) {
            this.isme = true;
            this.enemy = parent.game.enemy;
        } else {
            this.enemy = parent.game.me;
        }
        this.movefunc = def.func.bind(this);
        this.color = color;
        if (at) {
            this.bx = at[0];
            this.by = at[1] - 10;
        } else {
            this.bx = star.st.position;
            this.by = star.st.y - 50;
        }
        if (!def.texture) {
            this.graphics = new PIXI.Graphics();
        } else {
            this.sprite = new PIXI.Sprite(textureSet[def.texture]);
            this.sprite.x = parse(this.x);
            this.sprite.y = parse(this.y);
            app.stage.addChild(this.sprite);
            this.sprite.anchor.set(0.5);
            this.sprite.width = parse(50);
            this.sprite.height = parse(50);
            if (this.isme) {
                this.sprite.rotation = Math.PI;
            }
        }
        this.t = 0;
        this.undrils = [];
        this.star = star;
        this._id = every(25, ()=>{
            if (parent.game.delete_box) {
                return this.remove();
            }
            let x, y = 0;
            let mx, my, s;
            try {
                [mx, my, s] = this.movefunc(this.t, this.parent.extra);
            } catch (e) {
                console.error("movefunc error, shot removed", e);
                return this.remove();
            }
            if (![
                mx,
                my,
                s
            ].every(Number.isFinite) || this.t > 4000) {
                return this.remove();
            }
            this.size = s;
            if (!this.isme) {
                x = 700 - (this.bx - mx);
                y = 1000 - (this.by - my);
            } else {
                x = this.bx - mx;
                y = this.by - my;
            }
            if (this.enemy.ishit(x, y, 15 + s * 7 / 2)) this.enemy.hit(1, this);
            if (star.ishit(x, y, 25 + s * 7 / 2) && this.t > 10 && this.parent.define.catchable) {
                star.hit(1, this);
                this.remove();
            }
            if (!this.isme) {
                for (const element of parent.game.me.structures){
                    if (element && element.ishit(x, y, s * 7 / 2)) {
                        console.log("hit", x, y, s * 7 / 2);
                        parent.game.botLogRecorder?.structKill("player", element, this);
                        element.onhit(this);
                    }
                }
            }
            if (this.isme) {
                for(let i = 0; i < parent.game.on_box.length; i++){
                    const e = parent.game.on_box[i];
                    if (e.ishit(x, y, 20 * boxsize + s * 7 / 2)) {
                        if (!def.drill) {
                            parent.game.botLogRecorder?.boxHit("player", e, this);
                            e.hit(star);
                            if (parent.game.start === 1) {
                                parent.game.gs.shotDel({
                                    skillId: parent.id,
                                    index
                                });
                            }
                            return this.remove();
                        } else if (!this.undrils.includes(e)) {
                            parent.game.botLogRecorder?.boxHit("player", e, this);
                            e.hit(star);
                            const n = this.undrils.length;
                            this.undrils[n] = e;
                            setTimeout(()=>{
                                delete this.undrils[n];
                            }, 1000);
                        }
                    }
                }
            }
            const r = s * 7 / 2;
            if (x < 710 + r && x > -10 - r && y > -10 - r && y < 1010 + r) {
                if (this.graphics) {
                    this.graphics.clear();
                    if (def.obake && this.by - my > 1200 - parent.game.me.st.y) {
                        if (this.isme) {
                            this.graphics.beginFill(this.color, this.t < 20 ? 1 - this.t / 40 : 0.5);
                        } else {
                            this.graphics.beginFill(this.color, this.t < 20 ? 1 - this.t / 20 : 0.01);
                        }
                    } else {
                        this.graphics.beginFill(this.color);
                    }
                    if (def.drill) {
                        this.graphics.drawRect(parse(x - s * 7 / 2 * Math.abs(Math.sin(this.t / 5))), parse(y - s * 7 / 2), parse(s * 7 * Math.abs(Math.sin(this.t / 5))), parse(s * 7));
                    } else {
                        this.graphics.drawRect(parse(x - s * 7 / 2), parse(y - s * 7 / 2), parse(s * 7), parse(s * 7));
                    }
                    this.graphics.endFill();
                    if (this.removed) {
                        return;
                    }
                    app.stage.addChild(this.graphics);
                } else if (this.sprite) {
                    this.sprite.visible = true;
                    this.sprite.width = parse(s * 7);
                    this.sprite.height = parse(s * 7);
                    this.sprite.x = parse(x);
                    this.sprite.y = parse(y);
                }
            } else {
                this.graphics?.clear();
                if (this.sprite) this.sprite.visible = false;
            }
            if (x > 1400 || x < -700 || y < -1000 || y > 2000) {
                this.remove();
            }
            this.x = x;
            this.y = y;
            this.t += shot_speed;
        });
    }
    remove() {
        this._id();
        if (this.graphics) {
            app.stage.removeChild(this.graphics);
        }
        if (this.sprite) {
            app.stage.removeChild(this.sprite);
        }
        this.removed = true;
    }
}
class Structure {
    define;
    id;
    parent;
    enemy;
    game;
    x;
    extra;
    sprite;
    _render;
    _interval;
    _chien0;
    isme;
    skillcount;
    alive;
    y;
    constructor(define, id, parent, enemy, game, x, extra){
        this.define = define;
        this.id = id;
        this.parent = parent;
        this.enemy = enemy;
        this.game = game;
        this.x = x;
        this.extra = extra;
        this.skillcount = 0;
        this.alive = true;
        this.y = 0;
        console.log("Structure", ...arguments);
        textureSet[define.texture].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        this.sprite = new PIXI.Sprite(textureSet[define.texture]);
        app.stage.addChild(this.sprite);
        this.isme = game.me === parent;
        if (this.isme) {
            this.sprite.tint = RGB_ME;
        } else {
            this.sprite.tint = RGB_ENEMY;
            this.sprite.rotation = Math.PI;
        }
        this.y = this.parent.st.y - 70;
        this.sprite.x = parse(this.isme ? this.x : 700 - this.x);
        this.sprite.y = parse(this.isme ? this.y : 1000 - this.y);
        this.sprite.width = parse(40);
        this.sprite.height = parse(40);
        this.sprite.anchor.set(0.5);
        this._render = every(100, ()=>{
            if (game.delete_box) {
                this.remove();
            }
            this.y = this.parent.st.y - 70;
            this.sprite.x = parse(this.isme ? this.x : 700 - this.x);
            this.sprite.y = parse(this.isme ? this.y : 1000 - this.y);
            this.sprite.width = parse(40);
            this.sprite.height = parse(40);
        });
        if (define.interval) {
            let t = 0;
            if (define.chien0) {
                this._chien0 = setTimeout(()=>{
                    if (this.alive) define.interval.handler.call(this, t++);
                }, 500);
            }
            this._interval = every(define.interval.ms, ()=>{
                define.interval.handler.call(this, t);
                t++;
            });
        }
    }
    skill(s, extra) {
        if (!this.alive) return;
        this.game.structSkillBegin(this, s, undefined, extra);
    }
    onhit(by) {
        if (!this.alive) {
            return;
        }
        if (this.define.onhit) {
            this.define.onhit.call(this, by);
        }
        by.enemy === this.game.me && this.remove();
    }
    onParentSkill(skill) {
        if (!this.alive) {
            return;
        }
        if (this.define.onparentskill) {
            this.define.onparentskill.call(this, skill);
        }
    }
    ishit(x, y, r) {
        r += 12;
        return (x <= this.x && x > this.x - r || x > this.x && x < this.x + r) && (y < this.y && y > this.y - r || y > this.y && y < this.y + r);
    }
    remove() {
        if (!this.alive) return;
        if (this._chien0) clearTimeout(this._chien0);
        this._render();
        if (this._interval) {
            this._interval();
        }
        let y = this.isme ? this.y : 1000 - this.y;
        let x = this.isme ? this.x : 700 - this.x;
        this.alive = false;
        if (!this.define.bomb) {
            this.sprite.rotation = Math.PI / 2;
            this._render = every(50, ()=>{
                y += this.isme ? 15 : -15;
                this.sprite.x = parse(x);
                this.sprite.y = parse(y);
                this.sprite.width = parse(40);
                this.sprite.height = parse(40);
                if (y < -50 || y > 1050) {
                    this._render();
                    app.stage.removeChild(this.sprite);
                    this.sprite.destroy();
                }
            });
        } else {
            this.sprite.x = parse(x);
            this.sprite.y = parse(y);
            this.sprite.width = parse(70);
            this.sprite.height = parse(70);
            this.sprite.tint = 0xFFFFFF;
            setTimeout(()=>{
                app.stage.removeChild(this.sprite);
                this.sprite.destroy();
            }, 250);
        }
        if (this.isme && this.game.start === 1) {
            this.game.gs.send({
                rmstruct: {
                    id: this.id
                }
            });
        }
    }
}
function iceServers() {
    const custom = globalThis.ST_ICE_SERVERS;
    if (Array.isArray(custom) && custom.length) return custom;
    return [
        {
            urls: "stun:stun.l.google.com:19302"
        },
        {
            urls: "stun:stun.cloudflare.com:3478"
        }
    ];
}
class ClockSync {
    sendRaw;
    offset;
    samples;
    constructor(sendRaw){
        this.sendRaw = sendRaw;
        this.offset = 0;
        this.samples = [];
    }
    start() {
        let count = 0;
        const ping = ()=>{
            if (count >= 5) return;
            count++;
            try {
                this.sendRaw({
                    __clock: Date.now()
                });
            } catch (_e) {
                return;
            }
            setTimeout(ping, 200);
        };
        ping();
    }
    handle(message) {
        if (message.__clock !== undefined) {
            this.sendRaw({
                __clockReply: [
                    message.__clock,
                    Date.now()
                ]
            });
            return true;
        }
        if (message.__clockReply !== undefined) {
            const [t0, peerNow] = message.__clockReply;
            const now = Date.now();
            this.samples.push({
                rtt: now - t0,
                offset: peerNow - (t0 + now) / 2
            });
            const best = this.samples.reduce((a, b)=>a.rtt <= b.rtt ? a : b);
            this.offset = Math.round(best.offset);
            return true;
        }
        return false;
    }
}
class BaseTransport extends EventTarget {
    isOfferer;
    clock;
    closed = false;
    constructor(isOfferer, sendRaw){
        super();
        this.isOfferer = isOfferer;
        this.clock = new ClockSync(sendRaw);
    }
    toPeerTime(t) {
        return t + this.clock.offset;
    }
    emitClose() {
        if (this.closed) return;
        this.closed = true;
        this.dispatchEvent(new Event("close"));
    }
    emitMessage(data) {
        this.dispatchEvent(new MessageEvent("message", {
            data
        }));
    }
}
class P2PSocket extends BaseTransport {
    ws;
    peerConnection;
    dataChannel;
    remoteReady;
    resolveRemote;
    constructor(ws, isOfferer){
        super(isOfferer, (msg)=>{
            if (this.dataChannel?.readyState === "open") {
                this.dataChannel.send(JSON.stringify(msg));
            }
        });
        this.ws = ws;
        this.peerConnection = new RTCPeerConnection({
            iceServers: iceServers()
        });
        this.remoteReady = new Promise((resolve)=>{
            this.resolveRemote = resolve;
        });
        this.setupWebSocket();
        this.setupPeerConnection();
    }
    setupWebSocket() {
        this.ws.addEventListener("message", async (event)=>{
            if (this.dataChannel?.readyState === "open") return;
            const message = JSON.parse(event.data);
            if (message.type === "peer-left") {
                this.close();
            } else if (message.sdp) {
                await this.peerConnection.setRemoteDescription(message.sdp);
                this.resolveRemote();
                if (message.sdp.type === "offer") {
                    const answer = await this.peerConnection.createAnswer();
                    await this.peerConnection.setLocalDescription(answer);
                    this.ws.send(JSON.stringify({
                        sdp: answer
                    }));
                }
            } else if (message.candidate) {
                await this.remoteReady;
                try {
                    await this.peerConnection.addIceCandidate(message.candidate);
                } catch (_e) {}
            }
        });
        this.ws.addEventListener("close", ()=>{
            if (this.dataChannel?.readyState !== "open") {
                this.close();
            }
        });
    }
    setupPeerConnection() {
        this.peerConnection.addEventListener("icecandidate", (event)=>{
            if (event.candidate && this.ws.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({
                    candidate: event.candidate
                }));
            }
        });
        if (this.isOfferer) {
            this.dataChannel = this.peerConnection.createDataChannel("data");
            this.setupDataChannel(this.dataChannel);
            this.peerConnection.createOffer().then(async (offer)=>{
                await this.peerConnection.setLocalDescription(offer);
                this.ws.send(JSON.stringify({
                    sdp: offer
                }));
            });
        } else {
            this.peerConnection.addEventListener("datachannel", (event)=>{
                this.dataChannel = event.channel;
                this.setupDataChannel(this.dataChannel);
            });
        }
        this.peerConnection.addEventListener("connectionstatechange", ()=>{
            const state = this.peerConnection.connectionState;
            if (state === "closed" || state === "failed") {
                this.close();
            }
        });
        addEventListener("beforeunload", ()=>{
            this.peerConnection.close();
            this.ws.close();
        });
    }
    setupDataChannel(channel) {
        channel.addEventListener("open", ()=>{
            this.ws.close();
            this.clock.start();
            this.dispatchEvent(new Event("connect"));
        });
        channel.addEventListener("message", (event)=>{
            const message = JSON.parse(event.data);
            if (this.clock.handle(message)) return;
            this.emitMessage(message.data);
        });
        channel.addEventListener("close", ()=>{
            this.close();
        });
    }
    close() {
        if (this.closed) return;
        try {
            this.peerConnection.close();
        } catch (_e) {}
        try {
            this.ws.close();
        } catch (_e) {}
        this.emitClose();
    }
    send(data) {
        if (!this.dataChannel || this.dataChannel.readyState !== "open") {
            throw new Error("Data channel is not open");
        }
        this.dataChannel.send(JSON.stringify({
            data
        }));
    }
}
class RelaySocket extends BaseTransport {
    ws;
    constructor(ws, isOfferer){
        super(isOfferer, (msg)=>{
            if (this.ws.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify(msg));
            }
        });
        this.ws = ws;
        this.ws.addEventListener("message", (event)=>{
            const message = JSON.parse(event.data);
            if (message.type === "peer-left") {
                this.close();
                return;
            }
            if (this.clock.handle(message)) return;
            if (message.data !== undefined) this.emitMessage(message.data);
        });
        this.ws.addEventListener("close", ()=>{
            this.close();
        });
        addEventListener("beforeunload", ()=>{
            this.ws.close();
        });
        queueMicrotask(()=>{
            this.clock.start();
            this.dispatchEvent(new Event("connect"));
        });
    }
    close() {
        if (this.closed) return;
        try {
            this.ws.close();
        } catch (_e) {}
        this.emitClose();
    }
    send(data) {
        if (this.ws.readyState !== WebSocket.OPEN) {
            throw new Error("WebSocket is not open");
        }
        this.ws.send(JSON.stringify({
            data
        }));
    }
}
function pair(wsurl) {
    const ws = new WebSocket(wsurl);
    return new Promise((resolve, reject)=>{
        let settled = false;
        const fail = (message)=>{
            if (!settled) {
                settled = true;
                reject(new Error(message));
            }
        };
        const onMessage = (event)=>{
            const message = JSON.parse(event.data);
            if (message.type === "room-full") return fail("room-full");
            if (message.type === "peer-left") return fail("peer-left");
            if (typeof message.side === "number" && typeof message.box === "number") {
                settled = true;
                ws.removeEventListener("message", onMessage);
                resolve([
                    ws,
                    message.side,
                    message.box
                ]);
            }
        };
        ws.addEventListener("message", onMessage);
        ws.addEventListener("close", ()=>fail("peer-left"));
        ws.addEventListener("error", ()=>fail("peer-left"));
    });
}
async function createGameSocket(wsurl, mode = "webrtc") {
    const [ws, side, box] = await pair(wsurl);
    const transport = mode === "ws" ? new RelaySocket(ws, side === 0) : new P2PSocket(ws, side === 0);
    await new Promise((resolve, reject)=>{
        transport.addEventListener("connect", ()=>resolve());
        transport.addEventListener("close", ()=>reject(new Error("peer-left")));
    });
    return [
        transport,
        box
    ];
}
class TypedEventEmitter {
    listeners = new Map();
    on(event, ...listeners) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        for (const listener of listeners){
            this.listeners.get(event)?.push(listener);
        }
        return this;
    }
    off(event, ...listeners) {
        if (this.listeners.has(event)) {
            for (const listener of listeners){
                if (!this.listeners.get(event)?.includes(listener)) continue;
                this.listeners.get(event)?.splice(this.listeners.get(event)?.indexOf(listener) ?? 0, 1);
            }
        }
        return this;
    }
    emit(event, ...args) {
        if (this.listeners.has(event)) {
            this.listeners.get(event)?.forEach((listener)=>listener(...args));
        }
        return this;
    }
}
class TapEventEmitter extends TypedEventEmitter {
    touch;
    block = false;
    constructor(){
        super();
        addEventListener("touchend", (e)=>{
            this.block && e.preventDefault();
            if (e.changedTouches[0].pageY > window.innerHeight * 0.9) {
                this.emit("skill", Math.floor(e.changedTouches[0].pageX / (window.innerWidth / 3)));
            }
        });
        addEventListener("touchstart", (e)=>{
            this.block && e.preventDefault();
            this.touch = [
                e.changedTouches[0].pageX,
                e.changedTouches[0].pageY,
                e.changedTouches[0].identifier
            ];
        });
        addEventListener("touchmove", (e)=>{
            this.block && e.preventDefault();
            if (!this.touch) return;
            for(let index = 0; index < e.changedTouches.length; index++){
                const { identifier, pageX, pageY } = e.changedTouches[index];
                if (identifier === this.touch[2]) {
                    const dx = pageX - this.touch[0];
                    const dy = pageY - this.touch[1];
                    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) break;
                    if (Math.abs(dx) * 2 < Math.abs(dy)) {
                        this.emit("move", dy > 0 ? 2 : 3);
                    } else if (dx) {
                        this.emit("move", dx > 0 ? 1 : 0);
                    }
                    this.touch = [
                        pageX,
                        pageY,
                        identifier
                    ];
                    break;
                }
            }
        });
        addEventListener("contextmenu", (e)=>e.preventDefault());
    }
    clear() {
        this.listeners.clear();
        this.touch = undefined;
    }
}
const tapEventEmitter = new TapEventEmitter();
const UI_HTML = `<style>
    h1,span{
        user-select: none;
    }
</style>
<h1 class="g st-16"
   > <!--敵コストゲージ区切り色 10-->
</h1>
<h1 class="g st-17"
   > <!--敵コストゲージ区切り色 9-->
</h1>
<h1 class="g st-18"
   > <!--敵コストゲージ区切り色 8-->
</h1>
<h1 class="g st-19"
   > <!--敵コストゲージ区切り色 7-->
</h1>
<h1 class="g st-20"
   > <!--敵コストゲージ区切り色 6-->
</h1>
<h1 class="g st-21"
   > <!--敵コストゲージ区切り色 4-->
</h1>
<h1 class="g st-22"
   > <!--敵コストゲージ区切り色 3-->
</h1>
<h1 class="g st-23"
   > <!--敵コストゲージ区切り色 2-->
</h1>
<h1 class="g st-24"
   > <!--敵コストゲージ区切り色 1-->
</h1>
<h1 class="g st-25"
   > <!--敵コストゲージ区切り色 0-->
</h1>
<h1 class="g st-26"
   > <!--自コストゲージ区切り色 10-->
</h1>
<h1 class="g st-27"
   > <!--自コストゲージ区切り色 9-->
</h1>
<h1 class="g st-28"
   > <!--自コストゲージ区切り色 8-->
</h1>
<h1 class="g st-29"
   > <!--自コストゲージ区切り色 7-->
</h1>
<h1 class="g st-30"
   > <!--自コストゲージ区切り色 6-->
</h1>
<h1 class="g st-31"
   > <!--自コストゲージ区切り色 4-->
</h1>
<h1 class="g st-32"
   > <!--自コストゲージ区切り色 3-->
</h1>
<h1 class="g st-33"
   > <!--自コストゲージ区切り色 2-->
</h1>
<h1 class="g st-34"
   > <!--自コストゲージ区切り色 1-->
</h1>
<h1 class="g st-35"
   > <!--自コストゲージ区切り色 0-->
</h1>


<div class="g skill-m1 st-36" id="skill-m1"
   > <!--自スキル1技名,スキル1ボタン色-->
</div>
<div class="g st-37" id="skill-cost-m1"
   > <!--自スキル1コスト-->
</div>
<div class="g skill-m2 st-38" id="skill-m2"
   >
</div>
<div class="g st-39" id="skill-cost-m2"
   > <!--自スキル2コスト-->
</div>
<div class="g skill-m3 st-40" id="skill-m3"
   >
</div>
<div class="g st-41" id="skill-cost-m3"
   > <!--自スキル3コスト-->
</div>
<div class="g skill-e1 st-42" id="skill-e1"
   >
</div>
<div class="g st-43" id="skill-cost-e1"
   > <!--敵スキル1コスト-->
</div>
<div class="g skill-e2 st-44" id="skill-e2"
   >
</div>
<div class="g st-45" id="skill-cost-e2"
   > <!--敵スキル2コスト-->
</div>
<div class="g skill-e3 st-46" id="skill-e3"
   >
</div>
<div class="g st-47" id="skill-cost-e3"
   > <!--敵スキル3コスト-->
</div>


<h1 id="ecost"
    class="st-48"> <!--敵ゲージ色,不明-->
</h1>
<h1 id="mcost"
    class="st-49"> <!--自ゲージ色,不明-->
</h1>
<h1 id="ecostxt"
    class="st-50"> <!--敵コスト表示色-->
    0
</h1>
<h1 id="mcostxt"
    class="st-51"> <!--自コスト表示色-->
    0
</h1>
<div id="shoot" class="st-52"></div>
<h1 id="status"
    class="st-53"> <!--探しています・・・色-->
</h1>

<div id="vs" class="st-56">
  <div class="st-57">
    <span id="vs-enemy"></span>
  </div>
  <div class="st-58">VS</div>
  <div class="st-59">
    <span id="vs-me"></span>
  </div>
</div>
`;
const ACCOUNT_KEY = "starshoot-account-v1";
const LOG_MAX = 100;
function defaultAccount() {
    return {
        name: "",
        wins: 0,
        losses: 0,
        charaSkills: {},
        emotes: [
            "⭐️",
            "💦",
            "💢",
            "❤️"
        ],
        customCode: "",
        roomCode: "",
        log: []
    };
}
function storage() {
    try {
        return globalThis.localStorage;
    } catch (_e) {
        return undefined;
    }
}
function loadAccount(store = storage()) {
    const account = defaultAccount();
    try {
        const raw = store?.getItem(ACCOUNT_KEY);
        if (!raw) return account;
        const parsed = JSON.parse(raw);
        return {
            ...account,
            ...parsed,
            charaSkills: parsed.charaSkills ?? {},
            emotes: Array.isArray(parsed.emotes) && parsed.emotes.length ? parsed.emotes : account.emotes,
            log: Array.isArray(parsed.log) ? parsed.log : []
        };
    } catch (_e) {
        return account;
    }
}
function saveAccount(account, store = storage()) {
    try {
        store?.setItem(ACCOUNT_KEY, JSON.stringify(account));
    } catch (_e) {}
}
function recordBattle(account, log, store = storage()) {
    if (log.result === "win") account.wins++;
    else account.losses++;
    account.log.unshift(log);
    account.log = account.log.slice(0, LOG_MAX);
    saveAccount(account, store);
}
const account = loadAccount();
oncontextmenu = (e)=>e.preventDefault();
const UI = UI_HTML;
const bgm = new Audio();
document.body.appendChild(bgm);
let bgm_home;
let bgm_battle;
let chara = 0;
const url = new URL(location.href);
let ver = 0;
let debug;
const box_rules = [
    [
        [
            1,
            -1,
            1.42,
            0
        ],
        [
            2,
            1,
            2,
            10
        ],
        [
            1,
            1,
            2,
            -10
        ],
        [
            2,
            -1,
            2,
            20
        ],
        [
            2,
            1,
            2,
            10
        ],
        [
            3,
            -1,
            2,
            -20
        ],
        [
            1,
            1,
            2,
            -10
        ],
        [
            2,
            -1,
            3,
            -5
        ],
        [
            4,
            1,
            3,
            2
        ],
        [
            1,
            -1,
            2,
            -3
        ],
        [
            3,
            -1,
            4,
            0
        ],
        [
            4,
            1,
            4,
            10
        ],
        [
            2,
            -1,
            4,
            -15
        ],
        [
            4,
            1,
            4,
            10
        ],
        [
            3,
            -1,
            4,
            13
        ],
        [
            3,
            1,
            4,
            -10
        ],
        [
            3,
            -1,
            4,
            -15
        ]
    ],
    [
        [
            2,
            -1,
            1.6,
            10
        ],
        [
            2,
            1,
            2,
            -10
        ],
        [
            1,
            -1,
            2,
            20
        ],
        [
            2,
            1,
            2,
            10
        ],
        [
            1,
            -1,
            1,
            -20
        ],
        [
            3,
            1,
            2,
            -10
        ],
        [
            2,
            -1,
            3,
            -5
        ],
        [
            3,
            1,
            3,
            2
        ],
        [
            1,
            -1,
            2,
            -3
        ],
        [
            3,
            -1,
            1,
            0
        ],
        [
            3,
            1,
            4,
            10
        ],
        [
            2,
            -1,
            4,
            -15
        ],
        [
            3,
            1,
            4,
            10
        ],
        [
            1,
            -1,
            4,
            13
        ],
        [
            3,
            1,
            4,
            -10
        ],
        [
            3,
            -1,
            4,
            -15
        ]
    ],
    [
        [
            2,
            -1,
            1.6,
            10
        ],
        [
            1,
            1,
            2,
            -10
        ],
        [
            1,
            -1,
            2,
            20
        ],
        [
            2,
            1,
            2,
            10
        ],
        [
            1,
            -1,
            1,
            -20
        ],
        [
            3,
            -1,
            2,
            -10
        ],
        [
            2,
            -1,
            3,
            -5
        ],
        [
            3,
            1,
            3,
            2
        ],
        [
            2,
            -1,
            2,
            -3
        ],
        [
            3,
            -1,
            1,
            0
        ],
        [
            3,
            1,
            4,
            10
        ],
        [
            4,
            -1,
            4,
            -15
        ],
        [
            3,
            1,
            4,
            10
        ],
        [
            1,
            -1,
            4,
            13
        ],
        [
            3,
            1,
            4,
            -10
        ],
        [
            3,
            -1,
            4,
            -15
        ]
    ],
    [
        [
            2,
            -1,
            1.6,
            10
        ],
        [
            1,
            1,
            2,
            -10
        ],
        [
            1,
            -1,
            2,
            20
        ],
        [
            2,
            1,
            2,
            10
        ],
        [
            1,
            -1,
            1,
            -20
        ],
        [
            3,
            -1,
            2,
            -10
        ],
        [
            2,
            -1,
            3,
            -5
        ],
        [
            3,
            1,
            3,
            2
        ],
        [
            2,
            -1,
            2,
            -3
        ],
        [
            3,
            -1,
            1,
            0
        ],
        [
            3,
            1,
            4,
            10
        ],
        [
            2,
            -1,
            4,
            -15
        ],
        [
            4,
            1,
            4,
            10
        ],
        [
            1,
            -1,
            4,
            13
        ],
        [
            3,
            1,
            4,
            -10
        ],
        [
            3,
            -1,
            4,
            -15
        ]
    ],
    [
        [
            1,
            -1,
            2,
            -20
        ],
        [
            1,
            -1,
            1.6,
            -10
        ],
        [
            1,
            1,
            1.5,
            -5
        ],
        [
            2,
            1,
            3,
            2
        ],
        [
            1,
            -1,
            2,
            -3
        ],
        [
            3,
            -1,
            4,
            0
        ],
        [
            1,
            1,
            4,
            10
        ],
        [
            3,
            -1,
            4,
            -15
        ],
        [
            2,
            1,
            4,
            10
        ],
        [
            3,
            -1,
            4,
            13
        ],
        [
            3,
            1,
            4,
            -10
        ],
        [
            3,
            -1,
            4,
            -15
        ],
        [
            3,
            1,
            4,
            10
        ],
        [
            1,
            -1,
            4,
            13
        ],
        [
            3,
            1,
            4,
            -10
        ],
        [
            3,
            -1,
            4,
            -15
        ]
    ]
];
let speed = 7;
let cost_speed = 0.5;
let skill_delay = 400;
const Dapp = new PIXI.Application();
addEventListener("click", ()=>{
    bgm.play();
}, {
    once: true
});
addEventListener("message", (e)=>{
    if (e.origin !== location.origin) return;
    if (e.data?.type !== "starshoot-key" || typeof e.data.key !== "string") {
        return;
    }
    dispatchEvent(new KeyboardEvent("keydown", {
        key: e.data.key,
        bubbles: true,
        cancelable: true
    }));
});
async function updateStatus() {
    const st = document.getElementById("st");
    if (!st) return;
    const online = await fetch(`${transportConfig().apiBase}/online`).then((res)=>res.text());
    const rooms = await fetch(`${transportConfig().apiBase}/rooms`).then((res)=>res.json());
    const waiting = Object.values(rooms).filter((s)=>s === "open").length;
    st.innerText = `${online}オンライン ${waiting}にんがたいきちゅう`;
}
(async ()=>{
    await Dapp.init({
        background: "#000000"
    });
    ver = parseInt(await fetch("/ver").then((res)=>res.text()));
    document.getElementById("ver").innerText = `ver.${new Date(ver).toLocaleTimeString()} (${ver})`;
    await updateStatus();
})();
every(5 * 1000, updateStatus);
async function checkVer() {
    const res = await fetch("/ver");
    const i = await res.text();
    if (ver !== parseInt(i)) {
        alert("バージョンが更新されました。再読み込みします");
        location.reload();
    }
}
setTimeout(select, 100);
function sleep(t) {
    return new Promise((resolve, reject)=>{
        setTimeout(resolve, t);
    });
}
function select() {
    setupAccountDrawer();
    const menuBtn = document.getElementById("menu-btn");
    if (menuBtn) menuBtn.style.display = "";
    const stars = [
        "starfish",
        "rabbit",
        "octopus",
        "ghost",
        "mole",
        "whale",
        "frog",
        "slug",
        "sheep",
        "squid",
        "leo",
        "sagittarius",
        "pisces",
        "libra",
        "cl",
        "c",
        "m",
        "cr",
        "g",
        "ph",
        "ch",
        "sc",
        "kk",
        "b",
        "v",
        "ca",
        "aq",
        "pe"
    ];
    stars.forEach((e, i)=>{
        if (i > 13 && !globalThis.kakin) {
            return;
        }
        document.getElementById("select").innerHTML += `<button type="button" onclick="skillSelect(${i})" class="chara-btn"><img src="/img/${e}1.png" alt="" class="chara-img"></button>`;
    });
}
function setupAccountDrawer() {
    const summary = document.getElementById("account-summary");
    if (summary) {
        summary.innerText = `${account.wins}勝 ${account.losses}敗`;
        return;
    }
    const style = document.createElement("style");
    style.textContent = `
    #menu-btn { position: fixed; top: 8px; right: 8px; z-index: 10001;
      background-color: #000; color: #ffda60; border: 2px solid #ffda60;
      font-size: 28px; line-height: 1; padding: 6px 12px; cursor: pointer; }
    #drawer { position: fixed; top: 0; right: 0; z-index: 10000;
      width: min(340px, 85vw); height: 100vh; box-sizing: border-box;
      background-color: #111; border-left: 2px solid #ffda60;
      padding: 64px 16px 16px; transform: translateX(100%);
      transition: transform 0.25s ease; overflow-y: auto; }
    #drawer.open { transform: translateX(0); }
    #drawer .input, #drawer .run { font-size: 22px; }
    #drawer label { display: block; margin-top: 16px; font-size: 18px; }
    #drawer label, #drawer p { font-family: "FZ", sans-serif; }
    #drawer .input, #drawer .drawer-help {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    #drawer .drawer-help { font-size: 14px; margin: 6px 0 0; color: #ccc; }
  `;
    document.head.appendChild(style);
    const btn = document.createElement("button");
    btn.id = "menu-btn";
    btn.type = "button";
    btn.innerText = "☰";
    btn.setAttribute("aria-label", "詳細");
    const drawer = document.createElement("div");
    drawer.id = "drawer";
    drawer.innerHTML = `<p id="account-summary" class="account-summary">` + `${account.wins}勝 ${account.losses}敗</p>` + '<p class="drawer-link">' + '<a href="/battlelog.html" class="gold-link">バトルきろく</a></p>' + '<label>なまえ<input class="input" id="name" placeholder="なまえ" type="text"></label>' + '<label>エモート<input class="input" id="emoji" placeholder="エモート(4つを+区切り)" type="text"></label>' + '<p class="drawer-help">絵文字4つを+区切りで入力。対戦中にキー4・5・6・7で左から順に表示され、相手にも見えます（2秒間）。</p>' + '<label>カスタムコード <a href="/custom.html" target="_blank" class="gold-link">描く</a>' + '<input class="input" id="custom" placeholder="カスタムせいじん(<Skin1>+<Skin2>)" type="text"></label>' + '<p class="drawer-help">「描く」で開くcustom.htmlで16×16の絵を2枚描き、それぞれのコードを+で連結して貼ります（2枚がアニメーションします）。</p>' + (window.kakin ? '<button type="button" onclick="preview()" class="run mt16">カスタムせいじんのプレビュー</button>' : "");
    document.body.append(btn, drawer);
    btn.onclick = ()=>drawer.classList.toggle("open");
    document.addEventListener("click", (e)=>{
        if (drawer.classList.contains("open") && !drawer.contains(e.target) && e.target !== btn) {
            drawer.classList.remove("open");
        }
    });
    const name = document.getElementById("name");
    const emoji = document.getElementById("emoji");
    const custom = document.getElementById("custom");
    name.value = account.name;
    emoji.value = account.emotes.join("+");
    custom.value = account.customCode;
    const save = ()=>{
        account.name = name.value;
        const emotes = emoji.value.split("+").filter((e)=>e);
        if (emotes.length) account.emotes = emotes;
        account.customCode = custom.value;
        saveAccount(account);
    };
    [
        name,
        emoji,
        custom
    ].forEach((el)=>el.addEventListener("change", save));
}
function setupRunArea() {
    setupAccountDrawer();
    document.getElementById("run").innerHTML = '<input class="input mt10" id="id" placeholder="ルーム ID" type="text">' + '<button type="button" onclick="run()" class="run mt10">▶︎あそぶ</button>' + '<button type="button" onclick="runBot()" class="run mt10">🤖botとあそぶ</button>';
    const id = document.getElementById("id");
    id.value = url.searchParams.get("code") || account.roomCode;
    id.addEventListener("change", ()=>{
        account.roomCode = id.value;
        saveAccount(account);
    });
}
function skillSelect(i) {
    if (globalThis.dev) {
        for(let i = 1; i < document.getElementById("select").childNodes.length; i++){
            document.getElementById("select").childNodes[i].style.backgroundColor = "#000";
        }
        document.getElementById("select").childNodes[i + 1].style.backgroundColor = "#29B6F6";
        document.getElementById("skill-select0").innerHTML = "";
        skill_list.forEach((skill)=>{
            document.getElementById("skill-select0").innerHTML += `<option value="${skill.id}">${skill.id} ${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)}</option>`;
        });
        document.getElementById("skill-select1").innerHTML = "";
        skill_list.forEach((skill)=>{
            document.getElementById("skill-select1").innerHTML += `<option value="${skill.id}">${skill.id} ${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)}</option>`;
        });
        document.getElementById("skill-select2").innerHTML = "";
        skill_list.forEach((skill)=>{
            document.getElementById("skill-select2").innerHTML += `<option value="${skill.id}">${skill.id} ${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)}</option>`;
        });
        setupRunArea();
        return;
    }
    chara = i;
    const skills = chara_list[i];
    if (!skills.skill1.length) {
        skills.skill1 = chara_list[0].skill1;
    }
    if (!skills.skill2.length) {
        skills.skill2 = chara_list[0].skill2;
    }
    if (!skills.skill3.length) {
        skills.skill3 = chara_list[0].skill3;
    }
    for(let i = 1; i < document.getElementById("select").childNodes.length; i++){
        document.getElementById("select").childNodes[i].style.backgroundColor = "#000";
    }
    document.getElementById("select").childNodes[i + 1].style.backgroundColor = "#29B6F6";
    document.getElementById("skill-select0").innerHTML = "";
    skills.skill1.forEach((e)=>{
        const skill = skillById(e);
        document.getElementById("skill-select0").innerHTML += `<option value="${e}">${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)}</option>`;
    });
    document.getElementById("skill-select1").innerHTML = "";
    skills.skill2.forEach((e)=>{
        const skill = skillById(e);
        document.getElementById("skill-select1").innerHTML += `<option value="${e}">${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)}</option>`;
    });
    document.getElementById("skill-select2").innerHTML = "";
    skills.skill3.forEach((e)=>{
        const skill = skillById(e);
        document.getElementById("skill-select2").innerHTML += `<option value="${e}">${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)}</option>`;
    });
    setupRunArea();
    const saved = account.charaSkills[i];
    [
        0,
        1,
        2
    ].forEach((n)=>{
        const select = document.getElementById(`skill-select${n}`);
        if (saved && [
            ...select.options
        ].some((o)=>Number(o.value) === saved[n])) {
            select.value = String(saved[n]);
        }
        select.onchange = ()=>{
            account.charaSkills[i] = [
                0,
                1,
                2
            ].map((m)=>Number(document.getElementById(`skill-select${m}`).value));
            saveAccount(account);
        };
    });
    document.getElementById("desc").innerHTML = `<h1 class="center">${skills.name}</h1><h3 class="desc-text">${skills.desc}</h3>`;
}
function restart() {
    checkVer();
    bgm.src = bgm_home;
    bgm.currentTime = 0;
    bgm.play();
    document.getElementById("base").innerHTML = `<h1 class="center"><img src="/img/shiny_logo.gif" alt="" class="logo">
        </h1>
        <h1 class="heading">
            キャラをせんたく
        </h1>
        <div id="select">
        </div>
        <div id="desc"></div>
        <h1 class="heading">
            スキルをせんたく
        </h1>
        <div id="skill-select">
            <select id="skill-select0"></select><select id="skill-select1"></select><select id="skill-select2"></select>
        </div>
        <div id="run"></div>
        <div id="preview"></div>
        <p id="st"></p>
        <p id="ver">ver.${new Date(ver).toLocaleTimeString()} (${ver})</p>`;
    select();
}
function transportConfig() {
    const params = new URLSearchParams(location.search);
    const mode = params.get("transport") || globalThis.ST_TRANSPORT || "webrtc";
    const wsBase = params.get("ws") || globalThis.ST_WS_URL || undefined;
    let apiBase = params.get("api") || globalThis.ST_API_URL || "";
    if (!apiBase && wsBase) {
        apiBase = wsBase.replace(/^ws/, "http").replace(/\/ws$/, "");
    }
    return {
        mode: mode === "ws" ? "ws" : mode === "bot" ? "bot" : "webrtc",
        wsBase,
        apiBase: apiBase.replace(/\/$/, "")
    };
}
function runBot() {
    return run(true);
}
async function run(bot = false) {
    await checkVer();
    let code = "s" + document.getElementById("id").value;
    const rooms = bot ? {} : await fetch(`${transportConfig().apiBase}/rooms`).then((res)=>res.json()).catch(()=>({}));
    if (rooms[code] === "start") {
        alert("重複したコードです!");
        return;
    }
    if (code === "s") {
        for(const k in rooms){
            if (Object.hasOwnProperty.call(rooms, k)) {
                const e = rooms[k];
                if (e === "open" && k.substring(0, 1) === "o") {
                    code = k;
                    break;
                }
            }
        }
    }
    if (code === "s") {
        code = "o" + Math.floor(Math.random() * 0xffffff).toString(16);
    }
    const skill = [
        0,
        1,
        2
    ].map((n)=>Number(document.getElementById(`skill-select${n}`).value));
    account.name = document.getElementById("name")?.value ?? account.name;
    account.roomCode = document.getElementById("id").value;
    const emojiInput = document.getElementById("emoji");
    if (emojiInput?.value) {
        account.emotes = emojiInput.value.split(/[+,]/).filter((e)=>e);
    }
    const customInput = document.getElementById("custom");
    if (customInput) account.customCode = customInput.value;
    account.charaSkills[chara] = skill;
    saveAccount(account);
    start(chara, skill, code, bot);
}
async function preview() {
    document.getElementById("drawer")?.classList.remove("open");
    document.getElementById("preview").innerHTML = "";
    const custom = document.getElementById("custom") ? document.getElementById("custom").value.split("+") : [];
    if (custom.length !== 2) return;
    const img = [
        await pwToImgURL(custom[0]),
        await pwToImgURL(custom[1])
    ];
    const el = new Image();
    el.setAttribute("style", "width:40vw;height:40vw;border:solid;");
    el.src = img[0];
    document.getElementById("preview").appendChild(el);
    const el2 = new Image();
    el2.setAttribute("style", "width:40vw;height:40vw;border:solid;");
    el2.src = img[1];
    document.getElementById("preview").appendChild(el2);
}
async function start(i, skill, code, bot = false) {
    const custom = document.getElementById("custom") ? document.getElementById("custom").value.split("+") : [];
    const emojis = account.emotes.map((e)=>e.length === 2 || e.length === 1 ? e : "ｱﾎ");
    const base = document.getElementById("base");
    base.innerHTML = UI;
    const menuBtn = document.getElementById("menu-btn");
    if (menuBtn) menuBtn.style.display = "none";
    document.getElementById("drawer")?.classList.remove("open");
    setApp(new PIXI.Application());
    await app.init({
        background: "#000000",
        resizeTo: document.getElementById("shoot")
    });
    debug = new Game(i, skill, code, custom, emojis.length === 4 ? emojis : [
        "⭐️",
        "💦",
        "💢",
        "❤️"
    ], bot);
    globalThis.debugGame = debug;
}
function makeEmojiText() {
    const text = new PIXI.Text({
        text: "",
        style: {
            fontSize: 48,
            fill: 0xffffff
        }
    });
    text.anchor.set(0.5);
    return text;
}
class Game {
    emojis;
    start;
    socket_side;
    gs;
    codeHash;
    me;
    enemy;
    stars;
    statusTxt;
    base;
    on_box;
    on_p;
    box_rules;
    delete_box;
    result;
    enemyName;
    battleStartAt;
    botBattle;
    recorded;
    _update;
    _shrink;
    mouse;
    forrowMouse;
    skillcount;
    constructor(i = 0, skill = [
        0,
        0,
        0
    ], code = "play", custom = [], emojis = [
        "⭐️",
        "💦",
        "💢",
        "❤️"
    ], bot = false){
        this.emojis = emojis;
        this.codeHash = 0;
        this.delete_box = false;
        this.enemyName = "";
        this.battleStartAt = 0;
        this.botBattle = false;
        this.recorded = false;
        this.mouse = {
            x: 0
        };
        this.forrowMouse = false;
        this.skillcount = {
            1: 0,
            2: 0,
            0: 0
        };
        this.emojiuse = true;
        document.getElementById("base").style.backgroundColor = "#003";
        document.getElementById("shoot").appendChild(app.canvas);
        this.start = 0;
        this.socket_side = 0;
        this.gs = new GameSocket(this);
        const { mode, wsBase } = transportConfig();
        this.botBattle = bot || mode === "bot";
        const connect = (ps, box)=>{
            this.codeHash = box;
            ps.addEventListener("close", ()=>{
                if (this.result) {
                    this.status(this.result);
                    if (this.start != 2) this.stop();
                } else if (this.start != 2) {
                    this.stop();
                    this.status("かいせんがせつだんされました");
                }
            });
            this.gs.init(ps, box);
        };
        if (bot || mode === "bot") {
            const botChara = new URLSearchParams(location.search).get("botchara");
            connect(new BotSocket(this, {
                chara: botChara === null ? undefined : Number(botChara)
            }), Math.floor(Math.random() * 5));
        } else createGameSocket(`${wsBase || `${location.protocol.replace("http", "ws")}${location.host}/ws`}?${code}`, mode).then(([ps, box])=>connect(ps, box)).catch((e)=>{
            this.start = 2;
            this.delete_box = true;
            this.status(e && e.message === "room-full" ? "そのコードのへやはいっぱいです" : "あいてがたいしゅつしました");
            this.showRestart();
        });
        this.me = {
            w: 100,
            h: 100,
            cost: 0,
            cost_gage: document.getElementById("mcost"),
            cost_txt: document.getElementById("mcostxt"),
            emoji: makeEmojiText(),
            hit: ()=>{},
            ishit: (x, y, r = 35)=>{
                return (x <= this.me.st.position && x > this.me.st.position - r || x > this.me.st.position && x < this.me.st.position + r) && (y < this.me.st.y && y > this.me.st.y - r || y > this.me.st.y && y < this.me.st.y + r);
            },
            st: {
                position: 350,
                y: 860,
                d: 0,
                speed,
                alive: true,
                canShot: [
                    1,
                    1,
                    1
                ],
                p: 0,
                cost_speed: 0
            },
            structures: [],
            i,
            skill_gage: [
                document.getElementById("skill-m1"),
                document.getElementById("skill-m2"),
                document.getElementById("skill-m3")
            ],
            skill_gage_cost: [
                document.getElementById("skill-cost-m1"),
                document.getElementById("skill-cost-m2"),
                document.getElementById("skill-cost-m3")
            ],
            custom: custom,
            skill: [],
            skill_select: skill,
            canShot (i) {
                if (i === 0) {
                    return !!(this.st.canShot[i] && this.cost >= this.skill[i].cost * 100);
                } else if (i === 1) {
                    return !!(this.st.canShot[i] && this.cost >= this.skill[i].cost * 100 && this.st.p >= this.skill[i].p);
                } else if (i === 2) {
                    return !!(this.st.canShot[i] && this.cost >= this.skill[i].cost * 100 && this.st.p >= this.skill[1].p + this.skill[i].p);
                }
                return false;
            },
            skills: {}
        };
        load_skill(this.me);
        this.enemy = {
            w: 100,
            h: 100,
            cost: 0,
            cost_gage: document.getElementById("ecost"),
            cost_txt: document.getElementById("ecostxt"),
            emoji: makeEmojiText(),
            hit: ()=>{},
            ishit: (x, y, r = 35)=>{
                r += 10;
                let nx = 700 - this.enemy.st.position;
                let ny = 1000 - this.enemy.st.y;
                return (x < nx && x > nx - r || x > nx && x < nx + r) && (y < ny && y > ny - r || y > ny && y < ny + r);
            },
            st: {
                position: 350,
                y: 900,
                d: 0,
                speed,
                alive: true,
                canShot: [
                    1,
                    1,
                    1
                ],
                p: 0,
                cost_speed: 0
            },
            structures: [],
            i: 0,
            skill_gage: [
                document.getElementById("skill-e1"),
                document.getElementById("skill-e2"),
                document.getElementById("skill-e3")
            ],
            skill_gage_cost: [
                document.getElementById("skill-cost-e1"),
                document.getElementById("skill-cost-e2"),
                document.getElementById("skill-cost-e3")
            ],
            skill: [],
            custom: [],
            canShot (i) {
                if (i === 0) {
                    return !!(this.st.canShot[i] && this.cost >= this.skill[i].cost * 100);
                } else if (i === 1) {
                    return !!(this.st.canShot[i] && this.cost >= this.skill[i].cost * 100 && this.st.p >= this.skill[i].p);
                } else if (i === 2) {
                    return !!(this.st.canShot[i] && this.cost >= this.skill[i].cost * 100 && this.st.p >= this.skill[1].p + this.skill[i].p);
                }
                return false;
            },
            skills: {},
            skill_select: skill
        };
        this.stars = [
            "starfish",
            "rabbit",
            "octopus",
            "ghost",
            "mole",
            "whale",
            "frog",
            "slug",
            "sheep",
            "squid",
            "leo",
            "sagittarius",
            "pisces",
            "libra",
            "cl",
            "c",
            "m",
            "cr",
            "g",
            "ph",
            "ch",
            "sc",
            "kk",
            "b",
            "v",
            "ca",
            "aq",
            "pe",
            "q",
            "0"
        ];
        this.chara(i, custom);
        this.statusTxt = document.getElementById("status");
        this.status(bot || mode === "bot" ? "BOTとたいせんします" : `コード ${code.substring(1)} であいてをさがしています...`);
        this.cost(this.me);
        this.base = document.getElementById("base");
        this.on_box = [];
        this.on_p = [];
        this.box_rules = box_rules;
        this.load_box(0);
        tapEventEmitter.block = true;
    }
    status(txt = "", useRaw = false) {
        if (useRaw) {
            this.statusTxt.innerHTML = txt;
        } else {
            this.statusTxt.innerText = txt;
        }
    }
    async init() {
        this.battleStartAt = Date.now();
        this.showVs();
        this.delete_box = true;
        this.skillcount = {
            0: 0,
            1: 0,
            2: 0
        };
        this.on_box.forEach((e)=>{
            e.remove();
        });
        this.on_p.forEach((e)=>{
            e.remove();
        });
        this.on_box = [];
        this.on_p = [];
        p_skill(this.me);
        this.update();
        this.status();
        setTimeout(async ()=>{
            this.delete_box = false;
            this.cost(this.enemy);
            this.me.st.position = 350;
            this.me.st.p = 0;
            this.me.cost = 0;
            this.start = 1;
            this.load_box(this.codeHash);
            await this.chara_enemy();
            p_skill(this.enemy);
            bgm.src = bgm_battle;
            bgm.currentTime = 0;
            bgm.play();
        }, 1000);
        setTimeout(()=>{
            this._shrink = every(1000, ()=>{
                if (this.me.st.y > 550) this.me.st.y -= 2;
            });
        }, 60000);
    }
    async load_box(n) {
        const box_rules = this.box_rules[n % 5];
        for(let i = 0; i < box_rules.length; i++){
            const e = box_rules[i];
            for(let i = 0; i < 6; i++){
                await sleep(e[2] * 500);
                if (this.delete_box) {
                    return;
                }
            }
            if (this.socket_side) {
                this.on_box.push(new Box(e[0], e[1] * -1, 500 - e[3] * 2, this));
            } else {
                this.on_box.push(new Box(e[0], e[1], e[3] * 2 + 500, this));
            }
        }
    }
    cost(star) {
        star.cost = 0;
        star.st.cost_speed = cost_speed;
        star._cost?.();
        star._cost = every(10, ()=>{
            if (star.cost > 1000) {
                star.cost = 1000;
                return;
            }
            if (1) {
                star.cost += star.st.cost_speed;
            }
            star.cost_gage.style.width = star.cost / 10 + "vw";
            star.cost_txt.innerText = Math.floor(star.cost / 100) + "";
        });
    }
    checkSt(oldst) {
        const keys = [];
        for(const key in this.me.st){
            if (Object.prototype.hasOwnProperty.call(this.me.st, key)) {
                if (this.me.st[key] !== oldst[key]) {
                    keys.push(key);
                }
            }
        }
        return keys;
    }
    update() {
        let change = {
            ...this.me.st
        };
        this._update?.();
        this._update = every(100, ()=>{
            const diff = this.checkSt(change);
            if (diff.length && !(diff.length === 1 && diff[0] === "position")) {
                this.gs.st([
                    ...diff,
                    "position",
                    "d"
                ]);
                change = {
                    ...this.me.st
                };
            }
        });
        this.gs.set([
            "cost",
            "custom",
            "i",
            "skill_select"
        ]);
        this.gs.st([
            "alive",
            "canShot",
            "cost_speed",
            "d",
            "p",
            "position",
            "speed",
            "y"
        ]);
    }
    async chara(i = 0, custom = []) {
        this.me.i = i;
        this.me.custom = custom;
        app.canvas.onmousemove = (e)=>{
            this.mouse = {
                x: reparse((app.canvas.width - document.body.clientWidth) / 2 + e.clientX)
            };
            this.forrowMouse = true;
        };
        const textures = [
            await PIXI.Assets.load(`/img2/${this.stars[i]}2.png`),
            await PIXI.Assets.load(`/img2/${this.stars[i]}1.png`)
        ];
        this.me.textures = textures;
        if (custom.length == 2) {
            textures[0] = pwToStar(custom[0], 0xffffff, app);
            textures[1] = pwToStar(custom[1], 0xffffff, app);
        }
        textures[0].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        textures[1].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        const Star = new PIXI.Sprite(textures[1]);
        Star.tint = RGB_ME;
        this.me.star = Star;
        app.stage.addChild(Star);
        app.stage.addChild(this.me.emoji);
        let move = 0;
        this.me._anime?.();
        this.me._anime = every(1000, ()=>{
            this.me.star.texture = textures[move];
            move = Number(!move);
        });
        this.me._move?.();
        this.me._move = every(10, ()=>{
            if (this.me.canShot(0)) {
                this.me.skill_gage[0].style.backgroundColor = "#29B6F6";
            } else {
                this.me.skill_gage[0].style.backgroundColor = "#999";
            }
            if (this.me.canShot(1)) {
                this.me.skill_gage[1].style.backgroundColor = "#29B6F6";
            } else {
                this.me.skill_gage[1].style.backgroundColor = "#999";
            }
            if (this.me.canShot(2)) {
                this.me.skill_gage[2].style.backgroundColor = "#29B6F6";
            } else {
                this.me.skill_gage[2].style.backgroundColor = "#999";
            }
            if (this.me.st.position + this.me.st.d / 10 * this.me.st.speed > 50 && this.me.st.position + this.me.st.d / 10 * this.me.st.speed < 650) {
                this.me.st.position += this.me.st.d / 10 * this.me.st.speed;
            }
            if (this.forrowMouse) {
                const dir = this.me.mesmerized ? -1 : 1;
                if (Math.floor(this.mouse.x) > Math.floor(this.me.st.position)) {
                    this.me.st.d = dir;
                } else if (Math.floor(this.mouse.x) < Math.floor(this.me.st.position)) {
                    this.me.st.d = -dir;
                } else {
                    this.me.st.d = 0;
                }
            }
        });
        tapEventEmitter.on("move", (i)=>{
            switch(i){
                case 0:
                    this.me.st.d = this.me.mesmerized ? 1 : -1;
                    this.forrowMouse = false;
                    break;
                case 1:
                    this.me.st.d = this.me.mesmerized ? -1 : 1;
                    this.forrowMouse = false;
                    break;
                case 2:
                    this.me.st.d = 0;
                    this.forrowMouse = false;
                    break;
                case 3:
                    break;
            }
        });
        tapEventEmitter.on("skill", (i)=>this.skillBegin(this.me, i));
        function mesmerized(star) {
            return star.mesmerized ? -1 : 1;
        }
        onkeydown = (e)=>{
            switch(e.key){
                case "ArrowLeft":
                case "a":
                    this.me.st.d = -1 * mesmerized(this.me);
                    this.forrowMouse = false;
                    e.preventDefault();
                    break;
                case "ArrowRight":
                case "d":
                    this.me.st.d = 1 * mesmerized(this.me);
                    this.forrowMouse = false;
                    e.preventDefault();
                    break;
                case "ArrowDown":
                case "s":
                    this.me.st.d = 0;
                    this.forrowMouse = false;
                    e.preventDefault();
                    break;
                case "1":
                    this.skillBegin(this.me, 0);
                    break;
                case "2":
                    this.skillBegin(this.me, 1);
                    break;
                case "3":
                    this.skillBegin(this.me, 2);
                    break;
                case "4":
                    this.emojiBegin(this.me, this.emojis[0]);
                    break;
                case "5":
                    this.emojiBegin(this.me, this.emojis[1]);
                    break;
                case "6":
                    this.emojiBegin(this.me, this.emojis[2]);
                    break;
                case "7":
                    this.emojiBegin(this.me, this.emojis[3]);
                    break;
                default:
                    break;
            }
        };
        Star.anchor.set(0.5);
        Star.width = parse(100);
        Star.height = parse(100);
        Star.x = app.screen.width / 2;
        app.ticker.add((time)=>{
            Star.width = parse(this.me.w);
            Star.height = parse(this.me.h);
            Star.x = parse(this.me.st.position);
            Star.y = parse(this.me.st.y);
            this.me.emoji.x = Star.x;
            this.me.emoji.y = parse(this.me.st.y - 80);
            this.me.emoji.scale.set(parse(64 * 0.7) / 48);
        });
        this.me.hit = (s, by)=>{
            if (s == 1 && this.start == 1 && by && by.enemy == this.me) {
                const finishSkill = by.parent.define.name;
                this.botLogRecorder?.kill("player", by);
                this.finish("Lose...", finishSkill);
                this.gs.lose(finishSkill);
                this.stop();
                this.me._anime?.();
                this.me._move?.();
                Star.rotation = Math.PI / 2;
            } else if (s == 1 && this.start == 1 && by && by.star == this.me && by.parent.define.catchable) {
                if (this.me.cost + 100 >= 1000) {
                    this.me.cost = 1000;
                    this.gs.set([
                        "cost"
                    ]);
                } else {
                    this.me.cost += 100;
                    this.gs.set([
                        "cost"
                    ]);
                }
            } else if (s == 2) {
                this.me.st.p += 1;
                this.me.st.speed += 0.3;
                p_skill(this.me);
            }
        };
    }
    emojiuse;
    emojiBegin(star, emoji) {
        emoji = [
            ...emoji
        ].slice(0, 2).join("");
        if (star == this.me && this.start) {
            if (!this.emojiuse) return;
            this.emojiuse = false;
            this.me.emoji.text = emoji;
            setTimeout(()=>{
                this.me.emoji.text = "";
                this.emojiuse = true;
            }, 2000);
            this.gs.send({
                emoji
            });
        } else if (star == this.enemy) {
            this.enemy.emoji.text = emoji;
            setTimeout(()=>{
                this.enemy.emoji.text = "";
            }, 2000);
        }
    }
    skillBegin(star, n, on, extra = {}) {
        if (star == this.me && star.canShot(n)) {
            this.skillcount[n]++;
            on = Date.now() + network_delay;
            let cost = 0;
            if (star.skill[n].X) {
                cost = Math.floor(star.cost / 100);
                star.cost -= cost * 100;
            } else {
                star.cost -= star.skill[n].cost * 100;
            }
            star.st.canShot[n] = 0;
            setTimeout(()=>{
                star.st.canShot[n] = 1;
            }, skill_delay);
            setTimeout(()=>{
                star.skills[on] = new Skill(star, RGB_ME, star.skill[n], on, this, {
                    ...extra,
                    cost,
                    count: this.skillcount[n],
                    y: star.st.y
                });
                star.structures.forEach((e)=>e?.onParentSkill(star.skills[on]));
            }, 100);
            if (this.start) {
                this.gs.send({
                    skillBegin: {
                        target: n,
                        extra: {
                            ...extra,
                            cost,
                            count: this.skillcount[n],
                            y: star.st.y
                        },
                        on
                    },
                    set: {
                        cost: this.me.cost
                    }
                });
            }
            let wait = 0;
            star.skill[n].shots.forEach((e)=>{
                if ((e.delay || 0) > wait) {
                    wait = e.delay || 0;
                }
            });
            if (wait) {
                this.me.st.cost_speed = 0;
                this.me.w = 110;
                this.me.h = 110;
                setTimeout(()=>{
                    this.me.st.cost_speed = cost_speed;
                    this.me.w = 100;
                    this.me.h = 100;
                }, wait + 100);
            }
        } else if (star == this.enemy && on) {
            const late = on - Date.now() > 0 ? on - Date.now() : 0;
            setTimeout(()=>{
                star.skills[on] = new Skill(star, RGB_ENEMY, star.skill[n], on, this, extra);
            }, late);
            let wait = 0;
            star.skill[n].shots.forEach((e)=>{
                if ((e.delay || 0) > wait) {
                    wait = e.delay || 0;
                }
            });
            if (wait) {
                this.enemy.st.cost_speed = 0;
                this.enemy.w = 110;
                this.enemy.h = 110;
                setTimeout(()=>{
                    this.enemy.st.cost_speed = cost_speed;
                    this.enemy.w = 100;
                    this.enemy.h = 100;
                }, wait + late);
            }
        }
    }
    structSkillBegin(from, n, on, extra = {}) {
        if (from.isme) {
            from.skillcount++;
            on = Date.now() + network_delay;
            setTimeout(()=>{
                from.parent.skills[on] = new Skill(from.parent, RGB_ME, skillById(n), on, this, {
                    ...extra,
                    count: from.skillcount,
                    y: from.parent.st.y
                }, [
                    from.x,
                    from.y
                ]);
            }, 100);
            if (this.start) {
                this.gs.send({
                    skillstruct: {
                        skillid: n,
                        extra: {
                            ...extra,
                            count: from.skillcount,
                            y: from.parent.st.y
                        },
                        on,
                        id: from.id
                    },
                    set: {
                        cost: this.me.cost
                    }
                });
            }
        } else if (from.parent === this.enemy && on) {
            const late = on - Date.now() > 0 ? on - Date.now() : 0;
            setTimeout(()=>{
                from.parent.skills[on] = new Skill(from.parent, RGB_ENEMY, skillById(n), on, this, extra, [
                    from.x,
                    from.y
                ]);
            }, late);
        }
    }
    setStruct(star, type, x, extra, id, on) {
        if (this.start === 2) return;
        if (star == this.me) {
            x ??= star.st.position;
            on = Date.now() + 200;
            id = star.structures.length;
            if (this.start) {
                this.gs.send({
                    struct: {
                        type,
                        x,
                        id,
                        on,
                        extra
                    }
                });
            }
            const structId = id;
            const structX = x;
            star.structures[structId] = undefined;
            setTimeout(()=>{
                star.structures[structId] = new Structure(structs[type], structId, this.me, this.enemy, this, structX, extra);
            }, on - Date.now());
        } else if (on && x) {
            const late = on - Date.now() > 0 ? on - Date.now() : 0;
            setTimeout(()=>{
                this.enemy.structures[id] = new Structure(structs[type], id, this.enemy, this.me, this, x, extra);
            }, late);
        }
    }
    async chara_enemy() {
        const textures = [];
        if (this.enemy.custom.length == 2) {
            textures[0] = pwToStar(this.enemy.custom[0], 0xffffff, app);
            textures[1] = pwToStar(this.enemy.custom[1], 0xffffff, app);
        } else {
            textures[0] = await PIXI.Assets.load(`/img2/${this.stars[this.enemy.i]}2.png`);
            textures[1] = await PIXI.Assets.load(`/img2/${this.stars[this.enemy.i]}1.png`);
        }
        textures[0].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        textures[1].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        const Star = new PIXI.Sprite(textures[1]);
        Star.tint = RGB_ENEMY;
        this.enemy.star = Star;
        app.stage.addChild(Star);
        app.stage.addChild(this.enemy.emoji);
        let move = 0;
        this.enemy._anime?.();
        this.enemy._anime = every(1000, ()=>{
            this.enemy.star.texture = textures[move];
            move = Number(!move);
        });
        this.enemy._move?.();
        this.enemy._move = every(10, ()=>{
            if (this.enemy.st.position + this.enemy.st.d / 10 * this.enemy.st.speed > 50 && this.enemy.st.position + this.enemy.st.d / 10 * this.enemy.st.speed < 650) {
                this.enemy.st.position += this.enemy.st.d * this.enemy.st.speed / 10;
            }
            if (this.enemy.canShot(0)) {
                this.enemy.skill_gage[0].style.backgroundColor = "#EF5350";
            } else {
                this.enemy.skill_gage[0].style.backgroundColor = "#999";
            }
            if (this.enemy.canShot(1)) {
                this.enemy.skill_gage[1].style.backgroundColor = "#EF5350";
            } else {
                this.enemy.skill_gage[1].style.backgroundColor = "#999";
            }
            if (this.enemy.canShot(2)) {
                this.enemy.skill_gage[2].style.backgroundColor = "#EF5350";
            } else {
                this.enemy.skill_gage[2].style.backgroundColor = "#999";
            }
        });
        Star.anchor.set(0.5);
        Star.width = parse(100);
        Star.height = parse(100);
        Star.rotation = Math.PI;
        Star.x = app.screen.width / 2;
        app.ticker.add((time)=>{
            Star.width = parse(this.enemy.w);
            Star.height = parse(this.enemy.h);
            Star.x = parse(700 - this.enemy.st.position);
            Star.y = parse(1000 - this.enemy.st.y);
            this.enemy.emoji.x = Star.x;
            this.enemy.emoji.y = parse(1000 - this.enemy.st.y + 80);
            this.enemy.emoji.scale.set(parse(64 * 0.7) / 48);
        });
    }
    showRestart() {
        if (document.getElementById("restart-btn")) return;
        const btn = document.createElement("button");
        btn.id = "restart-btn";
        btn.type = "button";
        btn.className = "run";
        btn.innerText = "▶︎さいせん（キャラせんたくへ）";
        btn.onclick = ()=>restart();
        this.base.appendChild(btn);
    }
    finish(result, finishSkill) {
        if (this.result) return;
        this.result = result;
        this.status(result);
        if (!this.recorded && this.battleStartAt && !this.botBattle) {
            this.recorded = true;
            recordBattle(account, {
                date: Date.now(),
                result: result === "WIN!" ? "win" : "lose",
                myName: account.name || "プレイヤー1",
                enemyName: this.enemyName || "プレイヤー2",
                myChara: this.me.i,
                enemyChara: this.enemy.i,
                myCustom: this.me.custom.length === 2 ? this.me.custom[0] : undefined,
                enemyCustom: this.enemy.custom.length === 2 ? this.enemy.custom[0] : undefined,
                finishSkill,
                durationSec: Math.round((Date.now() - this.battleStartAt) / 1000)
            });
        }
    }
    myName() {
        return account.name || "プレイヤー1";
    }
    showVs() {
        const vs = document.getElementById("vs");
        if (!vs) return;
        document.getElementById("vs-me").innerText = account.name || "プレイヤー1";
        document.getElementById("vs-enemy").innerText = this.enemyName || "プレイヤー2";
        vs.style.display = "block";
        setTimeout(()=>{
            vs.style.display = "none";
        }, 2500);
    }
    stop(i = 0) {
        try {
            const socket = this.gs._socket;
            if (this.result) {
                setTimeout(()=>socket.close(), 500);
            } else {
                socket.close();
            }
        } catch  {}
        this.start = 2;
        this.delete_box = true;
        try {
            this.on_box.forEach((e)=>{
                e.remove();
            });
            this.on_p.forEach((e)=>{
                e.remove();
            });
        } catch  {}
        this.on_box = [];
        this.on_p = [];
        onkeydown = null;
        this._update?.();
        this._shrink?.();
        for (const star of [
            this.me,
            this.enemy
        ]){
            star._move?.();
            star._cost?.();
            star._anime?.();
            star.structures.forEach((e)=>e?.remove());
            Object.values(star.skills).forEach((e)=>e.remove());
        }
        bgm.pause();
        setTimeout(()=>{
            for(let i = document.getElementsByClassName("g").length - 1; i > 0; i--){
                const element = document.getElementsByClassName("g")[i];
                this.base.removeChild(element);
            }
            this.base.removeChild(document.getElementById("shoot"));
            this.base.removeChild(document.getElementById("mcost"));
            this.base.removeChild(document.getElementById("ecost"));
            this.base.removeChild(document.getElementById("mcostxt"));
            this.base.removeChild(document.getElementById("ecostxt"));
            this.base.style.backgroundColor = "#000";
            postMessage("end");
            this.showRestart();
            tapEventEmitter.block = false;
            tapEventEmitter.clear();
        }, 3000);
    }
    get a() {
        this.me.cost = 1000;
        return 0;
    }
}
function pwToStar(pw, color, app = Dapp) {
    const map = p2m(pw);
    const Star = new PIXI.Graphics();
    map.forEach((e, j)=>{
        e.forEach((f, i)=>{
            if (f === 1) {
                Star.beginFill(color);
                Star.drawRect(i * 100, j * 100, 100, 100);
                Star.endFill();
            } else {
                Star.beginFill(color);
                Star.drawRect(i * 100, j * 100, 100, 0);
                Star.drawRect(i * 100, (j + 1) * 100, 100, 0);
                Star.endFill();
            }
        });
    });
    return app.renderer.generateTexture(Star);
}
async function pwToImgURL(pw) {
    const texture = pwToStar(pw, 0xffda60);
    const sprite = new PIXI.Sprite(texture);
    const blob = await new Promise((resolve, reject)=>{
        Dapp.renderer.extract.canvas(sprite).toBlob(function(b) {
            b ? resolve(URL.createObjectURL(b)) : reject();
        }, "image/png");
    });
    return blob;
}
(async ()=>{
    const pstar = await PIXI.Assets.load(`/img/p.png`);
    setPstar(pstar);
    pstar.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
    setPbox([
        await PIXI.Assets.load(`/img/1b.png`),
        await PIXI.Assets.load(`/img/2b.png`),
        await PIXI.Assets.load(`/img/3b.png`),
        await PIXI.Assets.load(`/img/4b.png`)
    ]);
    setTextureSet({
        P: pstar,
        BOX: await PIXI.Assets.load(`/img/2048.png`),
        Star: await PIXI.Assets.load(`/img2/starfish1.png`),
        Fe: await PIXI.Assets.load(`/img/Fe.png`),
        Bomb: await PIXI.Assets.load(`/img/bomb.png`),
        kayaku: await PIXI.Assets.load(`/img/kayaku.png`),
        Monomane: await PIXI.Assets.load(`/img/monomane.png`),
        henka1: await PIXI.Assets.load(`/img/henka1.png`),
        henka2: await PIXI.Assets.load(`/img/henka2.png`),
        henka3: await PIXI.Assets.load(`/img/henka3.png`),
        henka4: await PIXI.Assets.load(`/img/henka4.png`),
        henka5: await PIXI.Assets.load(`/img/henka5.png`),
        henka6: await PIXI.Assets.load(`/img/henka6.png`),
        kakasi: await PIXI.Assets.load(`/img2/kk2.png`),
        senaka: await PIXI.Assets.load(`/img/senaka.png`),
        capy: await PIXI.Assets.load(`/img2/c2.png`),
        huryo: await PIXI.Assets.load(`/img/cps.png`),
        bomb2: await PIXI.Assets.load(`/img/bomb2.png`),
        scape: await PIXI.Assets.load(`/img2/ca1.png`),
        dark: await PIXI.Assets.load(`/img2/bf1.png`),
        egg1: await PIXI.Assets.load(`/img/egg.png`),
        egg2: await PIXI.Assets.load(`/img/egg2.png`),
        ghbomb: await PIXI.Assets.load(`/img/ghbomb.png`),
        rabboy: await PIXI.Assets.load(`/img2/rabbit1.png`),
        ghoboy: await PIXI.Assets.load(`/img2/ghost1.png`),
        molboy: await PIXI.Assets.load(`/img2/mole1.png`),
        whabody: await PIXI.Assets.load(`/img2/whale1.png`),
        slubody: await PIXI.Assets.load(`/img2/slug1.png`),
        leobody: await PIXI.Assets.load(`/img2/leo1.png`),
        phabody: await PIXI.Assets.load(`/img2/ph1.png`),
        babysheep: await PIXI.Assets.load(`/img2/sheep1.png`)
    });
    bgm_battle = URL.createObjectURL(await (await fetch("./8bit_mission.m4a")).blob());
    bgm_home = URL.createObjectURL(await (await fetch("./home.m4a")).blob());
    bgm.src = bgm_home;
})();
Object.assign(globalThis, {
    skillSelect,
    run,
    runBot,
    preview
});
export { box_rules as box_rules };
export { skillSelect as skillSelect };
export { runBot as runBot };
export { run as run };
export { preview as preview };
export { Game as Game };

var base64 = {
    table: [
		'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
		'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
		'0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '/'
	],
    table2: {
        A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7, I: 8, J: 9, K: 10, L: 11, M: 12, N: 13, O: 14, P: 15, Q: 16, R: 17, S: 18, T: 19, U: 20, V: 21, W: 22, X: 23, Y: 24, Z: 25,
        a: 26, b: 27, c: 28, d: 29, e: 30, f: 31, g: 32, h: 33, i: 34, j: 35, k: 36, l: 37, m: 38, n: 39, o: 40, p: 41, q: 42, r: 43, s: 44, t: 45, u: 46, v: 47, w: 48, x: 49, y: 50, z: 51,
        0: 52, 1: 53, 2: 54, 3: 55, 4: 56, 5: 57, 6: 58, 7: 59, 8: 60, 9: 61, '+': 62, '/': 63
    },
    toByte: function (v, l) {
        l = l == null ? 8 : l;
        return l > v.length ? (1 << (l - v.length)).toString(2).substr(1) + v : v;
    },
    stringToBits: function (val) {
        var bin = "";
        for (var i = 0; i < val.length; i++) {
            bin += this.toByte(val.charCodeAt(i).toString(2));
        }
        bin += bin.length % 6 == 0 ? "" : (1 << (6 - bin.length % 6)).toString(2).substr(1);
        return bin;
    },
    arrayToString: function (arr) {
        var array = this.convertToArray(arr);
        var result = "";
        for (var i = 0; i < array.length; i++)
            result += String.fromCharCode(array[i]);
        return result;
    },
    convertToArray: function (arr) {
        var result = [];
        for (var i = 0; i < arr.length; i++) {
            if (typeof (arr[i]) == "number") {
                result.push(arr[i]);
            } else {
                var a = this.convertToArray(arr[i]);
                for (var j = 0; j < a.length; j++)
                    result.push(a[j]);
            }
        }
        return result;
    },
    arrayToBits: function (arr) {
        var bin = "";
        var array = this.convertToArray(arr);
        for (var i = 0; i < array.length; i++) {
            bin += this.toByte(array[i].toString(2));
        }
        bin += bin.length % 6 == 0 ? "" : (1 << (6 - bin.length % 6)).toString(2).substr(1);
        return bin;
    },
    b64ToBits: function (val) {
        var bin = "";
        for (var i = 0; i < val.length; i++) {
            if (val.charAt(i) != '=') {
                bin += this.toByte(parseInt(this.table2[val.charAt(i)]).toString(2), 6);
            } else {
                bin += this.toByte("", 6);
            }
        }
        if (bin.length % 8 != 0)
            throw { message: "not base64" };
        return bin;
    },
    encode: function (val) {
        var bin = this.stringToBits(val);
        var result = "";
        for (var i = 0; i < bin.length; i += 6)
            result += this.table[parseInt(bin.substr(i, 6), 2)];
        while (result.length % 4 != 0)
            result += '=';
        return result;
    },
    encodeArray: function (arr) {
        var bin = this.arrayToBits(arr);
        var result = "";
        for (var i = 0; i < bin.length; i += 6)
            result += this.table[parseInt(bin.substr(i, 6), 2)];
        while (result.length % 4 != 0)
            result += '=';
        return result;
    },
    decode: function (val) {
        var bin = this.b64ToBits(val);
        var result = "";
        for (var i = 0; i < bin.length; i += 8)
            //if (parseInt(bin.substr(i, 8), 2) > 0)
            result += String.fromCharCode(parseInt(bin.substr(i, 8), 2));
        return result;
    },
    decodeAsArray: function (val) {
        var bin = this.b64ToBits(val);
        console.log(bin);
        var result = [];
        for (var i = 0; i < bin.length; i += 8)
            result.push(parseInt(bin.substr(i, 8), 2));
        return result;
    }
}

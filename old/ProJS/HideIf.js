HideIf = {
    list: {},
    Add: function (name, arg0, arg1, hideWhenEmpty) {
        if (arg1 == undefined) {
            arg1 = arg0;
            arg0 = name;
            name = "Offline";
            hideWhenEmpty = true;
        }
        if (this.list[name] === undefined)
            this.list[name] = [hideWhenEmpty, []];
        this.list[name][1].push(new this.item(arg0, arg1));
        if (name == "Online") {
            var el = document.getElementById(arg1);
            el.HIName = name;
            el.onchange = function () {
                HideIf.Changed(this.HIName);
            }
        }
    },
    item: function (arg0, arg1) {
        this.a = arg0;
        this.b = arg1;
    },
    Changed: function (name) {
        for (var i in this.list[name][1]) {
            var isEmpty = this.IsEmpty(name, i);
            var display = "none";
            if ((isEmpty && !this.list[name][0]) || (!isEmpty && this.list[name][0]))
                display = "";
            for (var a in this.list[name][1][i].a) {
                try {
                    document.getElementById(this.list[name][1][i].a[a]).style.display = display;
                } catch (e) { }
            }
        }
    },
    Hide: function (name) {
        if (this.list[name] == undefined) return;
        for (var i in this.list[name][1]) {
            if (this.IsEmpty(name, i)) {
                for (var a in this.list[name][1][i].a) {
                    try {
                        document.getElementById(this.list[name][1][i].a[a]).style.display = "none";
                    } catch (e) { }
                }
            }
        }
    },
    IsEmpty: function (name, i) {
        var isEmpty = true;
        for (var b in this.list[name][1][i].b) {
            try {
                var tempItem = document.getElementById(this.list[name][1][i].b[b]);
                if (tempItem.tagName.toLowerCase() == "input" && tempItem.type.toLowerCase() == "text" && tempItem.value != "") {
                    isEmpty = false;
                    break;
                } else if (tempItem.tagName.toLowerCase() == "textarea" && $(tempItem).val() != "") {
                    isEmpty = false;
                    break;
                }
            } catch (e) { }
        }
        return isEmpty;
    }
}; 
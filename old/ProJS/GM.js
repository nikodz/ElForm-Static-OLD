function skipSaveBeforePrint() {
    if (!EhrSent) { return false; }

    //
    // if (Place == 'PLACE_TO_SKIP_SAVE_BEFORE_PRINT') { return true; }
    //

    return false;
}

function getId(id) { return document.getElementById(id); }
function getFromTag(tagName) { return documen.getElementsByTagName(tagName); }

function fitToContent(id, maxHeight) {
    maxHeight = maxHeight || 700;
    var text = id && id.style ? id : document.getElementById(id);
    if (!text) return;
    var scroll = {};
    scroll.x = document.body.scrollLeft | document.documentElement.scrollLeft;
    scroll.y = document.body.scrollTop | document.documentElement.scrollTop;
    text.style.height = "36px";
    var adjustedHeight = text.clientHeight;
    /*if ( !maxHeight || maxHeight > adjustedHeight )
    {*/
    adjustedHeight = Math.max(text.scrollHeight, adjustedHeight);
    if (maxHeight)
        adjustedHeight = Math.min(maxHeight, adjustedHeight);
    if (adjustedHeight > text.clientHeight)
        text.style.height = adjustedHeight + "px";
    //}
    window.scrollTo(scroll.x, scroll.y);
}

function ImagesInit() {
    for (var i in UploadedImages) {
        try {
            document.getElementById(i).src = getUrl(UploadedImages[i]);
        }
        catch (e) { }
    }
    var images = document.getElementsByTagName("img");
    for (var i = 0; i < images.length; i++) {
        if (images[i].name != "signature"
            && images[i].outerHTML.toLowerCase().indexOf('save') > -1
            && images[i].outerHTML.toLowerCase().indexOf('autosave') == -1
            && typeof images[i].id != "undefined") {
            images[i].ondblclick = function () {
                // if (confirm("გსურთ სურათის ატვირთვა?"))
                var imgUploadWindow = window.open(getUrl("UploadImage.aspx?Id=" + IdentifyName + "&FieldId=" + this.id));
                imgUploadWindow.onmessage = function (e) {
                    if (e && e.data && e.data.imageSource) {
                        this.src = e.data.imageSource;
                    }
                };
            }
        }
    }
}


function TopCenterCord() {
    return {
        left: $(document.body).width() / 2,
        top: $(document).scrollTop() + 5
    };
}

//function Cord(e) {
//    var posx = 0;
//    var posy = 0;
//    if (!e) var e = window.event;
//    if (e.pageX || e.pageY) { posx = e.pageX; posy = e.pageY; }
//    else if (e.clientX || e.clientY) {
//        posx = e.clientX + document.body.scrollLeft + document.documentElement.scrollLeft;
//        posy = e.clientY + document.body.scrollTop + document.documentElement.scrollTop;
//    }
//    return [posx, posy];
//}

function CreateElement(tag, attr, style) {
    var b = document.createElement(tag);
    for (var at in attr)
        b[at] = attr[at];
    for (var at in style)
        b.style[at] = style[at];
    return b;
}

function button(attr, style) {
    var b = document.createElement("input");
    for (var at in attr)
        b[at] = attr[at];
    for (var at in style)
        b.style[at] = style[at];
    return b;
}

function ableToSave() {
    return !(
        (ownerUser > 0 && UserId != ownerUser && Trusted < 2) || (!nosave || nosave != "0")
    );
}

function OpenMenu() {
    CloseMenuDivs();

    if (LoadAndPrint || load.isLoading || window.NoAction || LogId > 0) {
        return false;
    }

    var Div = document.createElement("div");
    Div.id = "ContextMenuId";
    Div.style.position = "absolute";
    var cord = TopCenterCord();
    Div.style.left = Math.max(0, cord.left - 60) + "px";
    Div.style.top = cord.top + "px";
    Div.style.backgroundColor = "#aaaaaa";
    Div.align = "center";
    Div.className = 'unprintable';
    document.body.appendChild(Div);

    var ButtonStyle = { width: "120px", height: "50px", verticalAlign: "top", whiteSpace: "normal", textDecoration: "none" };
    var Buttons = [];
    // 0-2
    Buttons.push(button({ id: "MenuSaveButton", type: "button", value: "დამახსოვრება", fromPrint: false, onclick: Save_Click }, ButtonStyle));
    Buttons.push(button({ id: "MenuSaveNExitButton", type: "button", value: "დამახსოვრება და გამოსვლა", onclick: SaveNExit_Click }, ButtonStyle));
    Buttons.push(document.createElement("br"));

    var disableSave = !ableToSave();
    if (window.FormNoSave || disableSave) {
        Buttons[0].disabled = true;
        Buttons[1].disabled = true;
    }

    // 3-5
    if (!window.FormNoSave) {
        Buttons.push(button({ id: "MenuGetTempsButton", type: "button", value: "შაბლონები", onclick: templatesList }, ButtonStyle));
        Buttons.push(button({ id: "MenuSaveTempButton", type: "button", value: "შაბლონის შექმნა", onclick: saveTemplate }, ButtonStyle));
        Buttons.push(document.createElement("br"));
    }
    // 6-8
    Buttons.push(button({ id: "MenuHistoryButton", type: "button", value: "ისტორია", onclick: Historyes }, ButtonStyle));
    Buttons.push(button(
        {
            id: "MenuSettingsButton", type: "button", value: "პარამეტრები",
            Cord: [Math.max(0, cord.left - 40) + "px", cord.top + "px"],
            onclick: Settings
        }, ButtonStyle));
    Buttons.push(document.createElement("br"));

    var disableConfirm = (ownerUser <= 0 || UserId == ownerUser || Trusted > 0)
        && ConfirmStatus == 1 || (!nosave || nosave != "0");
    var noPrintForm = $('.no-print-form').length > 0;
    if (ownerUser <= 0 || UserId == ownerUser || Trusted > 0) {
        var ConfirmDisabled = ConfirmStatus == 1 || (!nosave || nosave != "0");
        if (ownerUser <= 0 || Trusted > 0) {
            //var ConfirmDisabled = false;
            var BlockPrintDisabled = false;
        } else if (ConfirmStatus == 0 || ConfirmStatus == 2) {
            //var ConfirmDisabled = false;
            var BlockPrintDisabled = true;
        } else {
            //var ConfirmDisabled = true;
            var BlockPrintDisabled = false;
        }
        // 9-11
        Buttons.push(button(
            {
                id: "MenuConfirmButton", type: "button", disabled: ConfirmDisabled,
                value: "დადასტურება", onclick: ConfirmForm
            }, ButtonStyle));
        if ($("textarea").css("font-size")) {
            /*Buttons.push(button(
                { id: "MenuBlockPrintButton", type: "button", disabled: BlockPrintDisabled,
                    value: "BlockPrint", onclick: BlockPrint
                }, ButtonStyle));
            // Hide BlockPrint Button
            Buttons[Buttons.length - 1].style.visibility = "hidden";*/
            Buttons.push(button(
                {
                    id: "MenuBlockPrintButton", value: /^(\d+).*$/.exec($("textarea").css("font-size"))[1], onchange: function () {
                        if (/^\d{1,2}$/.exec(this.value) == null) {
                            this.value = 14;
                        }
                        $("textarea").css("font-size", this.value + "px");
                        $("input[type=text]").css("font-size", this.value + "px");
                    }
                }, { width: "120px", height: "30px", verticalAlign: "top", whiteSpace: "normal", textDecoration: "none" }));
        } else {
            Buttons.push(button({ type: "button", value: "" }, ButtonStyle));
            Buttons[Buttons.length - 1].style.visibility = "hidden";
        }
        Buttons.push(document.createElement("br"));

        // 12-13
        if (!noPrint && !noPrintForm) {
            Buttons.push(button(
                {
                    id: "MenuConfirmPrintButton", type: "button", disabled: ConfirmDisabled,
                    value: "დადასტურება და ბეჭდვა", onclick: ConfirmPrintForm
                }, ButtonStyle));
            if (showOnlyPrintButton) {
                Buttons.push(button(
                    {
                        id: "MenuSaveAndPopupPrintButton", type: "button", disabled: ConfirmStatus != 1 && DisablePrintForNotConfirmed,
                        value: "მხოლოდ ბეჭდვა", onclick: saveAndPopupPrintClick
                    }, ButtonStyle));
            } else {
                Buttons.push(button({ type: "button", value: "" }, ButtonStyle));
                Buttons[Buttons.length - 1].style.visibility = "hidden";
            }
            Buttons.push(document.createElement("br"));
        }
    }
    // 14-15
    Buttons.push(button({ id: "MenuPrintButton", type: "button", value: "ბეჭდვა", onclick: printClick, disabled: noPrint || !allowPrint || (ConfirmStatus != 1 && DisablePrintForNotConfirmed) }, ButtonStyle));
    Buttons.push(button({ id: "GnscButton", type: "button", value: "Screening", onclick: gnscClick }, ButtonStyle));
    if (!GnscPage) Buttons[Buttons.length - 1].style.visibility = "hidden";
    //if (ConfirmStatus == 0) Buttons[Buttons.length - 1].disabled = true;

    var formNoPrint = $(".only-owner-print").length > 0 && ownerUser != UserId;

    if ((ownerUser > 0 && UserId != ownerUser && Trusted < 2 && ConfirmStatus != 1) || formNoPrint || noPrintForm)
        Buttons[Buttons.length - 2].disabled = true;

    Buttons.push(document.createElement("br"));

    // 18-19
    if (!window.FormNoSave) {
        Buttons.push(button({ type: "button", value: "შენახვა მეხსიერებაში", onclick: function () { CloseMenuDivs(); CopyFields(); } }, ButtonStyle));
        Buttons.push(button({ type: "button", value: "აღდგენა მეხსიერებიდან", onclick: function () { CloseMenuDivs(); PastFields(); } }, ButtonStyle));
        Buttons[Buttons.length - 1].disabled = ConfirmStatus > 0;
        Buttons.push(document.createElement("br"));
    }

    // 16-17
    //Buttons.push(button({ type: "button", value: "შეკვეთა", onclick: function () { load.blockScope(function () { Save(status, function () { sendConfirmFormFields(function () { CloseMenuDivs(); }); }); }); } }, ButtonStyle));
    //Buttons.push(button({ type: "button", value: "" }, ButtonStyle));
    //Buttons[Buttons.length - 1].style.visibility = "hidden";

    // Buttons.push(document.createElement("br"));
    // 18-19
    Buttons.push(button({ type: "button", value: "კვ.განახლება", onclick: function () { CloseMenuDivs(); UpdateFieldsManagement(); } }, ButtonStyle));
    if (ConfirmStatus !== 0) {
        Buttons[Buttons.length - 1].style.visibility = "hidden";
    }
    Buttons.push(button({ type: "button", value: "" }, ButtonStyle));
    Buttons[Buttons.length - 1].style.visibility = "hidden";

    if (Buttons[Buttons.length - 1].style.visibility === "hidden"
        && Buttons[Buttons.length - 2].style.visibility === "hidden") {
        Buttons.pop();
        Buttons.pop();
        Buttons.pop();
    }

    Buttons.push(document.createElement("br"));
    // 20-21
    if (ResearchCode) {
        Buttons.push(button({
            type: "button", value: "EHR რედაქტირება", onclick: function () {
                CloseMenuDivs();
                var url = baseUrl;
                if (url[url.length - 1] != "/") {
                    url += "/";
                }
                window.open(url + "MohEhr/PrepareResearchReplace?code=" + ResearchCode, "", "width=800,height=" + (screen.height - 100));
            }
        }, ButtonStyle));
        if (!DisableEhrFields || !baseUrl || !ResearchCode || ResearchCode <= 0) {
            Buttons[Buttons.length - 1].style.visibility = "hidden";
        }
    } else if ($('[moh-ehr], [moh-ehr-episode], [moh-ehr-labtest]').length > 0) {
        Buttons.push(button({
            type: "button", value: "EHR რედაქტირება", onclick: function () {
                CloseMenuDivs();
                var url = baseUrl;
                if (url[url.length - 1] != "/") {
                    url += "/";
                }
                window.open(url + "MohEhr/PrepareHistoryReplace?historyCode=" + HistoryCode + "&diagnosisNumber=" + DiaN, "", "width=800,height=" + (screen.height - 100));
            }
        }, ButtonStyle));
        if (!DisableEhrFields || !baseUrl || !HistoryCode || HistoryCode <= 0) {
            Buttons[Buttons.length - 1].style.visibility = "hidden";
        }
    }
    Buttons.push(button({ type: "button", value: "EHR ისტ.", onclick: downloadEhrHistory }, ButtonStyle));
    if ($("[moh-ehr], [moh-ehr-episode]").length === 0) {
        Buttons[Buttons.length - 1].style.visibility = "hidden";
    }

    if (Buttons[Buttons.length - 1].style.visibility === "hidden"
        && Buttons[Buttons.length - 2].style.visibility === "hidden") {
        Buttons.pop();
        Buttons.pop();
        Buttons.pop();
    }

    Buttons.push(document.createElement("br"));
    // 22-23
    Buttons.push(button({ type: "button", value: "მეილზე გაგზავნა", onclick: function () { openPdfPreview(); CloseMenuDivs(); } }, ButtonStyle));
    if (!ResearchCode || disableSave || (ConfirmStatus == 0 && disableConfirm)) {
        if (ResearchCode && ConfirmStatus === 1 && window.EmailSend) {
            Buttons[Buttons.length - 1].onclick = function () {
                location.assign(location.href.replace('?', '?LoadAndEmailSend=1&'));
                CloseMenuDivs();
            };
        } else {
            Buttons[Buttons.length - 1].style.visibility = "hidden";
        }
    }
    Buttons.push(button({ type: "button", value: "დოკუმენტის გაცემა", onclick: function () { createNewElFormSignDocument(); } }, ButtonStyle));
    if (!getElFormSign_NumerationName()) {
        Buttons[Buttons.length - 1].style.visibility = "hidden";
    }
    if (
        Buttons[Buttons.length - 1].style.visibility === "hidden"
        && Buttons[Buttons.length - 2].style.visibility === "hidden"
    ) {
        Buttons.pop();
        Buttons.pop();
        Buttons.pop();
    }

    // sign pad
    if (canOpenElFormSignPad()) {
        Buttons.push(document.createElement("br"));
        Buttons.push(button({ type: "button", value: "პადით ხელმოწერა", onclick: function () { openElFormSignPad(); CloseMenuDivs(); } }, ButtonStyle));
        Buttons.push(button({ type: "button", value: "", onclick: function () { } }, ButtonStyle));
        Buttons[Buttons.length - 1].style.visibility = "hidden";
    }

    Buttons.push(document.createElement("br"));
    // 24-25
    Buttons.push(button({ type: "button", value: "დახურვა", onclick: function () { CloseMenuDivs(); } }, ButtonStyle));
    Buttons[Buttons.length - 1].style.visibility = "hidden";
    Buttons.push(button({ type: "button", value: "დახურვა", onclick: function () { CloseMenuDivs(); } }, ButtonStyle));

    for (var i = 0; i < Buttons.length; i++) {
        Div.appendChild(Buttons[i]);
    }

    return false;
}

String.prototype.HtmlEncode = function () {
    //return base64.encode(this);
    var str = this;
    str = str.replace(/#/g, "%23").replace(/&/g, "%26");

    var list = {
        "&": "\\u0026",//"&amp;",
        ">": "\\u003E",//"&gt;",
        "<": "\\u003C",//"&lt;",
        '"': "\\u0022",//"&quot;",
        "'": "\\u0027",
        "+": "\\u002B"/*,
        "\\": "\\u005C"*/
    };
    var index = -1;
    for (var i in list)
        if (str.length > 0)
            while ((index = str.indexOf(i, index + 1)) > -1)
                str = str.substr(0, index) + list[i] + str.substr(index + i.length);
    //    str = str.replace(new RegExp(i, "g"), list[i]);
    return str;
}

String.prototype.HtmlDecode = function () {
    //return base64.decode(this);
    var str = this;
    var list = {
        //"\\u005C": "\\",
        "\\u002B": "+",
        "\\u0027": "'",
        "\\u0022": '"',
        "\\u003C": "<",
        "\\u003E": ">",
        "\\u0026": "&",
        "\\u000A": "\n"
    };
    var index = -1;
    for (var i in list)
        while ((index = str.indexOf(i, index + 1)) > -1)
            str = str.replace(i, list[i]);

    str = str.replace(/%26/g, "&").replace(/%23/g, "#");
    return str;
}

function trim(text) {
    if (text == undefined) {
        return text;
    }
    return text.trim();
}

function getText(obj, actualValue) {
    if (obj != null && obj.tagName != null) {
        if (obj.tagName == "INPUT" && obj.type != null) {
            if (obj.type == "checkbox" || obj.type == "radio")
                return obj.checked ? "checked" : "";
            else if (obj.type != "button" && obj.type != "file")
                return obj.value;
        } else if (obj.tagName == "TEXTAREA") {
            if (
                !obj.id
                && CKEDITOR.instances
            ) {
                let instanceKey = Object.keys(CKEDITOR.instances).find(i => CKEDITOR.instances[i].element.$ == obj);
                if (instanceKey && CKEDITOR.instances[instanceKey])
                {
                    return CKEDITOR.instances[instanceKey].getData();
                }
            }
            if (CKEDITOR.instances && CKEDITOR.instances[obj.id]) {
                return CKEDITOR.instances[obj.id].getData();
            }
            return $(obj).val();
        } else if (obj.tagName == "SPAN") {
            return $(obj).text();
        } else if (obj.tagName == "SELECT") {
            if (obj.selectedIndex >= 0) {
                if (actualValue) {
                    return obj[obj.selectedIndex].value;
                }
                return obj[obj.selectedIndex].innerHTML;
            }
        } else if (obj.tagName == "IMG") {
            var result = $(obj).attr("src");
            return result || "";
        }
    }
    return "";
}

function setText(obj, value, appendToSelect, notTriggerEvents) {
    if (obj != null && obj.tagName != null) {
        if (obj.tagName == "INPUT" && obj.type != null) {
            if (obj.type == "checkbox" || obj.type == "radio") {
                obj.checked = (value == "checked" || value == true || (value && value.length > 0));
                $(obj).trigger('si.change');
            }
            else if (obj.type != "button" && obj.type != "file") {
                obj.value = value;
                $(obj).trigger('si.change');
            }
        } else if (obj.tagName == "TEXTAREA" || obj.tagName == "SPAN") {
            if (obj.tagName == "SPAN") {
                $(obj).text(toBBCode(value));
                $(obj).trigger('si.change');
            } else {
                if (
                    !obj.id
                    && CKEDITOR.instances
                ) {
                    let instanceKey = Object.keys(CKEDITOR.instances).find(i => CKEDITOR.instances[i].element.$ == obj);
                    if (instanceKey && CKEDITOR.instances[instanceKey])
                    {
                        return CKEDITOR.instances[instanceKey].setData(value);
                    }
                }
                if (CKEDITOR.instances && CKEDITOR.instances[obj.id]) {
                    return CKEDITOR.instances[obj.id].setData(value);
                }
                $(obj).text(value);
                $(obj).val(value);
                $(obj).trigger('si.change');
            }
            if (obj.tagName == "TEXTAREA") {
                setTimeout(function (id) {
                    var obj = document.getElementById(id);
                    if (obj != undefined && obj.onkeypress != undefined && !notTriggerEvents) {
                        obj.onkeypress();
                    }
                },
                    //'var obj = document.getElementById("' + obj.id + '");' +
                    //'if (obj.onkeyup != undefined){' +
                    //    'obj.onkeyup();' +
                    //'}',
                    0,
                    obj.id
                );
                fitToContent(obj);
            }
        } else if (obj.tagName == "SELECT") {
            value = value;
            for (var k = 0; k < obj.length; k++) {
                if (trim(obj[k].innerHTML) == trim(value)) {
                    obj.selectedIndex = k;
                    $(obj).trigger('si.change');
                    break;
                } else if (appendToSelect === true && k + 1 == obj.length) {
                    $(obj).append("<option>" + trim(value) + "</option>");
                    obj.selectedIndex = k + 1;
                    $(obj).trigger('si.change');
                    break;
                }
            }
        } else if (obj.tagName == "IMG") {
            var val = value;
            if ($(obj).is("img[name=signature]") && val.indexOf("Images/Signatures") > -1) {
                val = val.substr(val.indexOf("Images/Signatures"));
            }
            obj.value = getUrl(val);
            obj.src = obj.value;
        }
        if (!notTriggerEvents) {
            try {
                obj.onchange();
            } catch (e) { }
            if (obj.onkeypress != undefined) {
                setTimeout(obj.onkeypress, 0);
            }
        }
    }
}

function CloseMenuDivs() {
    var divs = ["ContextMenuId", "TemplatesListDiv", "HistoryesDiv", "SettingsDiv", "FunctionsDiv"];
    for (var i = 0; i < divs.length; i++) {
        try {
            var div = document.getElementById(divs[i]);
            div.parentNode.removeChild(div);
        }
        catch (e) { }
    }
}

function CheckedRadioButtons() {
    var radios = document.getElementsByTagName("input");
    var labels = document.getElementsByTagName("label");
    for (var i = 0; i < radios.length; i++) {
        if (radios[i].type == "radio") {
            for (var j = 0; j < labels.length; j++) {
                if (labels[j].htmlFor == radios[i].id) {
                    radios[i].label = labels[j];
                    break;
                }
            }
            if (radios[i].checked) {
                try {
                    radios[i].label.style.fontWeight = "bold";
                } catch (e) { }
            }
            radios[i].oldClick = radios[i].onclick;
            radios[i].onclick = function () {
                var radios = document.getElementsByTagName("input");
                for (var i = 0; i < radios.length; i++) {
                    if (radios[i].name == this.name && radios[i].label)
                        radios[i].label.style.fontWeight = "";
                }
                if (this.label)
                    this.label.style.fontWeight = "bold";
                try {
                    this.oldClick();
                } catch (e) { }
            }
        }
    }
}

function GeoTimes_To_Unicode(text) {
    var st = "ÀÁÂÃÄÅÆÈÉÊËÌÍÏÐÑÒÓÔÖ×ØÙÚÛÜÝÞßàáãä";
    for (var i = 0; i < st.length; i++) {
        while (text.indexOf(st.charAt(i)) >= 0) {
            text = text.replace(st.charAt(i), String.fromCharCode(4304 + i));
        }
    }
    return text;
}

function trim11(str) {
    str = str.replace(/^\s+/, '');
    for (var i = str.length - 1; i >= 0; i--) {
        if (/\S/.test(str.charAt(i))) {
            str = str.substring(0, i + 1);
            break;
        }
    }
    return str;
}

function toBBCode(text) {
    /*if (typeof (text) === "string") {
        var BBTags = ['b', 'i', 'u', 'sup', 'sub'];

        //text = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        // text = text.replace(/</g, "[").replace(/>/g, "]");
        for (var i = 0; i < BBTags.length; i++)
            text = text.replace(new RegExp("\\[" + BBTags[i] + "\\]", "g"), "<" + BBTags[i] + ">").replace(new RegExp("\\[/" + BBTags[i] + "\\]", "g"), "</" + BBTags[i] + ">");

        text = text.replace(/<script/g, "[script");

        //text = text.replace(/&/g, "&amp;");
        //text = text.replace(/\\/g, "\\\\");
        text = text.replace(/\r\n/g, "\n");
        text = text.replace(/\n/g, "<br/>");
        text = text.replace(/\s\s/g, " &nbsp;");
    }*/
    return text;
}

function get_selection(the_id) {
    var e;
    if (typeof (the_id) === "string")
        e = document.getElementById(the_id);
    else
        e = the_id;

    //Mozilla and DOM 3.0
    if ('selectionStart' in e) {
        var l = e.selectionEnd - e.selectionStart;
        return { start: e.selectionStart, end: e.selectionEnd, length: l, text: e.value.substr(e.selectionStart, l) };
    }
    //IE
    else if (document.selection) {
        e.focus();
        var r = document.selection.createRange();
        var tr = e.createTextRange();
        var tr2 = tr.duplicate();
        tr2.moveToBookmark(r.getBookmark());
        tr.setEndPoint('EndToStart', tr2);
        if (r == null || tr == null) return { start: e.value.length, end: e.value.length, length: 0, text: '' };
        var text_part = r.text.replace(/[\r\n]/g, '.'); //for some reason IE doesn't always count the \n and \r in the length
        var text_whole = e.value.replace(/[\r\n]/g, '.');
        var the_start = text_whole.indexOf(text_part, tr.text.length);
        return { start: the_start, end: the_start + text_part.length, length: text_part.length, text: r.text };
    }
    //Browser not supported
    else return { start: e.value.length, end: e.value.length, length: 0, text: '' };
}
function replace_selection(the_id, replace_str) {
    var e;
    if (typeof (the_id) === "string")
        e = document.getElementById(the_id);
    else
        e = the_id;

    selection = get_selection(the_id);
    var start_pos = selection.start;
    var end_pos = start_pos + replace_str.length;
    e.value = e.value.substr(0, start_pos) + replace_str + e.value.substr(selection.end, e.value.length);
    set_selection(the_id, start_pos, end_pos);
    return { start: start_pos, end: end_pos, length: replace_str.length, text: replace_str };
}

function set_selection(the_id, start_pos, end_pos) {
    var e;
    if (typeof (the_id) === "string")
        e = document.getElementById(the_id);
    else
        e = the_id;

    //Mozilla and DOM 3.0
    if ('selectionStart' in e) {
        e.focus();
        e.selectionStart = start_pos;
        e.selectionEnd = end_pos;
    }
    //IE
    else if (document.selection) {
        e.focus();
        var tr = e.createTextRange();

        //Fix IE from counting the newline characters as two seperate characters
        var stop_it = start_pos;
        for (i = 0; i < stop_it; i++) if ((/[\r\n]/).test(e.value.charAt(i))) start_pos -= .5;
        stop_it = end_pos;
        for (i = 0; i < stop_it; i++) if ((/[\r\n]/).test(e.value.charAt(i))) end_pos -= .5;

        tr.moveEnd('textedit', -1);
        tr.moveStart('character', start_pos);
        tr.moveEnd('character', end_pos - start_pos);
        tr.select();
    }
    return get_selection(the_id);
}

function wrap_selection(the_id, left_str, right_str, sel_offset, sel_length) {
    var the_sel_text = get_selection(the_id).text;

    var e;
    if (typeof (the_id) === "string")
        e = document.getElementById(the_id);
    else
        e = the_id;
    var rememberScrollTop = e.scrollTop;
    if (left_str == the_sel_text.substr(0, left_str.length)
        && right_str == the_sel_text.substr(the_sel_text.length - right_str.length)) {
        var selection = replace_selection(the_id, the_sel_text.substring(left_str.length, the_sel_text.length - right_str.length));
        if (sel_offset !== undefined && sel_length !== undefined) selection = set_selection(the_id, selection.start + sel_offset, selection.start + sel_offset + sel_length);
        else if (the_sel_text == '') selection = set_selection(the_id, selection.start + left_str.length, selection.start + left_str.length);

        set_selection(the_id, selection.start, selection.start + the_sel_text.length - right_str.length - left_str.length);
    } else {
        var selection = replace_selection(the_id, left_str + the_sel_text + right_str);
        if (sel_offset !== undefined && sel_length !== undefined) selection = set_selection(the_id, selection.start + sel_offset, selection.start + sel_offset + sel_length);
        else if (the_sel_text == '') selection = set_selection(the_id, selection.start + left_str.length, selection.start + left_str.length);

        set_selection(the_id, selection.start, selection.start + the_sel_text.length + right_str.length + left_str.length);
    }
    e.scrollTop = rememberScrollTop;

    return selection;
}

var load = {
    isLoading: false,
    timer: false,
    counter: 0,
    block: function () {
        load.counter++;
        try {
            clearTimeout(load.timer);
        } catch (e) { }
        load.timer = setTimeout(function () {
            if ($(".blockUI.blockMsg.blockPage").length > 0) {
                $(".blockUI.blockMsg.blockPage .si-cancel-loading").show();
            }
        }, 5000);
        $(".blockUI.blockMsg.blockPage .si-cancel-loading").hide();
        if (load.counter > 1) {
            return;
        }
        $.blockUI({
            fadeIn: 0,
            message: 'Loading <button class="btn si-cancel-loading" style="display: none;" onclick="load.counter = 0; load.unblock();">Cancel</button>',
            baseZ: 1500
        });
        load.isLoading = true;
    },
    unblock: function () {
        if (load.counter > 0) {
            load.counter--;
        }
        if (load.counter === 0) {
            $.unblockUI({
                fadeOut: 0,
                baseZ: 1500
            });
            load.isLoading = false;
            try {
                clearTimeout(load.timer);
            } catch (e) { }
        }
    },
    blockScope: function (callback) {
        load.block();
        callback();
        load.unblock();
    }
};

$(document).ajaxSend(function (event, jqxhr, settings) {
    if (settings.blockUI !== false) {
        load.block();
    }
});

$(document).ajaxComplete(function (event, xhr, settings) {
    if (settings.blockUI !== false) {
        load.unblock();
    }
});


function ChooseDialog(datas) {
    var content = $("#jDialogMessage");

    if (datas.length == 0) {
        return;
    }

    var args = datas.shift();
    var resultFieds = args.resultFieds;
    var title = args.title;
    var data = args.data;
    for (var i = 0; i < data.length; i++) {
        content.append(
            $("<div/>")
                .html(data[i].text)
                .css({
                    cursor: "pointer"
                })
                .hover(
                    function (e) { $(e.currentTarget).css("background-color", "lightgray") },
                    function (e) { $(e.currentTarget).css("background-color", ""); }
                )
                .click(function (e) {
                    var resultHtml = $(e.currentTarget).html();
                    resultFieds.each(function (i, e) {
                        setText(e, resultHtml);
                    });
                    for (var j = 0; j < resultFieds.length; j++) {
                        fitToContent(resultFieds[j]);
                    }
                    $("#jDialog").dialog('close');
                    if (datas.length > 0) {
                        ChooseDialog(datas);
                    }
                })
        );
    }

    $("#jDialog").dialog({
        resizable: false,
        title: title,
        modal: true,
        width: '400px',
        height: 'auto',
        bgiframe: false,
        hide: { effect: 'scale', duration: 100 },
        buttons: [
            {
                text: "Close",
                "class": "showcss",
                click: function () {
                    $("#jDialog").dialog('close');
                    ChooseDialog(datas);
                }
            }
        ]
    });
}

function PrintException(message) {
    BootstrapDialog.show({
        title: "შეცდომა",
        message: message
    });
}

function loadScript(url, callback) {
    var script = document.createElement("script")
    script.type = "text/javascript";
    if (script.readyState) {  //IE
        script.onreadystatechange = function () {
            if (script.readyState === "loaded" || script.readyState === "complete") {
                script.onreadystatechange = null;
                if (callback != null) {
                    callback();
                }
            }
        };
    } else {  //Others
        script.onload = function () {
            if (callback != null) {
                callback();
            }
        };
    }

    script.src = url;
    document.getElementsByTagName("head")[0].appendChild(script);
}

function isPositiveNumber(number) {
    var n = parseFloat(number);
    return !isNaN(n) && n > 0;
}


function translateKey(char, fromLangs, toLang) {
    var symbols = {
        en: "abgdevzTiklmnopJrstufqRySCcZwWxjh",
        ka: unescape("%u10D0%u10D1%u10D2%u10D3%u10D4%u10D5%u10D6%u10D7%u10D8%u10D9%u10DA%u10DB%u10DC%u10DD%u10DE%u10DF%u10E0%u10E1%u10E2%u10E3%u10E4%u10E5%u10E6%u10E7%u10E8%u10E9%u10EA%u10EB%u10EC%u10ED%u10EE%u10EF%u10F0"),
        gt: unescape("%C0%C1%C2%C3%C4%C5%C6%C8%C9%CA%CB%CC%CD%CF%D0%D1%D2%D3%D4%D6%D7%D8%D9%DA%DB%DC%DD%DE%DF%E0%E1%E3%E4")
    };

    var index = -1;
    for (var i = 0; i < fromLangs.length; i++) {
        index = symbols[fromLangs[i]].indexOf(char);
        if (index > -1) {
            return symbols[toLang][index];
        }
    }

    return char;
}

function setKeyboard($elements) {
    for (var i = 0; i < $elements.length; i++) {
        var $element = $($elements[i]);
        if ($element.hasClass("keyboard-initialized")) {
            return;
        } else {
            $element.addClass("keyboard-initialized");
        }
        $element.keypress(function (e) {
            var $e = $(this);
            if (e.which == 96 || e.which == 8222) {
                if ($e.is("[lang=en]")) {
                    $e.attr("lang", "ka");
                    e.preventDefault();
                    return;
                } else if ($e.is("[lang=ka]")) {
                    $e.attr("lang", "en");
                    e.preventDefault();
                    return;
                }
            }
            var ch = String.fromCharCode(e.which);
            var translated = $e.is("[lang=en]") ? translateKey(ch, ["gt", "ka"], "en") : $e.is("[lang=ka]") ? translateKey(ch, ["gt", "en"], "ka") : translateKey(ch, ["gt"], "ka");
            if (ch != translated) {
                if (navigator.appName.indexOf("Internet Explorer") != -1) {
                    window.event.keyCode = kach.charCodeAt(0);
                    $(this).data("isChanged", 2);
                } else {
                    self.pasteTo.call(translated, e.target);
                    e.preventDefault();
                    if ($(this).data("isChanged") !== 2) {
                        $(this).data("isChanged", 1);
                    }
                }
            } else {
                $(this).data("isChanged", 2);
            }
        });
        $element.on("change", function (event) {
            $(this).data("isChanged", null);
        });
        $element.on("blur", function (event) {
            if ($(this).data("isChanged") === 1) {
                $(this).trigger("change");
            }
            $(this).data("isChanged", null);
        });
    }
}

String.prototype.padLeft = function (symbol, length) {
    var text = this;
    while (text.length < length) {
        text = symbol + text;
    }
    return text;
}

function GetHl7Data() {
    var data = {};
    var hl7data = {};
    var hl7templates = {};
    $("[hl7-field]").toArray()
        .filter(function (e) { return !$(e).hasClass("no-save") && $(e).is(":radio:checked, :not(:radio)"); })
        .forEach(function (e) {
            var $e = $(e);
            var hl7fieldValues = $e.attr("hl7-field").split(";");
            for (var i = 0; i < hl7fieldValues.length; i++) {
                var hl7fieldValue = hl7fieldValues[i];
                var hl7field = hl7fieldValue.split(".");
                if (!hl7templates[+hl7field[1]]) {
                    hl7templates[+hl7field[1]] = +hl7field[0];
                }
                if (!hl7data[+hl7field[1]]) {
                    hl7data[+hl7field[1]] = {};
                }
                if (!hl7data[+hl7field[1]][+hl7field[2]]) {
                    hl7data[+hl7field[1]][+hl7field[2]] = [];
                }
                hl7data[+hl7field[1]][+hl7field[2]].push(getText(e, true));
            }
        });
    if (Object.keys(hl7data).length > 0) {
        data.hl7data = Object.keys(hl7data).map(function (i) {
            return {
                Template: hl7templates[i],
                Data: JSON.stringify(hl7data[i])
            };
        });
        data.OtherElForms = $("[hl7-other-forms]").attr("hl7-other-forms");
    }
    return data;
}

function addMohEhrDataGetter(getter, forPhc) {
    if (!window.MohEhrDataGetters) {
        window.MohEhrDataGetters = [];
    }
    window.MohEhrDataGetters.push({ forPhc: !!forPhc, getter: getter });
}

function GetMohEhrData() {
    var getData = function (customText) {
        var attrName = "moh-ehr";
        var toAllEhrAttrname = 'to-all-ehr';
        if (customText) {
            attrName += "-" + customText;
            toAllEhrAttrname += "-" + customText;
        }
        var getEhrValueOfElements = function (data) {
            return data
                .filter(function (e) {
                    return !$(e).hasClass("no-save") && $(e).is(":radio:checked, :not(:radio)") && $(e).parents('.skip-validations:not(:visible)').length === 0 && $(e).parents('.skip-ehr').length === 0;
                }).map(function (e) {
                    var $e = $(e);
                    var itemId = $e.attr(attrName);
                    var id = $e.attr('id');
                    if (itemId && itemId.length > 0 && itemId[itemId.length - 1] === '_' && /_(\d+)$/.test(id)) {
                        itemId += $e.attr('id').match(/_(\d+)$/)[1];
                    }
                    var value = $e.is(':checkbox')
                        ? (
                            $e.attr('moh-ehr-value')
                                ? ($e.is(':checked') ? $e.attr('moh-ehr-value') : '')
                                : ($e.is(':checked') ? 1 : 0)
                        )
                        : CKEDITOR.instances && CKEDITOR.instances[id]
                            ? CKEDITOR.instances[id].getData()
                            : $e.is('select')
                                ? $e.find('option:selected').attr(attrName + '-value') || $e.find('option:selected').attr('moh-ehr-value') || $e.find('option:selected').text()
                                : $e.is('span')
                                    ? $e.text()
                                    : $e.val();

                    if (typeof value == typeof '') {
                        value = $('<div/>').html(value.replace(/<br\s*\/?>/g, '\n')).text().replace(/</g, '&lt;').replace(/>/g, '&gt;');
                    }

                    return {
                        ItemId: itemId,
                        Value: value,
                        ToAllEhr: $e.attr(toAllEhrAttrname)
                    };
                });
        }
        var data = getEhrValueOfElements($('[' + attrName + ']:not([' + toAllEhrAttrname + '])').toArray());
        var grouped = groupBy(data, 'ItemId');
        var keys = Object.keys(grouped);
        var result = [];
        for (var i = 0; i < keys.length; i++) {
            var group = grouped[keys[i]];
            result.push({
                ItemId: keys[i],
                Value: group
                    .filter(function (x) { return x.Value; })
                    .map(function (x) { return x.Value; })
                    .join('; ')
            });
        }
        data = result;

        var toAllEhrData = getEhrValueOfElements($('[' + attrName + '][' + toAllEhrAttrname + ']').toArray());
        var mappedToAllEhrData = toAllEhrData.map(function (i) {
            return data
                .filter(function (j) {
                    return i.ToAllEhr && j.ItemId.indexOf(i.ToAllEhr) === 0;
                })
                .map(function (j) {
                    return {
                        ItemId: i.ItemId + /^([a-zA-Z]\d+)_(\d+)$/.exec(j.ItemId)[2],
                        Value: i.Value
                    };
                });
        }).reduce(function (a, b) { return a.concat(b); }, []);
        if (mappedToAllEhrData.length > 0) {
            data = data.concat(mappedToAllEhrData);
        }

        var withPrefixPattern = /^([a-zA-Z])(\d+)_(\d+)$/;
        var dataWithPrefix = data
            .filter(function (item) { return withPrefixPattern.test(item.ItemId) && item.Value; })
            .sort(function (a, b) { return a.ItemId < b.ItemId ? -1 : a.ItemId > b.ItemId ? 1 : 0; });
        var dataWithoutPrefix = data.filter(function (item) { return !withPrefixPattern.test(item.ItemId); });
        var dataByPrefix = {};

        for (var i = 0; i < dataWithPrefix.length; i++) {
            var itemWithPrefix = dataWithPrefix[i];
            var itemMatch = withPrefixPattern.exec(itemWithPrefix.ItemId);
            var prefix = itemMatch[1];
            var itemKey = itemMatch[2];
            var itemNum = +itemMatch[3];
            if (!dataByPrefix[prefix]) {
                dataByPrefix[prefix] = {
                    items: [],
                    keys: [],
                    nums: [],
                    maxNum: 0
                };
            }
            dataByPrefix[prefix].maxNum = Math.max(dataByPrefix[prefix].maxNum, itemNum);
            if (dataByPrefix[prefix].keys.indexOf(itemKey) === -1) {
                dataByPrefix[prefix].keys.push(itemKey);
            }
            if (dataByPrefix[prefix].nums.indexOf(itemNum) === -1) {
                dataByPrefix[prefix].nums.push(itemNum);
            }
            dataByPrefix[prefix].items.push({
                Value: itemWithPrefix.Value,
                Key: itemKey,
                Num: itemNum
            });
        }
        for (var i = 0; i < Object.keys(dataByPrefix).length; i++) {
            dataByPrefix[Object.keys(dataByPrefix)[i]].prefixNum = i;
        }
        for (var prefix in dataByPrefix) {
            var maxNum = dataWithoutPrefix.reduce(function (t, i) {
                var match = /^(\d+)_(\d+)$/.exec(i.ItemId);
                if (match) {
                    return Math.max(t, +match[2]);
                }
                return t;
            }, 0);
            var prefixData = dataByPrefix[prefix];
            for (var i = 0; i < prefixData.items.length; i++) {
                var item = prefixData.items[i];
                var itemId = item.Key + '_' + (maxNum + item.Num + prefixData.prefixNum);
                if (dataWithoutPrefix.filter(function (e) { return e.ItemId == itemId; }).length == 0) {
                    dataWithoutPrefix.push({
                        ItemId: itemId,
                        Value: item.Value
                    });
                } else {
                    var existingItem = dataWithoutPrefix.filter(function (e) { return e.ItemId == itemId; })[0];
                    if (existingItem.Value) {
                        existingItem.Value += '; ' + item.Value;
                    } else {
                        existingItem.Value += item.Value;
                    }
                }
            }
        }

        data = dataWithoutPrefix;
        for (var i = 0; i < data.length; i++) {
            var regex1 = /^[a-zA-Z](\d+)_(\d+)$/;
            var regex2 = /^(\d+)_(\d+)$/;
            if (regex1.test(data[i].ItemId)) {
                // Get current max number/index of same item
                var ex = regex1.exec(data[i].ItemId);
                var m = Math.max.apply(null, data
                    .filter(function (e) { return regex2.test(e.ItemId) && regex2.exec(e.ItemId)[1] === ex[1]; })
                    .map(function (e) { return +regex2.exec(e.ItemId)[2]; })
                );
                if (isNaN(m) || m == Infinity || m == -Infinity) {
                    m = 0;
                }
                // Set new number
                data[i].ItemId = regex1.exec(data[i].ItemId)[1] + "_" + (m + 1);
            }
        }

        return data;
    };

    var getItemDetails = function (item) {
        var match = /^(\d+)_(\d+)$/.exec(item.ItemId);
        if (match) {
            return {
                item: item,
                number: +match[1],
                index: +match[2]
            };
        }
        return {
            item: item,
            number: +item,
            index: 0
        };
    };
    var repeatableItemsDetails = function (array) {
        return array
            .map(getItemDetails)
            .filter(function (i) { return i.index > 0; })
    };
    var concatArrays = function (fullArray, newArray) {
        var fullRepeatableItems = repeatableItemsDetails(fullArray);
        var newRepeatableItems = repeatableItemsDetails(newArray);
        var maxExistingIndex = fullRepeatableItems
            .filter(function (i) {
                return newRepeatableItems.some(function (j) { return i.number === j.number });
            }).reduce(function (t, i) { return Math.max(t, i.index) }, 0);
        return fullArray.concat(
            newArray
                .map(getItemDetails)
                .map(function (i) {
                    return i.index == 0 ? i.item : {
                        ItemId: i.number + '_' + (i.index + maxExistingIndex),
                        Value: i.item.value || i.item.Value
                    };
                })
        );
    };

    var mohEhrType = $('[moh-ehr-type]').attr('moh-ehr-type') || null;
    var defaultData = getData();
    var episodeData = getData('episode');

    try {
        if (window.MohEhrDataGetters) {
            var episodeCustomDataArray = window.MohEhrDataGetters
                .filter(function (i) { return !i.forPhc; })
                .map(function (i) { return i.getter(); })
                .reduce(function (t, i) { return concatArrays(t, i); }, []);
            var phcCustomDataArray = window.MohEhrDataGetters
                .filter(function (i) { return i.forPhc; })
                .map(function (i) { return i.getter(); })
                .reduce(function (t, i) { return concatArrays(t, i); }, []);

            if (mohEhrType == 'PrimaryHealthCare') {
                defaultData = concatArrays(defaultData, phcCustomDataArray);
                episodeData = concatArrays(episodeData, episodeCustomDataArray);
            } else {
                defaultData = concatArrays(defaultData, episodeCustomDataArray);
            }
        }
    } catch (ex) {
        bootbox.alert('დაფისქირდა შეცდომა EHR-ის ინფორმაციის შეგროვებისას. მიმართეთ ადმინისტრატორს.');
        throw ex;
    }

    if (!mohEhrType) {
        defaultData = concatArrays(defaultData, episodeData);
        episodeData = [];
    }

    return {
        MohEhrType: mohEhrType,
        MohEhrData: defaultData,
        MohEhrEpisodeData: episodeData
    };
}

function groupBy(data, property) {
    var grouped = {};
    for (var i = 0; i < data.length; i++) {
        if (!grouped[data[i][property]]) {
            grouped[data[i][property]] = [data[i]];
        } else {
            grouped[data[i][property]].push(data[i]);
        }
    }
    return grouped;
}

function groupByArray(xs, key) {
    return xs.reduce(function (rv, x) {
        var v = typeof (key) == 'function' ? key(x) : x[key];
        var el = rv.find(function (r) { return r && r.key === v; });
        if (el) {
            el.values.push(x);
        } else {
            rv.push({ key: v, values: [x] });
        }
        return rv;
    }, []);
}

var isSIDataLoaded = false;
var SIIds = null, SIData = null, SILaboratory = null;
var lastLoadedUrl = null;
function UpdateFieldsManagement(force, filterEndAt, filterStartAt) {
    if (ConfirmStatus == 0 || force) {
        var action = function () {
            // SI Ids
            if (typeof (SIIds) != "undefined" && SIIds != null) {
                // Gam
                if (SIIds.gam) {
                    FieldsManagement.add({
                        type: 0,
                        toFieldWithAttr: "daskvnagam",
                        identifiers: SIIds.gam,
                        fieldId: "daskvna",
                        isFieldIdStartWith: false,
                        includeSplitter: true,
                        includeName: true,
                        mergeFields: true
                    });
                }

                // Gam2
                if (SIIds.gam2) {
                    FieldsManagement.add({
                        type: 0,
                        toFieldWithAttr: "daskvnagam2",
                        identifiers: SIIds.gam2,
                        fieldId: "daskvna",
                        isFieldIdStartWith: true,
                        includeSplitter: false,
                        includeName: true,
                        mergeFields: true
                    });
                }

                // Med
                if (SIIds.med) {
                    FieldsManagement.add({
                        type: 1,
                        toFieldWithAttr: "daskvnamed",
                        identifiers: SIIds.med
                    });
                }

                // Icd
                if (SIIds.icd) {
                    FieldsManagement.add({
                        type: 1,
                        toFieldWithAttr: "daskvnaicd",
                        identifiers: SIIds.icd
                    });
                }
            }

            if (typeof (customResults) != "undefined") {
                try {
                    customResults();
                } catch (e) { }
            }

            FieldsManagement.run();

            // SILaboratory
            if (typeof (SILaboratory) != "undefined" && SILaboratory != null && SILaboratory.length > 0) {
                var laboratoryTargets = $('[SILaboratory], .SILaboratory');
                if (laboratoryTargets.length > 0) {
                    var siLaboratoryText = SILaboratory
                        .map(function (l) {
                            var laboratoryResults = l.results && l.results.length
                                ? l.results
                                    .filter(function (r) {
                                        return r.result;
                                    })
                                    .map(function (r) {
                                        var t = '';
                                        if (r.component_name) {
                                            t += r.component_name + ': ';
                                        }
                                        t += r.result;
                                        return t;
                                    }).join('; ')
                                : '';
                            var result = '- ' + l.name;
                            if (laboratoryResults) {
                                result += '\n' + laboratoryResults;
                            }
                            return result;
                        }).join('\n');
                    for (var i = 0; i < laboratoryTargets.length; i++) {
                        setText(laboratoryTargets[i], siLaboratoryText);
                    }
                }
            }

            // SIData
            if (typeof (SIData) != "undefined" && SIData != null && typeof (SIData.fields) != "undefined" && SIData.fields != null) {
                var laboratoryTargets = $("[SIData='fields']");
                SIData.fields.result = {};
                var counter = 0;
                if (laboratoryTargets.length == 1) {
                    var formsFieldIds = [];
                    for (var idenName in SIData.fields) {
                        formsFieldIds.push({
                            identifyName: idenName,
                            fieldIds: Object.keys(SIData.fields[idenName]).filter(function (f) {
                                return f !== "GAM-KOD-NAME";
                            })
                        });

                    }
                    $.ajax({
                        async: $('#bodyDiv').is(':visible'),
                        type: "POST",
                        url: '/ElForm/GetFormsFields',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        data: JSON.stringify({
                            items: formsFieldIds
                        }),
                        success: function (response) {
                            if (response && response.hasError === false) {
                                var data = response.data;
                                for (var identifyName in SIData.fields) {
                                    if (identifyName == "result") continue;
                                    SIData.fields.result[identifyName] = {
                                        title: null,
                                        items: []
                                    };
                                    var fields = SIData.fields[identifyName];
                                    SIData.fields.result[identifyName].title = Object.keys(fields)
                                        .filter(function (key) { return key === "GAM-KOD-NAME"; })
                                        .map(function (key) { return "-" + fields[key]; })
                                        .join(" ");
                                }
                                if (data && Object.keys(data).length > 0) {
                                    for (var identifyName in SIData.fields) {
                                        if (identifyName == "result") continue;
                                        var fields = SIData.fields[identifyName];

                                        for (var fieldId in fields) {
                                            if (data[identifyName] != null && data[identifyName][fieldId] != null) {
                                                var value = "";
                                                var name = fields[fieldId];

                                                if (name != null) {
                                                    value = name + "=";
                                                }
                                                value += data[identifyName][fieldId].HtmlDecode();
                                                if (value != "") {
                                                    SIData.fields.result[identifyName].items.push('(' + value + ')');
                                                }
                                            }
                                        }
                                    }
                                }

                                var text = "";
                                for (var idenName in SIData.fields.result) {
                                    var localText = "";
                                    if (SIData.fields.result[idenName].title != null) {
                                        localText += SIData.fields.result[idenName].title + "\r\n";
                                    }
                                    var items = SIData.fields.result[idenName].items.filter(function (t) { return t; });
                                    if (items.length > 0) {
                                        localText += items.join(" ") + "\r\n";
                                    }
                                    if (localText != "") {
                                        text += localText;
                                    }
                                }
                                setText(laboratoryTargets[0], text.HtmlDecode());
                                laboratoryTargets.trigger("keypress");
                            }
                        }
                    });
                }
            }
        };
        if (!RequestElements) {
            return;
        }
        var refererUrl = RequestElements.referer;
        if (
            filterEndAt
            && (
                /\d{2}\/\d{2}\/\d{4}/.test(filterEndAt)
                || /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/.test(filterEndAt)
                || /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}/.test(filterEndAt)
            )
        ) {
            var datetime = filterEndAt.split(' ');
            datetime[0] = datetime[0].split('/').reverse().join('-');
            filterEndAt = datetime.join(' ');

            isSIDataLoaded = false;
            FieldsManagement.items = [];
            refererUrl += '&beforeDatetime=' + filterEndAt;
        }
        if (
            filterStartAt
            && (
                /\d{2}\/\d{2}\/\d{4}/.test(filterStartAt)
                || /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/.test(filterStartAt)
                || /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}/.test(filterStartAt)
            )
        ) {
            var datetime = filterStartAt.split(' ');
            datetime[0] = datetime[0].split('/').reverse().join('-');
            filterStartAt = datetime.join(' ');

            isSIDataLoaded = false;
            FieldsManagement.items = [];
            refererUrl += '&afterDatetime=' + filterStartAt;
        }
        if (isSIDataLoaded || refererUrl == lastLoadedUrl) {
            action();
        } else if (
            refererUrl
            && $("[daskvnagam], [daskvnagam2], [daskvnamed], [daskvnaicd], [SILaboratory], .SILaboratory, [SIData='fields']").length > 0
        ) {
            isSIDataLoaded = true;
            lastLoadedUrl = refererUrl;
            $.ajax({
                async: $('#bodyDiv').is(':visible'),
                type: 'GET',
                url: '/SIData/GetSIData_ElForm',
                data: {},
                success: function (response) {
                    if (response && response.hasError === false) {
                        var data = response.data;
                        if (data) {
                            if (data.error) {
                                PrintException(data.error);
                            } else {
                                SIIds = data.siIds;
                                SIData = data.siData;
                                SILaboratory = data.laboratory;
                                action();
                            }
                        }
                    }
                }
            });
        }
    }
}

function MakeEhrFieldsReadonly() {
    var $ehrFields = $(
        $("[repeatable-button]")
            .toArray()
            .map(function (e) {
                return $(e).attr("repeatable-button");
            }).filter(function (c) {
                return $('.' + c + '.no-print [moh-ehr], .' + c + '.no-print [moh-ehr-episode]').length > 0
            }).map(function (c) {
                return '[repeatable-button="' + c + '"], .' + c + ':not(.no-print) .cut-repeatable-item';
            }).join(", ")
    );
    $($ehrFields.toArray().filter(function (e) { return $(e).parents('.skip-ehr').length === 0; }))
        .attr("disabled", "disabled")
        .addClass('ehr-field-readonly');
    $("[moh-ehr], [moh-ehr-episode]").each(function (index, element) {
        var $element = $(element);
        if (
            $element.is("[id]")
            && !$element.is(".no-save")
            && $element.parents('.skip-ehr').length === 0
        ) {
            $element.attr("disabled", "disabled").addClass('ehr-field-readonly');
        }
    });
    $(
        $('.moh-ehr-field')
            .toArray()
            .filter(function (e) { return $(e).parents('.skip-ehr').length === 0; })
    ).attr('disabled', 'disabled').addClass('ehr-field-readonly');
    $(document).trigger('moh-ehr-block');
    window.addEventListener("message", function (event) {
        if (event.data.AllowReplace === true) {
            var $ehrFields = $(
                $("[repeatable-button]")
                    .toArray()
                    .map(function (e) {
                        return $(e).attr("repeatable-button");
                    }).filter(function (c) {
                        return $('.' + c + '.no-print [moh-ehr], .' + c + '.no-print [moh-ehr-episode]').length > 0
                    }).map(function (c) {
                        return '[repeatable-button="' + c + '"], .' + c + ':not(.no-print) .cut-repeatable-item';
                    }).join(", ")
            );

            $($ehrFields.toArray().filter(function (e) { return $(e).parents('.skip-ehr').length === 0; }))
                .attr("disabled", null)
                .removeClass('ehr-field-readonly');
            $("[moh-ehr], [moh-ehr-episode]").each(function (index, element) {
                var $element = $(element);
                if (
                    $element.is("[id]")
                    && !$element.is(".no-save")
                    && $element.parents('.skip-ehr').length === 0
                ) {
                    $element.attr("disabled", null).removeClass('ehr-field-readonly');
                }
            });
            $(
                $('.moh-ehr-field')
                    .toArray()
                    .filter(function (e) { return $(e).parents('.skip-ehr').length === 0; })
            ).attr('disabled', null).removeClass('ehr-field-readonly');
            $(document).trigger('moh-ehr-unblock');
            EhrSent = false;
            DisableEhrFields = false;
            window.focus();
        }
    });
}

function replaceSelectWithSpan(select) {
    var span = document.createElement("span");
    var text = select.selectedIndex < 0 ? "" : $(select.options[select.selectedIndex]).text();
    setText(span, text);

    span.style.cssText = select.style.cssText;
    span.className = select.className;

    select.parentNode.replaceChild(span, select);
    if (select.id != undefined) {
        span.id = select.id;
    }
}

function replaceTextareaWithSpan(textarea) {
    var span = document.createElement("span");
    var text = $(textarea).val();//getText(textarea);
    //text = text.replace(/ /g, "&nbsp;");
    text = text.replace(/</g, "&lt;");
    text = text.replace(/&lt;([a-zA-Z /]+( style="[^"]+")?>)/g, "<$1");
    text = text.replace(/\n/g, "<br/>");
    if (CKEDITOR.instances[textarea.id]) {
        text = CKEDITOR.instances[textarea.id].getData();
        try {
            CKEDITOR.instances[textarea.id].destroy();
        } catch (ex) { }
    }
    var id = textarea.id;
    //setText(span, text);
    $(span).html(toBBCode(text));
    //span.style.width = textarea.style.width;
    span.style.cssText = textarea.style.cssText;
    span.className = textarea.className;

    span.style.wordWrap = "break-word";
    span.style.whiteSpace = "normal";
    span.width = textarea.scrollWidth;

    textarea.parentNode.replaceChild(span, textarea);
    span.id = id;
}

function replaceInputWithSpan(input) {
    var span = document.createElement("span");
    var text = $(input).val();
    var id = input.id;
    $(span).text(toBBCode(text));
    // span.style.width = input.style.width;
    span.style.cssText = input.style.cssText;
    span.className = input.className;

    span.style.wordWrap = "break-word";
    span.style.whiteSpace = "normal";

    input.parentNode.replaceChild(span, input);
    span.id = id;
}

function copyToClipboard(text, container) {
    if (text) {
        var copyTextArea = document.createElement("textarea");
        copyTextArea.value = text;
        (container ? container : document.body).appendChild(copyTextArea);
        copyTextArea.select();
        try { document.execCommand('copy'); } catch (ex) { };
        (container ? container : document.body).removeChild(copyTextArea);
    }
}

async function downloadEhrHistory() {
    let resp = await fetchBasicUrlGetText('/MohEhrLog/ElForm_DownloadPatientHistory');
    if (resp) {
        var $dialog = bootbox.alert(resp);
        InitializeTreeViewActions($dialog);
    }
}

function printHtmlForPrintTag(html, values) {
    var printWindow = window.open();
    printWindow.document.write(html);

    values.ids.forEach(function (item) {
        var newElement = $(printWindow.document).find('[id="' + item.id + '"]')[0];
        if (!getText(newElement)) {
            setText(newElement, item.value);
        }
    });
    values.userContainerIds.forEach(function (item) {
        if (item.userContainerFieldId) {
            var newElement = $(printWindow.document).find(`[id="${item.userContainerFieldId}"]`)[0];
            if (!getText(newElement)) {
                setText(newElement, item.value);
            }
        }
    });
    values.copyFromIds.forEach(function (item) {
        var newElement = $(printWindow.document).find('[copy-from-id="' + item.id + '"]')[0];
        if (!getText(newElement)) {
            setText(newElement, item.value);
        }
    });

    while ($(printWindow.document).find('input:not(:checkbox, :radio)').length > 0) {
        var input = $(printWindow.document).find('input:not(:checkbox, :radio)')[0];

        var tempReplace = function (input) {
            var span = printWindow.document.createElement("span");
            var text = $(printWindow.document).find(input).val();
            var id = input.id;
            $(span).text(toBBCode(text));
            // span.style.width = input.style.width;
            span.style.cssText = input.style.cssText;
            span.className = input.className;

            span.style.wordWrap = "break-word";
            span.style.whiteSpace = "normal";

            input.parentNode.replaceChild(span, input);
            span.id = id;
        }
        tempReplace(input);
    }

    printWindow.document.close();
    setTimeout(function () {
        printWindow.print();
        printWindow.close();
        $("[use-inline-editor][id]").each(function (i, e) {
            if (typeof (CKEDITOR.instances[e.id]) == "undefined" && !e.id.endsWith('_')) {
                CKEDITOR.inline(e.id);
            }
        });
        $("[use-inline-editor][copy-from-id]").each(function (i, e) {
            if (typeof (CKEDITOR.instances[e.id]) == "undefined" && !e.id.endsWith('_')) {
                CKEDITOR.inline($(e).attr('copy-from-id'));
            }
        });
    }, 1000);
}

function setPrintTagOnclick(button) {
    button.onclick = function () {
        var $this = $(this);
        if (!ableToSave() && !$this.attr('force-print')) {
            if ($this.attr('print-tag-id')) {
                let messageData = {
                    type: 'printTag',
                    ptid: $this.attr('print-tag-id'),
                    ptc: '',
                    ptu: '',
                    ptg: ''
                };
                let $container = $this.closest('[container-num]');
                if ($container.length > 0) {
                    messageData.ptc = $container.attr('container-num');
                } else {
                    $container = $this.closest('[user-container-user][user-container-guid]');
                    if ($container.length > 0) {
                        messageData.ptu = $container.attr('user-container-user');
                        messageData.ptg = $container.attr('user-container-guid');
                    }
                }
                let $tempDiv = $('<div class="print-tag-iframe-container" style="display: none;"></div>');
                $tempDiv.append(`<iframe src="${location.href}"></iframe>`);
                $('body').append($tempDiv);
                $tempDiv.find('iframe').data('printTagData', messageData);
                setTimeout(function () {
                    $tempDiv.remove();
                }, 30000);
            }
            return;
        }
        var printFunction = function () {
            $this.trigger('custom_before_print');
            $(document).trigger('custom.before.print');
            $(document).trigger('custom_before_print');

            var $repeatableButtons = $("[repeatable-button]");
            var containers = $repeatableButtons.toArray().map(function (element) {
                var $element = $(element);
                var containerClass = $element.attr("repeatable-button");
                var $cotnainerTemplate = $('.' + containerClass + '.no-print:not([container-num])');
                return $cotnainerTemplate.length > 0 ? $cotnainerTemplate[0] : null;
            }).filter(function (e) { return e != null; });

            var selector = $this.attr('print-tag');
            var tags = $(selector);
            if (containers.length > 0 && tags.length > 0) {
                tags = $(
                    tags
                        .toArray()
                        .filter(function (e) {
                            return $(e).parents().toArray().every(function (p) { return containers.indexOf(p) === -1; })
                                && $(e).parents().toArray().every(function (p) { return !$(p).hasClass('repeatable-section-deleted'); });
                        })
                );
            }
            if ($this.hasClass('print-tag-repeatable-container')) {
                tags = tags.add($this.parents('[container-num]'));
            }
            if ($this.hasClass('print-tag-user-container')) {
                tags = $(selector + ':not([user-container-user][user-container-guid]):not([user-container-template-name])');
                tags = tags.add($this.parents('[user-container-user][user-container-guid]'));
            }
            if (tags.length > 0) {
                function valueOfUserContainerElement(element) {
                    if (element.getAttribute('user-container-id')) {
                        let container = element.closest('[user-container-guid][user-container-user]');
                        if (container) {
                            let originalElement = document.querySelector(`[user-container-guid="${container.getAttribute('user-container-guid')}"][user-container-user="${container.getAttribute('user-container-user')}"] [user-container-id="${element.getAttribute('user-container-id')}"]`);
                            if (originalElement) {
                                return getText(originalElement);
                            }
                        }
                    }
                    return null;
                }
                var div = $('<div>');
                div.append(tags.clone());
                div.find('select option').remove();
                div.find('select[id], select[user-container-id]').each(function (index, element) {
                    if ($(element).is('[user-container-id]')) {
                        let container = element.closest('[user-container-guid][user-container-user]');
                        if (container) {
                            let originalSelectedOption = $(`[user-container-guid="${container.getAttribute('user-container-guid')}"][user-container-user="${container.getAttribute('user-container-user')}"] [user-container-id="${element.getAttribute('user-container-id')}"] option:selected`);
                            if (originalSelectedOption && originalSelectedOption.length > 0) {
                                element.appendChild(originalSelectedOption[0].cloneNode(true));
                            }
                        }
                    } else {
                        tags.find('[id="' + $(element).attr('id') + '"] option:selected').clone().appendTo(element);
                    }
                });
                div.find('select[copy-from-id]').each(function (index, element) {
                    tags.find('[copy-from-id="' + $(element).attr('copy-from-id') + '"] option:selected').clone().appendTo(element);
                });
                ChangeElementForPrint(div);
                div.find('input:radio:checked, input:checkbox:checked').attr('checked', 'checked');
                div.find('input:text[id]').each(function (index, element) {
                    $(element).attr('value', tags.find('[id="' + $(element).attr('id') + '"]').val());
                });
                div.find('input:text[user-container-id]').each(function (index, element) {
                    let container = $(element).closest('[user-container-guid][user-container-user]');
                    if (container) {
                        $(element).attr('value', valueOfUserContainerElement(element));
                    }
                });
                div.find('input:text[copy-from-id]').each(function (index, element) {
                    $(element).attr('value', $(tags.find('[copy-from-id="' + $(element).attr('copy-from-id') + '"]')[0]).val());
                });
                div.append('<style>@media print { .only-print, .print-only { display: block !important; } }</style>');

                try {
                    var trs = div[0].getElementsByTagName("tr");
                    for (var i = 0; i < trs.length; i++) {
                        if ($(trs[i]).attr('autohide') === undefined)
                            continue;
                        var hide = true;
                        var elements = $(trs[i]).find("textarea[id],input[type=text][id],select[id],span[id]:not(.no-save)");
                        var len = elements.length;
                        var count = 0;
                        for (var j = 0; j < len; j++) {
                            var el = elements[j];
                            if (el.tagName.toLowerCase() == "tr") {
                                count = 0;
                                hide = false;
                                break;
                            } else if (getText(el) != "") {
                                count++;
                                hide = false;
                                break;
                            } else if (getText(el) == "") {
                                count++;
                            }
                        }

                        if (hide && count > 0) {
                            trs[i].style.display = "none";
                        } else {
                            trs[i].style.display = "";
                        }
                    }
                }
                catch (e) { }

                var values = {};
                values.ids = tags.find("[id]").toArray().map(function (element) {
                    var originalValue = getText(element);
                    return {
                        id: element.id,
                        value: originalValue
                    };
                });
                values.userContainerIds = tags.find("[user-container-id]").toArray().map(function (element) {
                    var originalValue = getText(element);
                    let container = element.closest('[user-container-guid][user-container-user]');
                    let userContainerFieldId = container
                        ? `${container.getAttribute('user-container-user')}_${container.getAttribute('user-container-guid')}_${$(element).attr('user-container-id')}`
                        : null;
                    if (container) {
                        let newElement = div.find(`[user-container-guid="${container.getAttribute('user-container-guid')}"][user-container-user="${container.getAttribute('user-container-user')}"] [user-container-id="${$(element).attr('user-container-id')}"]`);
                        newElement.attr('id', userContainerFieldId);
                        setText(newElement[0], originalValue);
                    }
                    return {
                        containerSelector: container
                            ? `[user-container-guid="${container.getAttribute('user-container-guid')}"][user-container-user="${container.getAttribute('user-container-user')}"]`
                            : null,
                        userContainerFieldId: userContainerFieldId,
                        id: $(element).attr('user-container-id'),
                        value: originalValue
                    };
                }).filter(function (item) { return item.containerSelector; });
                values.copyFromIds = tags.find("[copy-from-id]").toArray().map(function (element) {
                    var originalValue = getText(element);
                    return {
                        id: element.id,
                        value: originalValue
                    };
                });
                if ($this.attr('force-print') && (window.parent || window.opener)) {
                    (window.parent || window.opener).postMessage({
                        type: 'printTagHtml',
                        html: div.html(),
                        values: values
                    });
                } else {
                    printHtmlForPrintTag(div.html(), values);
                }
            }
        };
        if ($this.attr('force-print') || skipSaveBeforePrint()) {
            printFunction();
            return;
        }
        Save(3, printFunction);
    };
}

function getStaticData(settings) {
    if (!settings || !settings.name || !settings.onSuccess) {
        return;
    }
    $.ajax({
        async: settings.sync !== true,
        type: 'post',
        url: getUrl('SI/GetStaticFields'),
        data: {
            identifyName: IdentifyName,
            userId: UserId,
            name: settings.name,
            subDirectory: settings.subDirectory
        },
        success: function (resp) {
            if (resp) {
                if (!resp.success && resp.message) {
                    if (settings.onError) {
                        settings.onError(resp.message);
                    }
                } else if (resp.success && resp.fields && typeof (resp.fields) === typeof ({})) {
                    settings.onSuccess(resp.fields);
                }
            }
        },
        error: function (jqXHR, textStatus, errorThrown) {
            if (!settings.onError) {
                return;
            }
            if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
                errorThrown = jqXHR.responseJSON.message;
            }
            settings.onError('დაფიქსირდა შეცდომა: ' + errorThrown);
        }
    });
}

function saveStaticData(settings) {
    if (!settings || !settings.name || !settings.fields) {
        return;
    }
    $.ajax({
        type: 'post',
        url: getUrl('SI/SaveStaticFields'),
        data: {
            identifyName: IdentifyName,
            userId: UserId,
            name: settings.name,
            subDirectory: settings.subDirectory,
            fields: settings.fields
        },
        success: function (resp) {
            if (resp && !resp.success && resp.message) {
                if (settings.onError) {
                    settings.onError(resp.message);
                }
            }
        },
        error: function (jqXHR, textStatus, errorThrown) {
            if (settings.onError) {
                if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
                    errorThrown = jqXHR.responseJSON.message;
                }
                settings.onError('დაფიქსირდა შეცდომა: ' + errorThrown);
            }
        }
    });
}

window.staticFormName = '';
window.staticFormSubDirectory = '';
function loadStaticFields(name, subDirectory, savedFields, sync) {
    window.staticFormName = name;
    window.staticFormSubDirectory = subDirectory;
    getStaticData({
        sync: sync,
        name: name,
        subDirectory: subDirectory,
        onSuccess: function (fields) {
            $('input[type=checkbox][static-id]').attr('checked', false);
            $('input[static-id], textarea[static-id]').val('');
            $('textarea[static-id]').text('');
            var staticIds = Object.keys(fields);
            for (var i = 0; i < staticIds.length; i++) {
                var staticId = staticIds[i];
                var value = fields[staticId];
                addStaticRepeatableContainerByField(staticId, savedFields);
                let $element = $('input[static-id="' + staticId + '"], textarea[static-id="' + staticId + '"]');
                if (value) {
                    $('input[type=checkbox][static-id="' + staticId + '"]').attr('checked', 'checked');
                    $element.val(value);
                    $('textarea[static-id="' + staticId + '"]').text(value);
                }

                if (
                    ConfirmStatus == 1
                    && $element.is('[id]')
                    && $element.attr('id') && Elements[$element.attr('id')]
                ) {
                    setText($element[0], GeoTimes_To_Unicode(Elements[$element.attr('id')].HtmlDecode()));
                }
            }
            if (ConfirmStatus == 1) {
                [...$('[static-id]')]
                    .filter(e => !staticIds.includes($(e).attr('static-id')))
                    .filter(e => e && e.id && Elements[e.id])
                    .map(e => setText(e, GeoTimes_To_Unicode(Elements[e.id].HtmlDecode())));
            }
            $('[static-container-name][static-container-num] .textarea-initialized').trigger('autoresize');
            $(document).trigger('after-load-static');
        },
        onError: function (message) { bootbox.alert(message); }
    });
}

function saveStaticFields() {
    if (!window.staticFormName) {
        return;
    }
    var getValue = function ($e) {
        if ($e.is('input[type=checkbox]')) {
            return $e.is(':checked');
        } else if ($e.is('span')) {
            return $e.text();
        }
        return $e.val();
    };
    var fields = $('[static-id]')
        .toArray()
        .filter(function (e) {
            var staticId = $(e).attr('static-id');
            return staticId
                && staticId.length > 0
                && staticId[staticId.length - 1] !== '_'
                && getValue($(e));
        })
        .map(function (e) { var res = {}; res[$(e).attr('static-id')] = getValue($(e)); return res; })
        .reduce(function (t, c) { return Object.assign(t, c) }, {});
    saveStaticData({
        name: window.staticFormName,
        subDirectory: window.staticFormSubDirectory || null,
        fields: fields,
        onError: function (message) { bootbox.alert(message); }
    });
    $(document).trigger('save-static');
}

function bodyContextMenuResult() {
    return $('.si-button-menu').is(':visible')
        && getOriginalContextmenu();
}

function PriceToText(price) {
    if (!/^\d+(\.\d+)?$/.test(price)) {
        return null;
    }
    var gel = parseInt(+price);
    var tetri = price.indexOf('.') > -1 ? price.split('.')[1] : '0';
    if (tetri.length > 2) {
        tetri = tetri.substring(0, 2) + '.' + tetri.substring(2);
    }
    return IntegerToText(gel) + " ლარი " + Math.round(+tetri) + " თეთრი";
}

function IntegerToText(n) {
    var simpleMap = {
        0: "ნოლი",
        1: "ერთი",
        2: "ორი",
        3: "სამი",
        4: "ოთხი",
        5: "ხუთი",
        6: "ექვსი",
        7: "შვიდი",
        8: "რვა",
        9: "ცხრა",
        10: "ათი",
        11: "თერთმეტი",
        12: "თორმეტი",
        13: "ცამეტი",
        14: "თოთხმეტი",
        15: "თხუთმეტი",
        16: "თექვსმეტი",
        17: "ჩვიდმეტი",
        18: "თვრამეტი",
        19: "ცხრამეტი"
    };
    var tenMap = {
        2: "ოც",
        4: "ორმოც",
        6: "სამოც",
        8: "ოთხმოც"
    };
    var hundredMap = {
        1: "",
        2: "ორ",
        3: "სამ",
        4: "ოთხ",
        5: "ხუთ",
        6: "ექვს",
        7: "შვიდ",
        8: "რვა",
        9: "ცხრა"
    };
    var groupOf3ZerosNames = {
        1: "ათას",
        2: "მილიონ",
        3: "მილიარდ",
        4: "ტრილიონ",
        5: "კვადრილიონ"
    };
    var text = "";
    for (var i = +Object.keys(groupOf3ZerosNames).sort(function (a, b) { return b - a; })[0]; groupOf3ZerosNames[i]; i--) {
        var powerOfTen = Math.pow(10, i * 3);
        if (n >= powerOfTen) {
            text += IntegerToText(parseInt(n / powerOfTen)) + groupOf3ZerosNames[i];
            n -= parseInt(n / powerOfTen) * powerOfTen;
            if (n === 0) {
                text += "ი";
            }
        }
    }
    if (n > 0) {
        var hundred = parseInt(n / 100);
        if (hundred > 0) {
            n -= hundred * 100;
            text += hundredMap[hundred] + "ას";
            if (n == 0) {
                text += "ი";
            } else {
                text += IntegerToText(n);
            }
        } else {
            if (n >= 20) {
                var ten = parseInt(n / 10);
                text += tenMap[ten - ten % 2];
                if (n > ((ten - ten % 2) * 10)) {
                    text += "და";
                    text += simpleMap[n - ((ten - ten % 2) * 10)];
                } else {
                    text += "ი";
                }
            } else {
                text += simpleMap[n];
            }
        }
    }

    return text;
}

function getFormNumerationData(forSave) {
    var attrName = forSave ? 'form-numeration-save' : 'form-numeration';
    var $formNumeration = $('[' + attrName + ']');
    if ($formNumeration.length === 0) {
        return null;
    }
    var name = $formNumeration.attr(attrName);
    if (!name) {
        return null;
    }
    if ($formNumeration.hasClass('with-place')) {
        name = 'p_' + Place + '_' + name;
    }
    var startNumber = $formNumeration.attr('start-number') || null;
    return { name: name, startNumber: startNumber };
}

async function loadFormNumerationNumber() {
    if (
        (ConfirmStatus == 0 && $('[form-numeration-save]').length === 0)
        || $('[form-numeration], [form-numeration-save]').length === 0
    ) {
        return;
    }
    var formNumerationElement = $('[form-numeration], [form-numeration-save]');
    let resposne = await fetchBasicUrlGetJson('/ElForm/GetFormNumeration', { data: { identifyName: IdentifyName } });
    if (resposne && resposne.hasError === false) {
        if (resposne.data > 0) {
            setText(formNumerationElement[0], resposne.data);
        }
    } else if (resposne && resposne.message) {
        PrintException(`[${resposne.error}] ${resposne.message}`);
    }
}

function loadTransferFields(options) {
    if (!options) {
        options = {};
    }
    var action = function () {
        var searchParam = new URLSearchParams(window.location.search);
        $.ajax({
            async: options.sync !== true,
            type: 'POST',
            url: getUrl('SI/GetTransferFields'),
            data: {
                place: Place,
                identifyName: IdentifyName,
                fromIdentifyName: searchParam.get('tid'),
                tHistoryCode: searchParam.get('tHisCode') || 0,
            },
            success: function (fields) {
                if (fields && Object.keys(fields).length > 0) {
                    load.blockScope(function () {
                        var fieldIds = Object.keys(fields);
                        var normalFieldIds = fieldIds.filter(function (f) { return !/^.+_\d+$/.test(f); });
                        for (var i = 0; i < normalFieldIds.length; i++) {
                            var fieldId = normalFieldIds[i];
                            var field = fields[fieldId];

                            var element = getId(fieldId);
                            if (element) {
                                var $element = $(element);
                                if (options.targetClass && !$element.hasClass(options.targetClass)) {
                                    continue;
                                }
                                if ($element.hasClass("no-load") && RequestElements[fieldId]) {
                                    continue;
                                } else if (!$element.hasClass("no-save")) {
                                    setText(element, GeoTimes_To_Unicode(field.HtmlDecode()), true);
                                    if (element.onkeyup) {
                                        element.onkeyup();
                                    }
                                    if (element.onchange) {
                                        element.onchange();
                                    }
                                    $element.trigger("keyup").trigger("change");
                                }
                            }
                        }

                        if (options.includeRepeatable === true) {
                            var repeatableFieldIds = fieldIds.filter(function (f) { return /^.+_\d+$/.test(f); });
                            var repeatableButtonSelector = '[repeatable-button]';
                            if (options.targetClass) {
                                repeatableButtonSelector += '.' + options.targetClass;
                            }
                            $(
                                $(repeatableButtonSelector)
                                    .toArray()
                                    .map(function (e) { return '.' + $(e).attr('repeatable-button') + '[container-num]'; })
                                    .join(', ')
                            ).remove();
                            $(repeatableButtonSelector).each(function (index, element) {
                                var $button = $(element);
                                var templateClass = $button.attr('repeatable-button');
                                var $template = $('.' + templateClass);
                                var templateFieldIds = $template.find('[id].no-save').toArray().map(function (e) { return e.id; });
                                var fieldsToLoad = repeatableFieldIds
                                    .filter(function (rf) {
                                        return templateFieldIds.some(function (tf) {
                                            return tf.length < rf.length
                                                && tf === rf.substring(0, tf.length)
                                                && /^_\d+$/.test(rf.substring(tf.length - 1));
                                        });
                                    });
                                var numbers = fieldsToLoad.map(function (f) {
                                    return +f.substring(f.lastIndexOf('_') + 1);
                                }).filter(function (n, i, arr) { return arr.indexOf(n) === i; });
                                for (var i = 0; i < numbers.length; i++) {
                                    var number = numbers[i];
                                    var result = OnRepeatableButtonClick($button, number);
                                    if (result.$container) {
                                        var $fields = result.$container.find('[id]');
                                        for (var j = 0; j < $fields.length; j++) {
                                            var $field = $($fields[j]);
                                            var fieldId = $field.attr('id');
                                            if (fieldId && fields[fieldId]) {
                                                setText($field[0], GeoTimes_To_Unicode(fields[fieldId].HtmlDecode()), true);
                                                if ($field.onkeyup) {
                                                    $field.onkeyup();
                                                }
                                                if ($field.onchange) {
                                                    $field.onchange();
                                                }
                                                $field.trigger("keyup").trigger("change");
                                            }
                                        }
                                    }
                                }
                            });
                        }
                    });
                }
            }
        });
    };

    if (options.confirmText) {
        bootbox.confirm({
            message: options.confirmText,
            callback: function (result) {
                if (result) {
                    action();
                }
            }
        });
    } else {
        action();
    }
}

function RestorePreviousHistory() {
    if (ConfirmStatus == 1) {
        return;
    }
    var showPreviousHistory = function (data) {
        var liStyle = 'background-color: lightblue; cursor: pointer; margin: 2px; padding: 3px; border-radius: 10px;';
        var listItems = data.map(function (i) {
            return '<li style="' + liStyle + '">' + moment(i.ConfirmDatetime).format('DD/MM/YYYY HH:mm') + '</li>';
        }).join('');
        var $dialog = bootbox.dialog({
            message: '<ul>' + listItems + '</ul>'
        });
        $dialog.on('shown.bs.modal', function () {
            $dialog.find('li').click(function () {
                var index = $(this).index();
                var item = data[index];

                // restore basic fields
                $('.prev-history-field').each(function () {
                    var value = item.Fields[this.id];
                    if (value) {
                        setText(this, value);
                    }
                });

                // restore repeatable fields
                var repeatableFieldIds = Object.keys(item.Fields)
                    .filter(function (i) {
                        return /_\d+$/.test(i);
                    });
                $('[repeatable-button].prev-history-repeatable').each(function () {
                    var $button = $(this);
                    var templateClass = $button.attr('repeatable-button');
                    $('[container-num].' + templateClass + ':not(.other-users-container) .cut-repeatable-item').trigger('click', true);
                    var ids = $('.' + templateClass + ':not([container-num]) [id].no-save')
                        .toArray()
                        .map(function (i) { return i.id; });

                    var repeatableNumbers = repeatableFieldIds
                        .filter(function (i) {
                            return ids.indexOf(i.replace(/_\d+$/, '_')) !== -1;
                        }).map(function (i) {
                            return i.replace(/.*_/, '');
                        }).filter(function (i, index, self) {
                            return self.indexOf(i) === index;
                        });
                    repeatableNumbers.forEach(function (i) {
                        var resp = OnRepeatableButtonClick($button);
                        ids.forEach(function (id) {
                            var $input = $('#' + id + resp.num);
                            var value = item.Fields[id + i];
                            if (value && $input.length) {
                                setText($input[0], value);
                            }
                        });
                    });
                });

                bootbox.hideAll();
            });
        });
    };

    fetch(
        getUrl('SI/GetDataOfPreviousHistories'),
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: $.param({
                baseUrl: baseUrl,
                identifyName: IdentifyName,
            })
        }
    ).then(function (response) {
        return response.json();
    }).then(function (data) {
        if (data.length) {
            showPreviousHistory(data);
        }
    });
}

function DropdownForRepeatableFromAnotherForm(options) {
    if (
        !options
        || !options.formName
        || !options.searchIdPrefix
        || !options.dropdownTextTemplate
        || !options.targetContainerClass
        || !options.targetDropdownClass
        || !options.repeatableTextTargetClass
    ) {
        return;
    }
    fetch(getUrl('SI/GetHistoryFormFields'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: $.param({
            place: Place,
            historyCode: HistoryCode,
            formName: options.formName
        })
    }).then(function (r) { r.json(); })
        .then(function (data) {
            if (data) {
                var listOfSearchIds = Object.keys(data).filter(function (id) {
                    return id.length > options.searchIdPrefix
                        && id.substring(0, options.searchIdPrefix.length) === options.searchIdPrefix
                        && /^\d+$/.test(id.substring(options.searchIdPrefix.length));
                });
                var dropdownData = listOfSearchIds.map(function (id) {
                    var num = +id.substring(options.searchIdPrefix.length);
                    var text = options.dropdownTextTemplate
                        .replace(/\{([^}]+)\}/g, function (search, par) {
                            var parId = par + num;
                            if (data[parId]) {
                                return data[parId];
                            }
                            return '';
                        });
                    return {
                        num: num,
                        text: text
                    };
                });

                var $repeatableButton = $('[repeatable-button="' + options.targetContainerClass + '"]');
                var $dropdown = $('.' + options.targetDropdownClass);
                if ($dropdown.length === 1) {
                    $dropdown.empty();
                    $dropdown.append($('<option>', {
                        value: '0',
                        text: ' '
                    }));
                    dropdownData.forEach(function (d) {
                        $dropdown.append($('<option>', {
                            value: d.num.toString(),
                            text: d.text
                        }));
                    });
                    $dropdown.on('change', function () {
                        var selectedNum = $(this).val();
                        if (
                            selectedNum
                            && +selectedNum > 0
                            && $('[container-num="' + selectedNum + '"].' + options.targetContainerClass).length === 0
                        ) {
                            OnRepeatableButtonClick($repeatableButton, selectedNum);
                        }
                    });
                }

                function setContainerTextAndRemoveFromDropdown($container, num) {
                    var dropdownItem = dropdownData.filter(function (d) { return d.num === num; });
                    if (dropdownItem.length === 1) {
                        $container.find('.' + options.repeatableTextTargetClass).text(dropdownItem[0].text);
                        $dropdown.find('option[value="' + num + '"]').hide();
                    } else {
                        $container.find('.' + options.repeatableTextTargetClass).text('');
                    }

                    // set dropdown to empty
                    $dropdown.val('0');
                }

                // set text on section add
                $repeatableButton.on('section.added', function (event, num, $container) {
                    setContainerTextAndRemoveFromDropdown($container, num);
                });

                // set text for existing containers
                $('[container-num].' + options.targetContainerClass).each(function (index, element) {
                    var $container = $(element);
                    var num = $container.attr('container-num');
                    setContainerTextAndRemoveFromDropdown($container, num);
                });
            }
        }).catch(function () { });
}

function calculateAge(fromDate, toDate) {
    if (toDate) toDate = new Date(toDate);
    else toDate = new Date();

    fromDate = new Date(fromDate);
    let ydiff = toDate.getFullYear() - fromDate.getFullYear();
    let m = [toDate.getMonth(), fromDate.getMonth()];
    let mdiff = m[0] - m[1];
    let d = [toDate.getDate(), fromDate.getDate()];
    let ddiff = d[0] - d[1];

    if (mdiff < 0 || (mdiff === 0 && ddiff < 0)) --ydiff;
    if (mdiff < 0) mdiff += 12;
    if (ddiff < 0) {
        fromDate.setMonth(m[1] + 1, 0);
        ddiff = fromDate.getDate() - d[1] + d[0];
        mdiff = mdiff ? mdiff - 1 : 11;
    }
    return {
        years: ydiff,
        months: mdiff,
        days: ddiff
    };
}

function getElFormSign_NumerationName() {
    if (!baseUrl || ConfirmStatus == 0) {
        return;
    }
    let $signNumerationNumber = $('[parameter-name="signNumerationNumber"]');
    if ($signNumerationNumber.length === 0) {
        return;
    }
    return $signNumerationNumber.attr('numeration-name');
}
function canOpenElFormSignPad() {
    return !!(window.SignPad && baseUrl && ConfirmStatus == 1 && IdentifyName);
}
function openElFormSignPad() {
    if (!canOpenElFormSignPad()) {
        return;
    }
    var url = baseUrl;
    if (url[url.length - 1] != "/") {
        url += "/";
    }
    window.open(url + 'elform-sign-pad?identifyName=' + encodeURIComponent(IdentifyName) + '&diagnosisNumber=' + (DiaN || ''));
}
function createNewElFormSignDocument() {
    let numerationName = getElFormSign_NumerationName();
    if (!numerationName) {
        return;
    }
    window.open(baseUrl + '/elform-pdf-sign?numerationName=' + numerationName + '&identifyName=' + IdentifyName + '&historyCode=' + HistoryCode + '&diagnosisNumber=' + DiaN + '&researchCode=' + ResearchCode);
}

/**
 * Options metadata for ChooseListAsync function
 * @property {string} title - The title of the dialog
 * @property {any} data - The data to be used
 * @property {Function} dataSelector - A function to select items data
 * @property {Object[]} filters - An array of filter objects
 * @property {string} filters.type - The type of the filter
 * @property {string} filters.name - The name of the filter
 * @property {string} filters.title - The title of the filter
 * @property {string} filters.value - The value of the filter
 * @property {Object[]} filters.items - An array of items for the filter
 * @property {string} filters.items.value - The value of the item
 * @property {string} filters.items.text - The text of the item
 * @property {Object} filters.attributes - Additional attributes for the filter
 * @property {Function} valueSelector - A function to select value
 * @property {Function} nameSelector - A function to select name to display
 * @property {Function} onLoad - A function to be called on load
 * @property {Object[]} itemActions - An array of item action objects
 * @property {string} itemActions.name - The name of the item action
 * @property {string} itemActions.glyphicon - The glyphicon of the item action
 * @property {string} itemActions.title - The title of the item action
 * @property {string} itemActions.color - The color of the item action
 * @property {Function} itemActions.callback - A function to be called on item action
 * @property {string} dialogClassName - The class name of the dialog
 * @property {string} descriptionHtml - The HTML description
 * @property {Function} onDialogShow - A function to be called on dialog show
 * @property {boolean} multiSelect - A boolean indicating if multiple selection is allowed
 */
function ChooseListAsync(options) {
    return new Promise((resolve, reject) => {
        if (!options.dataSelector) {
            options.dataSelector = d => d;
        }
        let filterHtml = options.filters
            ? `<div class="wm-choose-list-filter-container">${options.filters.map(f => {
                let attributes = f.attributes ? Object.keys(f.attributes).map(attr => `${attr}="${f.attributes[attr]}"`).join(" ") : "";
                if (f.type == "text") {
                    return `<input name="${f.name}" class="form-control wm-choose-list-filter-text" ${attributes}
                    title="${f.title ? f.title : ""}" placeholder="${f.title ? f.title : ""}" value="${f.value ? f.value : ""}" />`;
                } else if (f.type == "dropdown") {
                    let optionsHtml = f.items.map(i => `<option value="${i.value}">${i.text}</option>`).join("");
                    return `<select name="${f.name}" class="form-control select2 wm-dropdown wm-choose-list-filter-dropdown"
                    title="${f.title ? f.title : ""}" placeholder="${f.title ? f.title : ""}" ${attributes}
                    initial-value="${f.value ? f.value : ""}">${optionsHtml}</select>`;
                }
                return "";
            }).join("")}</div>`
            : "";
        function getListItemsHtml() {
            let filters = options.filters
                ? options.filters.filter(f => f.value).reduce((acc, cur, i) => { acc[cur.name] = cur.value; return acc; }, {})
                : {};
            let filteredData = options.dataSelector(options.data, filters);
            return filteredData.map((item, index) => {
                let value = options.valueSelector(item);
                if (value === null) {
                    return `<div>&nbsp;</div>`;
                }
                let name = options.nameSelector(item);
                let itemActionsHtml = !options.itemActions ? null : options.itemActions.map(
                    a => {
                        let title = a.title ? `title="${a.title}"` : "";
                        let styleColor = a.color ? `color: ${a.color};` : "";
                        let styles = `style="${styleColor}"`;
                        return `<span class="glyphicon glyphicon-${a.glyphicon} wm-clickable" name="${a.name}" data-value="${value}" ${title} ${styles}></span>`
                    }
                ).join("");
                let actionSize = 14;
                let actionsSize = options.itemActions ? options.itemActions.length * actionSize : 0;
                let actionsSpan = actionsSize > 0 ? `<span style="float: right; font-size: ${actionSize}px;">${itemActionsHtml}</span>` : "";
                let itemHtml = `<span class="wm-clickable wm-choose-list-item-text" style="width: calc(100% - ${actionsSize}px)">${name}</span>${actionsSpan}`;
                let itemPaddingStyle = 'padding: 5px;';
                if (options.multiSelect) {
                    itemHtml = `<label class="wm-clickable wm-choose-list-item-label"><input type="checkbox" class="wm-choose-list-item-checkbox" value="${value}" ${options.defaultSelectAll ? 'checked' : ''} />${itemHtml}</label>`;
                    itemPaddingStyle = '';
                }
                return `<div class="wm-clickable wm-choose-list-item ${(index + 1) % 2 == 0 ? "even" : "odd"}" data-value="${value}" style="${itemPaddingStyle}">${itemHtml}</div>`;
            }).join("");
        }

        let messageHtml = filterHtml + '<div class="list-items">' + getListItemsHtml() + '</div>';

        if (options.multiSelect) {
            messageHtml = `<div><label class="wm-clickable wm-choose-list-item-label"><input type="checkbox" class="wm-choose-list-select-all-checkbox" ${options.defaultSelectAll ? 'checked' : ''} /> ყველას მონიშვნა</label></div>${messageHtml}`;
        }
        if (options.descriptionHtml) {
            messageHtml = `<div class="wm-choose-list-description">${options.descriptionHtml}</div>${messageHtml}`;
        }
        let dialogOptions = {
            message: messageHtml,
            title: options.title || 'აირჩიეთ'
        };
        if (options.dialogClassName) {
            dialogOptions.className = options.dialogClassName;
        }
        if (options.multiSelect) {
            dialogOptions.buttons = {
                ok: {
                    label: options.saveButtonTitle || 'არჩევა',
                    className: "btn-success",
                    callback: () => {
                        if ($dialog) {
                            let values = $dialog.find('.wm-choose-list-item-checkbox:checked:visible')
                                .toArray()
                                .map(e => $(e).val());
                            bootbox.hideAll();
                            resolve(options.data.filter(item => values.indexOf(options.valueSelector(item)) > -1));
                        }
                    }
                },
                cancel: {
                    label: 'დახურვა'
                }
            };
        }
        $dialog = bootbox.dialog(dialogOptions);

        $dialog.on("shown.bs.modal", event => {
            $("body").addClass("modal-open");
            if (options.onLoad) {
                options.onLoad($dialog);
            }
            let isClearClicked = false;
            $dialog.find(".wm-choose-list-filter-dropdown").on('select2:opening', function (e) {
                if (isClearClicked) {
                    e.preventDefault();
                }
            }).on('select2:unselect', function (e) {
                isClearClicked = true;
            });
            if (options.onDialogShow) {
                options.onDialogShow($dialog);
            }
        });

        let itemSelected = false;
        if (options.multiSelect) {
            $dialog.on("click", ".wm-choose-list-select-all-checkbox", event => {
                let $checkboxes = $dialog.find('.wm-choose-list-item-checkbox:visible');
                if (event.target.checked) {
                    $checkboxes.prop('checked', true);
                } else {
                    $checkboxes.removeAttr('checked');
                }
            });
        } else {
            $dialog.on("click", ".wm-choose-list-item", event => {
                itemSelected = true;
                let value = $(event.currentTarget).data("value");
                bootbox.hideAll();
                resolve(options.data.find(item => value == options.valueSelector(item)));
            });
        }
        function applyFilter() {
            let filters = options.filters
                ? options.filters.filter(f => f.value).reduce((acc, cur, i) => { acc[cur.name] = cur.value; return acc; }, {})
                : {};
            $dialog.find(`.wm-choose-list-item`).hide();
            options
                .dataSelector(options.data, filters)
                .forEach(item => {
                    let value = options.valueSelector(item);
                    let $item = $dialog.find(`.wm-choose-list-item[data-value="${value}"]`);
                    if ($item.length) {
                        $item.show();
                    }
                });
        }
        $dialog.on("change", ".wm-choose-list-filter-text", event => {
            let $this = $(event.target);
            let thisFilter = options.filters.find(i => i.name == $this.attr("name"));
            if (thisFilter) {
                thisFilter.value = $this.val() || null;
            }
            applyFilter();
        });
        $dialog.on("change", ".wm-choose-list-filter-dropdown", event => {
            let $this = $(event.target);
            $this.select2("close");
            let thisFilter = options.filters.find(i => i.name == $this.attr("name"));
            if (thisFilter) {
                thisFilter.value = $this.val() || null;
            }
            applyFilter();
        });

        $dialog.on("hidden.bs.modal", event => {
            if (!itemSelected) {
                reject();
            }
        });

        if (options.itemActions && options.itemActions.length > 0) {
            for (let i = 0; i < options.itemActions.length; i++) {
                let action = options.itemActions[i];
                if (action.callback) {
                    $dialog.on("click", `[name="${action.name}"]`, event => {
                        event.stopPropagation();
                        event.preventDefault();
                        let value = $(event.currentTarget).data("value");
                        let item = options.data.find(item => value == options.valueSelector(item));
                        if (action.callback($dialog, $(event.currentTarget).closest(".wm-choose-list-item"), item)) {
                            bootbox.hideAll();
                        }
                    });
                }
            }
        }
    });
}

function generateCustomNumeration(button) {
    if (!ableToSave()) {
        return;
    }
    var $button = $(button);
    var $container = $button.closest('[container-num]');
    var $select = $container.find('.' + $button.attr('select-class'));
    var $text = $container.find('.' + $button.attr('text-class'));
    var $number = $container.find('.' + $button.attr('number-class'));
    if (
        $select.length !== 1
        || $text.length !== 1
        || $number.length !== 1
        || getText($text[0])
        || getText($number[0])
    ) {
        return;
    }
    var $option = $select.find('option:selected');
    if ($option.length !== 1) {
        return;
    }
    var requestData = {
        identifyName: IdentifyName,
        numerationName: $select.val(),
        force: true,
        startNumber: $option.attr('start-number') || null
    };
    if (!requestData.numerationName) {
        return;
    }
    fetch(getUrl("SI/AddFormNumeration"), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: $.param(requestData),
    }).then(function (response) {
        return response.json();
    }).then(function (data) {
        if (data && data.success) {
            setText($text[0], requestData.numerationName);
            setText($number[0], data.number);
            Save_Click();
        } else {
            PrintException(data.message);
        }
    });
}


async function generateCustomNumerationWithDialog(button) {
    if (ConfirmStatus > 0 && !$(button).hasClass('allow-after-confirm')) {
        return;
    }
    if (!ableToSave()) {
        return;
    }
    var $button = $(button);
    var $container = $button.closest('[container-num]');
    if ($container.length === 0) {
        $container = $(document);
    }
    var $text = $container.find('.' + $button.attr('text-class'));
    var $number = $container.find('.' + $button.attr('number-class'));
    var $dates = $container.find('.' + $button.attr('date-class'));
    var confirmText = $button.attr('confirm-text');
    var options = $button.attr('options');
    if (!options) {
        return;
    }
    options = options.split(';').filter(function (t) { return t; });
    var prefix = $button.attr('prefix') || '';
    if (
        (!prefix && options.length > 1)
        || $text.length !== 1
        || getText($text[0])
        || $number.length !== 1
        || getText($number[0])
    ) {
        return;
    }

    var $firstDate = $dates.length > 0 ? $($dates[0]) : null;
    var firstDateValue = $firstDate ? $firstDate.val() : null;
    var firstDateYear = /^\d{2}\/\d{2}\/\d{4}$/.test(firstDateValue)
        ? +firstDateValue.split('/')[2]
        : /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(firstDateValue)
            ? +firstDateValue.split(' ')[0].split('/')[2]
            : null;

    var year = null;
    if (firstDateYear) {
        year = firstDateYear;
    } else {
        var skipYear = $button.hasClass('skip-year');
        if (!skipYear) {
            year = await getCurrentYear();
            if (!year || isNaN(year)) {
                return;
            }
        }
    }

    var numerationOptions = options.map(function (o) { return { text: o }; });
    var selectedNumeration = confirmText && options.length === 1
        ? (await confirmAsync({ text: confirmText }) ? numerationOptions[0] : null)
        : await ChooseListAsync({
            title: 'აირჩიეთ ნომერაცია',
            data: numerationOptions,
            valueSelector: function (item) { return item.text; },
            nameSelector: function (item) { return item.text; },
        });
    if (!selectedNumeration || !selectedNumeration.text) {
        return;
    }
    var numerationName = [
        'p_' + (Place || ''),
        skipYear ? null : 'y_' + year,
        prefix,
        selectedNumeration.text
    ].filter(function (p) { return p; }).join('_');
    var requestData = {
        identifyName: IdentifyName,
        name: numerationName,
        force: true
    };
    var response = await fetch(getUrl("SI/AddFormNumeration"), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: $.param(requestData),
    });
    var data = await response.json();
    if (data && data.success) {
        setText($text[0], selectedNumeration.text);
        setText($number[0], data.number);
        Save_Click();
    } else {
        PrintException(data.message);
    }
}

function ExistingFieldValues(formName, fieldId, fieldValue) {
    var result = [];
    $.ajax({
        async: false,
        type: 'POST',
        url: getUrl('SI/CheckFieldValueExistance'),
        data: {
            formName: formName,
            fieldId: fieldId,
            fieldValues: fieldValue,
            exceptIdentifyName: IdentifyName
        },
        success: function (data) {
            result = data || [];
        }
    });
    return result;
}

function confirmAsync(options) {
    if (!options || !options.text) {
        return Promise.reject();
    }
    return new Promise(function (resolve, reject) {
        let $bootbox = bootbox.confirm({
            title: options.title || undefined,
            message: options.text,
            buttons: {
                confirm: {
                    label: options.yes ? options.yes : 'კი',
                    className: 'btn-success'
                },
                cancel: {
                    label: options.no ? options.no : 'არა',
                    className: 'btn-warning'
                }
            },
            callback: function (result) {
                result ? resolve() : reject();
            }
        });
        if (!options.title) {
            $bootbox.find('.modal-header').hide();
        }
        if (options.acceptEnter === true) {
            $bootbox.on("keypress", event => {
                if (event.which == 13) {
                    resolve();
                    $bootbox.modal('hide');
                }
            });
        }
    });
}

async function getCurrentYear() {
    var response = await fetch(getUrl('SI/CurrentYear'));
    return +await response.text();
}

// Copies fields of the confirmed forms of the same history into the current form.
// Description item:
// {
//     target: 'fieldId' | 'section class',
//     sources: [
//         { form: 'htmls/...html', field: 'fieldId', prefix: 'text before value' },            // plain field
//         { form: 'htmls/...html', map: [{ sourceField: 'Field_', targetField: 'Field_' }] },    // repeatable section (ids end with "_")
//         { form: 'htmls/...html', map: [{ sourceField: 'Field', targetField: 'Field' }] },      // user container section
//     ],
//     separator: ', ',          // plain field: join values of all sources
//     singleSource: false,      // section: take sections only from the first form that has them
//     appendIfNotEmpty: false,  // section: add sections even when the target already has some
//     convert: function (value, context, convertGlobal) { ... } // plain field: custom value conversion
// }
// A section target is a user container when there is a [user-container-button="target"] button,
// otherwise a repeatable section with a [repeatable-button="target"] button.
//
// Value conversion (the result may be a promise):
//     options.convert(value, context)                     // global: called for every target field
//     description.convert(value, context, convertGlobal)  // custom: the plain field target
//     map item convert(value, context, convertGlobal)     // custom: one section target field
// When a target field has a custom converter, only it is called; convertGlobal(value) runs the
// global converter with the same context (it returns the value unchanged when there is none).
// Context: { target, targetField, identifyName, fieldId, description, source, map, section }
//     targetField: description.target for a plain field, map.targetField for a section field
//     fieldId:     the loaded source field id (with the repeatable number / user container prefix)
//     map, section: null for a plain field; section.fields holds the raw values of the section
var loadCustomData = (function () {
    var dataOptions = {};
    var dataDescription = [];
    var loadedData = [];

    function isSameRepeatableField(fieldId, templateFieldId) {
        return fieldId.startsWith(templateFieldId)
            && /^\d+$/.test(fieldId.substring(templateFieldId.length));
    }
    // map fields ending with "_" are repeatable section fields, the others are user container fields
    function isRepeatableMapField(fieldId) {
        return /_$/.test(fieldId);
    }
    // user container fields are saved as {userId}_{guid}_{fieldId}
    function parseUserContainerFieldId(fieldId) {
        var match = /^(\d+)_([\da-fA-F]{32})_(.+)$/.exec(fieldId);
        if (!match) {
            return null;
        }
        return {
            user: match[1],
            guid: match[2],
            prefix: match[1] + '_' + match[2],
            field: match[3]
        };
    }
    function newGuid() {
        return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
    function flatten(array) {
        return array.reduce(function (acc, cur) { return acc.concat(cur); }, []);
    }
    function unique(array) {
        return array.filter(function (item, index) { return array.indexOf(item) === index; });
    }
    function groupBy(array, key) {
        return array.reduce(function (result, currentValue) {
            (result[currentValue[key]] = result[currentValue[key]] || []).push(currentValue);
            return result;
        }, {});
    }

    // custom converter wins and gets the global one to call however it needs
    function convertValue(value, customConvert, context) {
        var globalConvert = typeof dataOptions.convert === 'function' ? dataOptions.convert : null;
        var convertGlobal = function (globalValue) {
            return globalConvert ? globalConvert(globalValue, context) : globalValue;
        };
        if (typeof customConvert === 'function') {
            return customConvert(value, context, convertGlobal);
        }
        return convertGlobal(value);
    }
    async function convertSection(description, source, section) {
        var fields = [];
        for (var i = 0; i < section.fields.length; i++) {
            var field = section.fields[i];
            var value = await convertValue(field.value, field.map.convert, {
                target: description.target,
                targetField: field.targetField,
                identifyName: section.identifyName,
                fieldId: field.fieldId,
                description: description,
                source: source,
                map: field.map,
                section: section
            });
            fields.push(Object.assign({}, field, { value: value }));
        }
        return Object.assign({}, section, { fields: fields });
    }

    async function loadFormData(prefix, formName, fields, userContainerFields) {
        var response;
        try {
            response = await fetchBasicJsonPostJson('/ElForm/GetCustomDataFields', {
                data: {
                    prefix: prefix,
                    formName: formName,
                    fields: fields,
                    userContainerFields: userContainerFields,
                    daysBefore: dataOptions.daysBefore || null,
                    daysAfter: dataOptions.daysAfter || null
                }
            });
        } catch (e) {
            return [];
        }
        if (!response || response.hasError || !response.data) {
            return [];
        }
        return response.data.map(function (field) {
            return {
                Form: formName,
                IdentifyName: field.IdentifyName,
                FieldId: field.FieldId,
                FieldValue: field.FieldValue ? GeoTimes_To_Unicode(field.FieldValue.HtmlDecode()) : field.FieldValue
            };
        });
    }
    async function loadAndFillData() {
        var identifyNamePrefix = [
            /^(.+\.4\.\d+\.\d+\.)/,
            /^(.+\.7\.\d+\.N\d+\.)/,
            /^(.+\.7\.\d+\.)/
        ].map(function (regex) {
            if (regex.test(IdentifyName)) {
                return regex.exec(IdentifyName)[1];
            }
            return null;
        }).find(function (prefix) { return prefix; });
        if (!identifyNamePrefix) {
            return;
        }
        var sources = flatten(dataDescription.map(function (description) {
            return flatten(description.sources.map(function (source) {
                if (source.map && source.map.length > 0) {
                    return source.map.map(function (map) {
                        return {
                            form: source.form,
                            field: map.sourceField,
                            userContainer: !isRepeatableMapField(map.sourceField)
                        };
                    });
                }
                return [{
                    form: source.form,
                    field: source.field,
                    userContainer: false
                }];
            }));
        }));
        var sourcesByForm = groupBy(sources, 'form');
        var forms = Object.keys(sourcesByForm);
        for (var i = 0; i < forms.length; i++) {
            var form = forms[i];
            var fields = unique(sourcesByForm[form]
                .filter(function (source) { return !source.userContainer; })
                .map(function (source) { return source.field; }));
            var userContainerFields = unique(sourcesByForm[form]
                .filter(function (source) { return source.userContainer; })
                .map(function (source) { return source.field; }));
            let researchCode = new URLSearchParams(location.search).get('conf');
            var prefix = identifyNamePrefix;
            if (
                IdentifyName.substring(0, Place.length) == Place
                && /^(\.7\.\d+(:?\.N\d+)?\.\d+\.\d+)/.test(IdentifyName.substring(Place.length))
                && researchCode
                && researchCode != '0'
                && /^\d+\.\d+$/.test(researchCode)
            ) {
                prefix = `${Place}.4.${researchCode}.`;
            }
            var formData = await loadFormData(prefix, form, fields, userContainerFields);
            formData.forEach(function (field) { loadedData.push(field); });
        }
    }

    async function fillStaticFields() {
        for (var i = 0; i < dataDescription.length; i++) {
            var description = dataDescription[i];

            var $target = $('[id="' + description.target + '"]');
            if ($target.length !== 1 || getText($target[0])) {
                continue;
            }

            if (description.sources.every(function (source) { return !source.targetField; })) {
                for (var j = 0; j < description.sources.length; j++) {
                    var source = description.sources[j];
                    var fields = loadedData.filter(function (loadedDataField) {
                        return loadedDataField.Form === source.form && loadedDataField.FieldId === source.field;
                    });
                    for (let k = 0; k < fields.length; k++) {
                        const field = fields[k];
                        if (field) {
                            let newValue = await convertValue(field.FieldValue, description.convert, {
                                target: description.target,
                                targetField: description.target,
                                identifyName: field.IdentifyName,
                                fieldId: field.FieldId,
                                description: description,
                                source: source,
                                map: null,
                                section: null
                            });
                            if (description.separator) {
                                let currentValue = getText($target[0]);
                                if (newValue && source.prefix) {
                                    newValue = source.prefix + newValue;
                                }
                                newValue = (currentValue ? currentValue + description.separator : '') + newValue;
                                setText($target[0], newValue);
                            } else {
                                if (newValue && source.prefix) {
                                    newValue = source.prefix + newValue;
                                }
                                setText($target[0], newValue);
                                j = description.sources.length;
                                break;
                            }
                        }
                    }
                }
            }
        }
    }

    // repeatable source sections: one per IdentifyName and repeatable number
    function getRepeatableSourceSections(source) {
        var sourceData = loadedData.filter(function (loadedDataField) {
            return loadedDataField.Form === source.form
                && source.map.some(function (map) { return isSameRepeatableField(loadedDataField.FieldId, map.sourceField); });
        });
        var sections = [];
        var groupedSourceData = groupBy(sourceData, 'IdentifyName');
        Object.keys(groupedSourceData).forEach(function (identifyName) {
            var newFields = groupedSourceData[identifyName]
                .map(function (sourceField) {
                    var match = /(.+_)(\d+)$/.exec(sourceField.FieldId);
                    var fieldMap = source.map
                        .find(function (map) { return isSameRepeatableField(sourceField.FieldId, map.sourceField); });
                    if (!match || !fieldMap || fieldMap.sourceField != match[1]) {
                        return null;
                    }
                    return {
                        targetField: fieldMap.targetField,
                        number: +match[2],
                        value: sourceField.FieldValue,
                        map: fieldMap,
                        fieldId: sourceField.FieldId
                    };
                })
                .filter(function (x) { return x; })
                .sort(function (a, b) { return a.number - b.number; });
            var newFieldsWithNumbers = groupBy(newFields, 'number');
            Object.keys(newFieldsWithNumbers).forEach(function (number) {
                sections.push({
                    identifyName: identifyName,
                    fields: newFieldsWithNumbers[number]
                });
            });
        });
        return sections;
    }

    // user container source sections: one per IdentifyName and user container
    function getUserContainerSourceSections(source) {
        var sections = [];
        var sectionsByKey = {};
        loadedData.forEach(function (loadedDataField) {
            if (loadedDataField.Form !== source.form) {
                return;
            }
            var parsed = parseUserContainerFieldId(loadedDataField.FieldId);
            if (!parsed) {
                return;
            }
            var fieldMap = source.map.find(function (map) { return map.sourceField === parsed.field; });
            if (!fieldMap) {
                return;
            }
            var key = loadedDataField.IdentifyName + '|' + parsed.prefix;
            var section = sectionsByKey[key];
            if (!section) {
                section = sectionsByKey[key] = {
                    identifyName: loadedDataField.IdentifyName,
                    guid: parsed.guid,
                    fields: []
                };
                sections.push(section);
            }
            section.fields.push({
                targetField: fieldMap.targetField,
                value: loadedDataField.FieldValue,
                map: fieldMap,
                fieldId: loadedDataField.FieldId
            });
        });
        return sections;
    }

    function addRepeatableAndFill($button, fields) {
        var repeatableClickResponse = OnRepeatableButtonClick($button);
        var $container = repeatableClickResponse.$container;
        if (!$container) {
            return false;
        }
        for (var i = 0; i < fields.length; i++) {
            var field = fields[i];
            var newFieldId = field.targetField + repeatableClickResponse.num;
            var $field = $container.find('[id="' + newFieldId + '"]');
            if ($field.length === 1) {
                setText($field[0], field.value);
            }
        }
        return true;
    }

    function addUserContainerAndFill($button, templateClassName, section) {
        // a copied user container keeps its guid, so it is not copied twice into the same section
        var guid = section.guid;
        if (guid) {
            var $sameGuidContainers = $('[user-container-user][user-container-guid="' + guid + '"]');
            if ($sameGuidContainers.filter('.' + templateClassName).length > 0) {
                return false;
            }
            if ($sameGuidContainers.length > 0) {
                guid = newGuid();
            }
        } else {
            guid = newGuid();
        }

        $button.trigger('click', [UserId, guid]);
        var $container = $('.' + templateClassName + '[user-container-user="' + UserId + '"][user-container-guid="' + guid + '"]');
        if ($container.length === 0) {
            return false;
        }
        for (var i = 0; i < section.fields.length; i++) {
            var field = section.fields[i];
            var $field = $container.find('[user-container-id="' + field.targetField + '"]');
            if ($field.length === 0) {
                continue;
            }
            var element = $field[0];
            setText(element, field.value, true);
            if (element.onkeyup) {
                element.onkeyup();
            }
            if (element.onchange) {
                element.onchange();
            }
            $field
                .trigger('keyup')
                .trigger('change');
        }
        return true;
    }

    function getSectionTarget(target) {
        var $userContainerButton = $('[user-container-button="' + target + '"]').first();
        if ($userContainerButton.length > 0) {
            return {
                isUserContainer: true,
                $button: $userContainerButton,
                hasSections: function () {
                    return $('.' + target + '[user-container-user][user-container-guid]').length > 0;
                },
                add: function (section) {
                    if ($userContainerButton.hasClass('ehr-field-readonly')) {
                        return false;
                    }
                    return addUserContainerAndFill($userContainerButton, target, section);
                }
            };
        }
        var $repeatableButton = $('[repeatable-button="' + target + '"]');
        if ($repeatableButton.length > 0) {
            return {
                isUserContainer: false,
                $button: $repeatableButton,
                hasSections: function () {
                    return $('.' + target + '[container-num]:not(.repeatable-section-deleted)').length > 0;
                },
                add: function (section) {
                    return addRepeatableAndFill($repeatableButton, section.fields);
                }
            };
        }
        return null;
    }

    function sortUserContainers($button) {
        var parentClass = $button.attr('user-container-parent');
        if (!parentClass) {
            return;
        }
        $('.' + parentClass + '[user-container-order]').each(function () {
            var $parent = $(this);
            // without the order field in the sections, sorting would only shuffle them
            if ($parent.find('.' + $parent.attr('user-container-order')).length > 0) {
                SortUserContainer($parent);
            }
        });
    }

    async function fillSections() {
        for (var i = 0; i < dataDescription.length; i++) {
            var description = dataDescription[i];
            if (!description.sources.some(function (source) { return source.map; })) {
                continue;
            }

            var sectionTarget = getSectionTarget(description.target);
            if (!sectionTarget) {
                continue;
            }

            // if appendIfNotEmpty is false and there is at least one section already, skip
            if (!description.appendIfNotEmpty && sectionTarget.hasSections()) {
                continue;
            }

            var added = false;
            for (var j = 0; j < description.sources.length; j++) {
                var source = description.sources[j];
                if (!source.map || source.map.length === 0) {
                    continue;
                }
                var sourceSections = getRepeatableSourceSections(source)
                    .concat(getUserContainerSourceSections(source));

                // cycle through source sections grouped by IdentifyName
                var sectionsByIdentifyName = groupBy(sourceSections, 'identifyName');
                var identifyNames = unique(sourceSections.map(function (section) { return section.identifyName; }));
                var breakDescriptionSource = false;
                for (var k = 0; k < identifyNames.length; k++) {
                    var identifySections = sectionsByIdentifyName[identifyNames[k]];
                    for (var l = 0; l < identifySections.length; l++) {
                        var section = await convertSection(description, source, identifySections[l]);
                        if (sectionTarget.add(section)) {
                            added = true;
                        }
                    }

                    // break if single source is true
                    if (description.singleSource) {
                        breakDescriptionSource = true;
                        break;
                    }
                }
                if (breakDescriptionSource) {
                    break;
                }
            }

            if (added && sectionTarget.isUserContainer) {
                sortUserContainers(sectionTarget.$button);
            }
        }
    }

    async function load() {
        await loadAndFillData();
        if (loadedData.length === 0) {
            return;
        }
        await fillStaticFields();
        await fillSections();
    }
    return async function (descriptions, options) {
        if (descriptions && descriptions.length > 0) {
            dataDescription = descriptions;
            dataOptions = options || {};
            loadedData = [];
            await load();
        }
    };
})();

function getPrescriptionDataLevel($element) {
    if ($element.hasClass('for-research')
        && /\.4\.\d+\.\d+\.\d+$/.test(IdentifyName)
    ) {
        return 2;
    } else if ($element.hasClass('for-diagnosis')
        && /\.7\.\d+\.N\d+\./.test(IdentifyName)
    ) {
        return 4;
    } else if ($element.hasClass('for-history')
        && /\.7\.\d+\./.test(IdentifyName)
    ) {
        return 3;
    }
    return 1;
}

function getRequestQueryGenerator(requestData) {
    return Object.keys(requestData)
        .map(function (key) {
            if (requestData[key] instanceof Array) {
                return requestData[key].map(function (value) {
                    return new URLSearchParams({ [key + '[]']: value }).toString();
                }).join('&');
            }
            return new URLSearchParams({ [key]: requestData[key] }).toString();
        }).join('&');
}

async function loadAllergyData() {
    if ($('.patient-allergy-section-template, .patient-allergy-comment').length === 0) {
        return;
    }
    let response = await fetch(getUrl('SI/AllergiesByHistory') + `?baseUrl=${encodeURIComponent(baseUrl)}&identifyName=${IdentifyName}`);
    let data = await response.json();

    if (!data || data.hasError || !data.data) {
        return;
    }
    data = data.data;

    // delete existing alergies sections
    $('.patient-allergy-section').remove();
    $('.patient-alergy-section').remove();

    // add alergies sections from template
    function componentToText(component) {
        switch (component) {
            case 1: return 'სავაჭრო დასახელება';
            case 2: return 'გენერიკი';
            case 3: return 'აქტიური ნივთიერება';
            case 4: return 'ფარმჯგუფი';
        }
        return '';
    }
    if (data.allergies && data.allergies.length > 0) {
        let $template = $('.patient-allergy-section-template');
        function generateSection(allergy) {
            let $section = $template.clone();
            $section.find('.patient-allergy-section-medicament').text(`[${allergy.mohProductId}] ${allergy.medicamentName} ${allergy.medicamentOtherDetailsGeo}`);
            $section.find('.patient-allergy-section-component').text(componentToText(allergy.component));
            $section.find('.patient-allergy-section-comment').text(allergy.comment);
            $section.removeClass('patient-allergy-section-template');
            $section.addClass('patient-allergy-section');
            $section.addClass('patient-alergy-section');
            return $section;
        }
        let $sections = data.allergies.map(generateSection);
        for (let i = 0; i < $sections.length; i++) {
            $template.after($($sections[i]));
        }
    }

    if (data.otherAllergies && data.otherAllergies.length > 0) {
        let $template = $('.patient-other-allergy-section-template');
        function generateSection(otherAllergy) {
            let $section = $template.clone();
            $section.find('.patient-other-allergy-section-comment').text(otherAllergy.comment);
            $section.removeClass('patient-other-allergy-section-template');
            $section.addClass('patient-other-allergy-section');
            return $section;
        }
        let $sections = data.otherAllergies.map(generateSection);
        for (let i = 0; i < $sections.length; i++) {
            $template.after($($sections[i]));
        }
    }

    // fill comment
    $('.patient-allergy-comment').text(data.comment);
}

async function addVisit(serviceCode, beginDatetime, completeDatetime) {
    let response = await fetch(getUrl('SI/AddVisit'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: JSON.stringify({
            baseUrl: baseUrl,
            identifyName: IdentifyName,
            serviceCode: serviceCode,
            beginDatetime: beginDatetime,
            completeDatetime: completeDatetime
        })
    });
    let data = await response.json() || {};
    return data.success || data.message;
}

function newGuid() {
    var guid = null;
    $.ajax({
        type: 'POST',
        url: getUrl('SI/NewGuid'),
        async: false,
        success: function (data) {
            guid = data;
        }
    });
    return guid;
}

function GenerateGuid() {
    return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0,
            v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

$(document).on('after-elform-load', async function () {
    if ($('.patient-allergy-section-template, .patient-allergy-comment').length) {
        window.addEventListener('message', async function (event) {
            if (event && event.data && event.data.patientAllergyComplete === true) {
                await loadAllergyData();
            }
        });

        await loadAllergyData();
    }
});

async function loadTransferedData(options) {
    if (!options || options.evenIfConfirmed !== true) {
        if (ConfirmStatus > 0) {
            return;
        }
    }
    let action = async function () {
        let resp = await fetchBasicGetJson('/ElForm/GetTransferedData');
        if (resp && resp.hasError === false && resp.data) {
            let data = resp.data.items || [];
            let groupedFields = {};
            let normalFields = {};
            data.forEach(item => {
                if (/^\d+_[\da-fA-F]{32}_/.test(item.fromField)) {
                    groupedFields[item.id] = groupedFields[item.id] || {};
                    let groupKey = item.fromField.split('_').slice(0, 2).join('_');
                    groupedFields[item.id][groupKey] = groupedFields[item.id][groupKey] || [];
                    groupedFields[item.id][groupKey].push({ name: item.name, value: item.value, type: item.type || null });
                } else if (/_\d+/.test(item.fromField) && $(`[id="${item.name}"]`).length === 0) {
                    groupedFields[item.id] = groupedFields[item.id] || {};
                    let splitArr = item.fromField.split('_');
                    let groupKey = splitArr[splitArr.length - 1];
                    groupedFields[item.id][groupKey] = groupedFields[item.id][groupKey] || [];
                    groupedFields[item.id][groupKey].push({ name: item.name, value: item.value, type: item.type || null });
                } else {
                    normalFields[item.name] = { value: item.value, type: item.type || null };
                }
            });
            Object.keys(normalFields).forEach(fieldId => {
                let $field = $(`[id="${fieldId}"]`);
                if ($field.length) {
                    if ((options && options.overwrite === true) || !getText($field[0])) {
                        setText($field[0], normalFields[fieldId].value);
                    }
                }
            });
            if (options && options.onlyNormalFields === true) {
                return;
            }
            function addRepeatableSection(fields) {
                let $buttons = $('[repeatable-button]');
                for (let i = 0; i < $buttons.length; i++) {
                    let $button = $($buttons[i]);
                    let targetClass = $button.attr('repeatable-button');
                    let $container = $(`.${targetClass}:not([container-num])`);
                    if (fields.some(f => $container.find(`[id="${f.name}"]`).length > 0)) {
                        let section = OnRepeatableButtonClick($button);
                        fields.forEach(f => {
                            let $field = section.$container.find(`[id="${f.name + section.num}"]`);
                            if ($field.length) {
                                setText($field[0], f.value);
                            }
                        });
                        break;
                    }
                }
            }
            function newGuid() {
                return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                    var r = Math.random() * 16 | 0,
                        v = c == 'x' ? r : (r & 0x3 | 0x8);
                    return v.toString(16);
                });
            }
            function addUserContainerSection(fields) {
                let guid = newGuid();
                AddUserContainersFromData(fields.reduce((acc, cur) => {
                    acc[`${UserId}_${guid}_${cur.name}`] = cur.value;
                    return acc;
                }, {}), true);
            }
            function addSection(fields) {
                if (!fields || fields.length === 0) {
                    return;
                }
                if (fields[0].name && fields[0].name.endsWith('_')) {
                    addRepeatableSection(fields);
                } else {
                    addUserContainerSection(fields);
                }
            }
            Object.keys(groupedFields).forEach(identifyId => {
                Object.keys(groupedFields[identifyId]).forEach(groupKey => {
                    addSection(groupedFields[identifyId][groupKey]);
                });
            });
        }
    };
    if (options && options.confirmText) {
        try {
            await confirmAsync({ text: options.confirmText });
            await action();
        } catch (e) {
            // ignore
        }
    } else {
        await action();
    }
}

function openMohEPrescriptionCreate() {
    let url = baseUrl + (baseUrl.endsWith('/') ? '' : '/') + 'moh-eprescription-create?IdentifyName=' + IdentifyName;
    bootbox.dialog({
        title: 'რეცეპტის გამოწერა',
        message: '<iframe src="' + url + '" style="width: 100%; height: calc(100vh - 120px);"></iframe>',
        className: 'modal-eprescription-create'
    });
}

window.addEventListener('message', function (event) {
    if (event.data.type === 'prescriptionCreated') {
        $(document).trigger('prescriptions-update');
        bootbox.hideAll();
    }
});

async function getPreviousResearchData(options) {
    if (Elements && Object.keys(Elements).length > 0) {
        bootbox.alert('კოპირება შესაძლებელია მხოლოდ ახლად გახსნილ ფორმაზე.')
        return;
    }
    let response = await fetchUrlGetJson('/ElForm/GetPreviousResearchData', {
        data: {
            myResearches: options && options.myResearches,
            firstOfTheDay: options && options.firstOfTheDay
        }
    });
    if (!response && response.hasError !== false || response.data === null) {
        bootbox.alert('წინა ჩანაწერის მონაცემები არ მოძებნა.');
        return;
    }
    let data = response.data;

    for (var i in data.fields) {
        let element = getId(i);
        if (
            !element
            || $(element).hasClass("no-save")
            || $(element).hasClass("skip-template")
        ) {
            continue;
        }
        setText(element, GeoTimes_To_Unicode(data.fields[i].HtmlDecode()), true);
        if (element.onkeyup) {
            element.onkeyup();
        }
        if (element.onchange) {
            element.onchange();
        }
        $(element).trigger("keyup").trigger("change");
    }
    AddUserContainersFromData(data.fields, true, { skipTemplateClassNames: options && options.skipTemplateClassNames ? options.skipTemplateClassNames : null });
}

function initializeContextMenu(menuButton) {
    menuButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        [...document.querySelectorAll('.custom-menu')].forEach(e => e.style.display = 'none');

        // Prevent immediate closing if clicking the trigger again
        let menuClassName = e.currentTarget.getAttribute('custom-menu');
        let menu = document.querySelector('.' + menuClassName);

        // 1. Temporarily show to measure size (invisible to user)
        menu.style.display = 'block';
        menu.style.visibility = 'hidden';

        const menuWidth = menu.offsetWidth;
        const menuHeight = menu.offsetHeight;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let left = e.pageX;
        let top = e.pageY;

        // 2. Auto-regulate Horizontal
        if (left + menuWidth > viewportWidth) {
            left = left - menuWidth;
        }

        // 3. Auto-regulate Vertical
        if (top + menuHeight > viewportHeight) {
            top = top - menuHeight;
        }

        // 4. Apply final position and show
        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
        menu.style.visibility = 'visible';
    });
}

$(document).on('after-elform-load', function () {
    [...document.querySelectorAll('[custom-menu]')].forEach(e => initializeContextMenu(e));

    // Hide menu when clicking elsewhere
    document.addEventListener('click', (e) => {
        if (e.target.getAttribute('custom-menu')) {
            return;
        }
        [...document.querySelectorAll('.custom-menu')].forEach(e => e.style.display = 'none');
        let menu = e.target.closest('.custom-menu');
        if (menu) {
            menu.style.display = 'block';
        }
    });
});

async function getSingleUserContainerSection(fieldId) {
    let idPrefix = /^\d+_[\da-fA-F]{32}_/.exec(fieldId)[0];
    return await fetchBasicUrlGetJson(
        '/ElForm/GetSingleUserContainerFieldValues',
        { data: { userContainerPrefix: idPrefix } }
    )
}

async function saveSingleUserContainer(userContainerPrefix, fields) {
    let response = await fetchBasicJsonPostJson(
        '/ElForm/SaveSingleUserContainer',
        { data: { userContainerPrefix, fields } }
    );
    if (!response || response.hasError) {
        bootbox.alert(`[${response.data.error}] ${response.data.message}`);
    }
    return response.data;
}

async function removeSingleUserContainer(userContainerPrefix) {
    let response = await fetchBasicJsonPostJson(
        '/ElForm/RemoveSingleUserContainer',
        { data: userContainerPrefix }
    );
    if (!response || response.hasError) {
        bootbox.alert(`[${response.data.error}] ${response.data.message}`);
    }
    return response.data;
}

async function getElFormsFields(items) {
    let response = await fetchBasicJsonPostJson('/ElForm/GetFormsFields', {
        data: {
            items: items
        }
    });
    if (!response) {
        throw new Error('დაფიქსირდა შეცდომა.');
    } else if (response.hasError) {
        throw new Error(`[${response.data.error}] ${response.data.message}`);
    }
    return response.data;
}
function basePrintFunction(options) {
    if (options == null) {
        options = {};
    }
    CloseMenuDivs();
    this.focus();
    // printForm(false);

    $(".field-required").removeClass("field-required");

    var loadAndPrintUrl = function () {
        var URL = window.location.href;
        var newParams = "&LoadAndPrint=true";
        var index = URL.indexOf("?");
        if (URL.indexOf("LoadAndPrint") > -1)
            window.location.reload();
        else
            URL = URL + newParams;
        return URL;
    };

    if ((ownerUser <= 0 || ownerUser == UserId || Trusted > 0) && (!nosave || nosave == "0") && (!BlockSaveOnConfirm || ConfirmStatus == 0)) {
        var status = 3;
        load.blockScope(function () {
            var action = function () {
                if (options.popupPrint) {
                    var URL = loadAndPrintUrl();
                    closeChildAfterPrint = true;
                    window.open(URL);
                } else {
                    printForm(true);
                }
                if (options.callback != null && typeof (options.callback) === "function") {
                    options.callback();
                }
            };
            if (skipSaveBeforePrint()) {
                action();
            } else {
                Save(status, action);
            }
        });
    } else {
        var URL = loadAndPrintUrl();
        window.location.href = URL;
    }
}

function saveAndPopupPrintClick(callback) {
    basePrintFunction({
        popupPrint: true,
        callback: callback
    });
}

function printClick(callback) {
    basePrintFunction({
        callback: callback
    });
}

function printForm(accepted, preventAutoPrint, callback) {
    CloseMenuDivs();
    fetchBasicGetJson('/ElForm/GetTime').then(resp => {
        if (resp && resp.hasError === false) {
            let data = resp.data;
            $("#toprightS").text(data);
            if (typeof hideEmpty != "undefined") {
                hideEmptyOnPrint(hideEmpty);
            }
            CloseMenuDivs();
            if (accepted) {
                printAccepted(preventAutoPrint);
            }
            if (callback) {
                callback();
            }
        }
    });
}

function hideEmptyOnPrint(HideEmpty) {
    try {
        for (var ta in HideEmpty)
            if (document.getElementById(ta).innerText == "")
                document.getElementById(HideEmpty[ta]).style.display = "none";
    }
    catch (e) { }
}

function printAccepted(preventAutoPrint) {
    $('[repeatable-title]').each(function (i, e) {
        var repeatableClass = $(e).attr('repeatable-title');
        if ($('[container-num].' + repeatableClass + ':not(.repeatable-section-deleted)').length === 0) {
            $(e).hide();
        }
    });

    document.body.oncontextmenu = function () { return false; };
    $(document.body).off('contextmenu');

    $(document).trigger('custom.before.print.prepare');
    $(document).trigger('custom_before_print_prepare');

    //var ckeditors = Object.keys(CKEDITOR.instances);
    //for (var i = 0; i < ckeditors.length; i++) {
    //    CKEDITOR.instances[ckeditors[i]].destroy();
    //}

    var inputs = document.getElementsByTagName("input");
    var preList = new Array();
    var character = '^';
    for (var input in inputs)
        if (inputs[input].type == "text"
            && inputs[input].id.indexOf(character) > -1
            && inputs[input].value == "")
            preList.push(inputs[input].id.substr(0, inputs[input].id.indexOf(character)));
    var tableRows = document.getElementsByTagName("tr");
    /*for (var row in tableRows)
    for (var pre in preList)
    if (tableRows[row].id.length >= preList[pre].length
    && tableRows[row].id.substr(0, preList[pre].length) == preList[pre])
    tableRows[row].style.display = "hidden";
    */
    try {
        var trs = document.getElementsByTagName("tr");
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
    HideIf.Hide("Offline");
    $("tr").each(function (i, el) {
        for (var pre in preList)
            if (el.id.length >= preList[pre].length
                && el.id.substr(0, preList[pre].length) == preList[pre])
                el.style.display = "none";
    });

    // sete inputs readonly attribute
    for (var i = 0; i < inputs.length; i++) {
        inputs[i].readOnly = true;
        inputs[i].onclick = null;
    }

    // select to span
    var selects = document.getElementsByTagName("select");
    while (selects.length > 0) {
        var select = selects[0];
        replaceSelectWithSpan(select);
    }

    // input to span
    while ($('input:not(:checkbox, :radio, [type=hidden])').length > 0) {
        var input = $('input:not(:checkbox, :radio)')[0];
        replaceInputWithSpan(input);
    }

    // input checkbox/radio set/remove 'checked' attribute
    $('input:radio:checked, input:checkbox:checked').attr('checked', 'checked');
    $('input:radio:not(:checked), input:checkbox:not(:checked)').attr('checked', null);

    // textarea to span
    while (document.getElementsByTagName("textarea").length > 0) {
        var textarea = document.getElementsByTagName("textarea")[0];
        replaceTextareaWithSpan(textarea);
    }

    // remove BBCode div
    try {
        var fdiv = document.getElementById("FunctionsDiv");
        fdiv.parentNode.removeChild(fdiv);
    } catch (e) { }

    $('img.no-print-empty[save][id]').each(function (i, e) {
        if (!e.src || e.src.endsWith('/break')) {
            $(e).addClass('no-print');
        }
    });

    // Hide no-print elements
    $(".no-print").css("display", "none");
    $(".only-print").show();
    $(".no-border").css("border", "none");

    $(document).trigger("custom.before.print");
    $(document).trigger("custom_before_print");
    $(document).trigger("elform.readonly");
    $(document).trigger("elform_readonly");

    $(".print-if-not-empty").each(function (i, e) {
        var $e = $(e);
        if ($e.text()) {
            $e.show();
        }
    });

    CloseMenuDivs();
    $('#mainDiv').removeClass('unprintable');
    if (NoActualPrint || (typeof (preventAutoPrint) != "undefined" && preventAutoPrint)) {
        $(".si-button-refresh").show();
        $(".si-button-print").show();
        if (typeof setPdfReady === 'function') { setPdfReady('true'); }
    } else {
        setTimeout(function () {
            if (window.IsPdfRender) {
                // the PDF generator prints the page itself; don't open the print dialog or reload after print
                if (typeof setPdfReady === 'function') { setPdfReady('true'); }
                return;
            }
            print();
            setTimeout(function () {
                $(".si-button-refresh").show();
                if ($(".reload-after-print").length) {
                    $(".si-button-refresh").click();
                }
            }, 500);
        }, 1000);
        try {
            if (window.opener) {
                setTimeout(function () {
                    window.opener.postMessage({ printComplete: true }, "*");
                }, 2000);
            }
        } catch (ex) { }
    }
}

function ChangeElementForPrint(element) {
    var ckeditors = Object.keys(CKEDITOR.instances);
    for (var i = 0; i < ckeditors.length; i++) {
        CKEDITOR.instances[ckeditors[i]].destroy();
        $("#" + ckeditors[i]).show();
    }

    var selects = element.find('select');
    for (var i = 0; i < selects.length; i++) {
        var select = $(selects[i]);
        var span = $('<span>', {
            id: select.attr('id'),
            style: select.attr('style'),
            'class': select.attr('class')
        }).text(select.find('option:selected').text());

        select.replaceWith(span);
    }

    var textareas = element.find('textarea');
    for (var i = 0; i < textareas.length; i++) {
        var textarea = $(textareas[i]);
        var value = textarea.val();
        if (CKEDITOR.instances[textareas[i]]) {
            CKEDITOR.instances[textareas[i]].getData();
            CKEDITOR.instances[textareas[i]].destroy();
        }
        var span = $("<span>", {
            id: textarea.attr('id'),
            style: textarea.attr('style'),
            'class': textarea.attr('class')
        }).html(toBBCode(value.replace(/</g, "&lt;").replace(/\n/g, "<br/>")))
            .css('word-wrap', 'break-word')
            .css('white-space', 'normal')
            .attr('width', textarea[0].scrollWidth);

        textarea.replaceWith(span);
    }

    $('img.no-print-empty[save][id]').each(function (i, e) {
        if (!e.src || e.src.endsWith('/break')) {
            $(e).addClass('no-print');
        }
    });

    element.find('.no-print').css('display', 'none');
    $(".only-print").show();

    $(".field-required").removeClass("field-required");
}


$(document).on('custom_before_print_prepare', function () {
    $('[print-if-empty]').each(function (i, e) {
        var printTextForEmpty = $(e).attr('print-if-empty');
        if (!getText(e)) {
            setText(e, printTextForEmpty);
        }
    });
});
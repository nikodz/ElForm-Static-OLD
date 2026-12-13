var haveToSaveTemplate = 0;

async function templatesList() {
    var styleLeft = this.parentNode.style.left;
    var styleTop = this.parentNode.style.top;
    let resp = await fetchBasicJsonPostJson('/ElForm/GetTemplatesList', {
        data: {
            identifyName: IdentifyName,
            formName: FormName,
            userId: UserId
        }
    });
    CloseMenuDivs();
    if (resp && resp.hasError === false) {
        showTemplatesList(resp.data, styleLeft, styleTop);
    }
}

function showTemplatesList(templates, left, top) {
    var Div = document.createElement("div");
    Div.id = "TemplatesListDiv";
    Div.style.position = "absolute";
    Div.style.left = left;
    Div.style.top = top;
    Div.style.backgroundColor = "floralwhite";
    Div.style.padding = "5px";
    Div.style.border = "2px solid black";
    Div.align = "center";

    var $container = $(Div);

    for (var i = 0; i < templates.length; i++) {
        if (templates[i].length == 0) continue;
        var temp = templates[i];
        var tempId = temp.Id;
        var displayName = temp.DisplayName;
        var templatName = temp.TemplateName;
        var isPublic = temp.IsPublic;

        var linkHtml = '<a style="color: ' + (isPublic ? "black" : "blue") + '; margin-left: 4px;" onclick="getTemplate(' + tempId + ', \'' + templatName + '\');CloseMenuDivs();">' + displayName + '</a>';
        var deleteButtonHtml = '<img src="' + getUrl("Images/DeleteRed.png") + '" style="width: 16px; height: 16px; float: right; cursor: pointer; margin: 2px 4px 0px 5px;" title="' + displayName + '" onclick="removeTemplate(' + tempId + ', \'' + templatName + '\');CloseMenuDivs();" />';
        $container.append('<div style="width: 100%; text-align: left; padding-bottom: 2px;">' + linkHtml + deleteButtonHtml + '</div>');
    }

    Div.appendChild(
        button(
            { type: "button", value: "Close", onclick: function () { CloseMenuDivs(); } },
            { width: "80px" }
        )
    );

    document.body.appendChild(Div);
}

async function getTemplate(templateId, templateName, userId) {
    CloseMenuDivs();
    if (userId == undefined) {
        if (UserId == undefined)
            userId = -1;
        else
            userId = UserId;
    }
    var headers = new Headers();
    headers.append('ontent-Type', 'application/x-www-form-urlencoded');
    var params = new URLSearchParams();
    params.append('id', templateId);
    params.append('identifyName', IdentifyName);
    params.append('formName', FormName);
    params.append('templateName', templateName);
    params.append('userId', userId);
    let resp = await fetchBasicJsonPostJson('/ElForm/GetTemplate', {
        data: {
            id: templateId,
            identifyName: IdentifyName,
            formName: FormName,
            templateName: templateName,
            userId: userId
        }
    });
    if (resp && resp.hasError == false) {
        loadTemplate(resp.data);
    }
}

function loadTemplate(items) {
    if (typeof (items) != typeof ([])) {
        return;
    }
    load.blockScope(function () {
        for (var i = 0; i < items.length; i++) {
            var value = items[i].value
                ? items[i].value.replace(/%([^\da-fA-F])/g, function (a, b) { return '%25' + b; })
                : items[i].value;
            items[i].value = decodeURIComponent(value).HtmlDecode();
        }
        var setValue = function (element, value) {
            var $element = $(element);
            if (
                (element.readOnly && !$element.hasClass('ignore-readonly'))
                || element.disableTemplate
                || $element.hasClass('skip-template')
                || $element.hasClass('repeatable-user-field')
            ) {
                return;
            };
            if ($('[btn-recipe="' + element.id + '"]').length > 0) return;
            if ($('[btn-eprescription="' + element.id + '"]').length > 0) return;
            var onchange = element.onchange;
            if (element.outerHTML.toLowerCase().indexOf(Classifier.nameAttrib.toLowerCase()) > -1) {
                element.onchange = null;
            }
            if (!getText(element).trim() || $(element).is("[template-override]")) {
                setText(element, value);
                $(element).trigger('templrestoreate.');
            }
            element.onchange = onchange;
        };
        var splitId = function (s) {
            var _ = s.lastIndexOf('_');
            if (_ === -1) return { success: false };
            return {
                success: true,
                pref: s.substr(0, _ + 1),
                num: s.substr(_ + 1)
            };
        };
        var nonRepeatables = items.filter(function (item) { return !splitId(item.id).success; });
        var repeatables = items.filter(function (item) { return splitId(item.id).success; });
        var repeatablesGroup = {};
        for (var i = 0; i < repeatables.length; i++) {
            var idPrefix = splitId(repeatables[i].id).pref;
            var repeatableClasses = $('[repeatable-button]').toArray().map(function (e) { return $(e).attr('repeatable-button'); });
            var assigned = false;
            for (var j = 0; j < repeatableClasses.length; j++) {
                var c = repeatableClasses[j];
                var $container = $('.no-print.' + c);
                var $element = $container.find('[id="' + idPrefix + '"].no-save');
                if ($element.length === 1) {
                    if (!repeatablesGroup[c]) {
                        repeatablesGroup[c] = {};
                    }
                    var itemNum = +splitId(repeatables[i].id).num;
                    if (!repeatablesGroup[c][itemNum]) {
                        repeatablesGroup[c][itemNum] = [];
                    }
                    repeatablesGroup[c][itemNum].push({
                        idPrefix: idPrefix,
                        value: repeatables[i].value
                    });
                    assigned = true;
                    break;
                }
            }
            if (!assigned) {
                nonRepeatables.push(repeatables[i]);
            }
        }
        var repeatablesGroupKeys = Object.keys(repeatablesGroup);
        for (var i = 0; i < repeatablesGroupKeys.length; i++) {
            var containerClass = repeatablesGroupKeys[i];
            if ($('[container-num].' + containerClass + ':visible').length > 0) {
                continue;
            }
            var groups = repeatablesGroup[containerClass];
            var groupKeys = Object.keys(groups);
            for (var j = 0; j < groupKeys.length; j++) {
                var itemNum = groupKeys[j];
                var group = groups[itemNum];
                OnRepeatableButtonClick($('[repeatable-button="' + containerClass + '"]'), itemNum);
                for (var k = 0; k < group.length; k++) {
                    var item = group[k];
                    setValue($('[id="' + item.idPrefix + itemNum + '"]')[0], item.value);
                }
            }
        }
        nonRepeatables = nonRepeatables.sort(function (a, b) {
            return +(document.getElementById(a.id) ? document.getElementById(a.id).getAttribute('template-load-level') || 0 : 0)
                - +(document.getElementById(b.id) ? document.getElementById(b.id).getAttribute('template-load-level') || 0 : 0);
        });
        for (var j = 0; j < nonRepeatables.length; j++) {
            try {
                setValue(document.getElementById(nonRepeatables[j].id), nonRepeatables[j].value);
            } catch (e) { }
        }
        AddUserContainersFromData(items.reduce(function (acc, item) {
            acc[item.id] = item.value;
            return acc;
        }, {}), true);
        if (IsNewID) {
            IsNewID = false;
        }
    });
}

function saveTemplate() {
    CloseMenuDivs();
    load.blockScope(function () {
        var templateName = prompt("Template Name", "");
        if (templateName != null && templateName != "") {
            if (templateName == 'all.kod') {
                var kod = RequestElements ? RequestElements['kod_for_data'] : null;
                if (!kod) {
                    return;
                }
                templateName = 'all.' + kod;
            }
            saveTemplates(FormName, templateName);
        }
    });
}

function saveTemplates(formName, templateName) {
    load.blockScope(function () {
        CloseMenuDivs();
        var haveToSend = {};
        var elements = $('input, textarea, select, span[id]').not('.no-save').not('.skip-template').not('.repeatable-user-field').toArray()
            .filter(function (e) { return !e.readonly; })
            .map(function (e) {
                var value = $(e).is("textarea") && CKEDITOR.instances && CKEDITOR.instances[e.id]
                    ? CKEDITOR.instances[e.id].getData()
                    : $(e).is(":checkbox, :radio")
                        ? (e.checked ? "true" : null)
                        : getText(e);
                return {
                    id: e.id,
                    value: value
                };
            }).filter(function (item) { return item.value; });
        for (var i = 0; i < elements.length; i++) {
            haveToSend[elements[i].id] = elements[i].value;
        }

        var userContainerFields = GetUserContainerFields();
        for (var i = 0; i < Object.keys(userContainerFields).length; i++) {
            var id = Object.keys(userContainerFields)[i];
            if (id.substring(0, id.indexOf('_')) == UserId.toString()) {
                haveToSend[id] = userContainerFields[id];
            }
        }

        templateUpdate(formName, templateName, haveToSend);
    });
}

async function templateUpdate(formName, templateName, objects) {
    var fieldData = {};
    var fieldNames = Object.keys(objects);
    for (var i = 0; i < fieldNames.length; i++) {
        if (fieldNames[i]) {
            fieldData[fieldNames[i]] = encodeURIComponent(objects[fieldNames[i]].HtmlEncode());
        }
    }
    let resp = await fetchBasicJsonPostJson('/ElForm/UpdateTemplate', {
        data: {
            formName: formName,
            templateName: templateName,
            fields: fieldData
        }
    });
    if (resp) {
        if (resp.hasError === false) {
            bootbox.alert('შაბლონი შენახულია');
        } else {
            bootbox.alert('შაბლონის შენახვა ვერ მოხერხდა: ' + resp.message);
        }
    }
}

//function saveTemplateField(formName, templateName, fieldID, fieldValue) {
//    $.ajax({
//        url: getUrl("SI/SaveTemplate/"),
//        type: "POST",
//        data: {
//            formName: formName,
//            templateName: templateName,
//            fieldID: fieldID,
//            fieldValue: encodeURIComponent(fieldValue.HtmlEncode()),
//            userId: UserId
//        }
//    }).done(function (data) {
//        if (/.+/.test(data)) {
//            haveToSaveTemplate--;
//            if (haveToSaveTemplate == 0) {
//                alert(data);
//                return;
//            }
//        } else {
//            haveToSaveTemplate--;
//            if (haveToSaveTemplate == 0) {
//                alert("შაბლონი შენახულია");
//            }
//        }
//    });
//}

async function removeTemplate(templateId, templateName) {
    bootbox.confirm('ნამდვილად გსურთ <span style="color: blue; background-color: lightgray;">' + templateName + '</span> შაბლონის წაშლა?', function (r) {
        if (r) {
            CloseMenuDivs();
            let resp = fetchBasicJsonPostJson('/ElForm/RemoveTemplate', {
                data: {
                    formName: FormName,
                    templateName: templateName
                }
            });
            if (resp && resp.hasError) {
                bootbox.alert('შაბლონის წაშლა ვერ მოხერხდა: ' + resp.message);
            }
        }
    });
}

$(document).on('click', '.custom-container .custom-container-template-add', function (event) {
    var $container = $(event.target).parents('.custom-container');
    var fieldsInContainer = $container.find('[field-id]')
        .not('.skip-template')
        .toArray()
        .map(function (e) {
            return {
                id: $(e).attr('field-id'),
                value: getText(e)
            };
        })
        .reduce(function (res, curr) {
            if (curr.value) {
                res[curr.id] = curr.value;
            }
            return res;
        }, {});
    addRepeatableTemplate(fieldsInContainer);
});
$(document).on('click', '.custom-container .custom-container-template-load', function (event) {
    var $container = $(event.target).parents('.custom-container');
    var fieldsInContainer = $container.find('[field-id]').toArray().map(function (e) { return $(e).attr('field-id'); });
    loadRepeatableTemplate(function (fields) {
        for (var i = 0; i < fieldsInContainer.length; i++) {
            var fieldId = fieldsInContainer[i];
            var value = fields[fieldId];
            var $targetField = $container.find('[field-id="' + fieldId + '"]');
            if (
                !value
                || $targetField.is('[disabled]')
                || $targetField.is('[readonly]')
                || $targetField.hasClass('field-readonly')
                || $targetField.hasClass('skip-template')
            ) {
                continue;
            }
            setText($targetField[0], value, true, true);
            $targetField.trigger('template.restore');
        }
    });
});

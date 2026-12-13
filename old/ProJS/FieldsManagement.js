var FieldsManagement = {
    items: [],
    add: function (argObj) {
        var item = {
            type: argObj.type,
            toFieldWithAttr: argObj.toFieldWithAttr,
            identifiers: argObj.identifiers,
            fieldId: argObj.fieldId,
            includeSplitter: argObj.includeSplitter || false,
            isFieldIdStartWith: argObj.isFieldIdStartWith || false,
            includeName: argObj.includeName || false,
            mergeFields: argObj.mergeFields || false,
            obj: {
                total: 0,
                finished: 0,
                texts: {}
            }
        };
        this.items.push(item);
    },
    FillObject: function (key, identifyName, fieldId, obj, isFieldIdStartWith, toFieldWithAttr) {
        if (toFieldWithAttr == 'daskvnagam' && $('[daskvnagam]').hasClass('all-results')) {
            var onSuccess = function (data) {
                this.texts[key] = data.fieldValue;
            };
            if (identifyName) {
                var identifyNamePrefix = /\.4\.\d+\.\d+\.\d+$/.test(identifyName)
                    ? identifyName.substring(0, identifyName.lastIndexOf('.') + 1)
                    : identifyName;
                $.ajax({
                    async: $('#bodyDiv').is(':visible'),
                    url: '/ElForm/GetConfirmedFormsFields',
                    type: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    data: JSON.stringify({ fieldIds: [fieldId, 'daskvnakod', 'daskvnatext'] }),
                    context: obj,
                    success: function (response) {
                        if (response && response.hasError == false) {
                            let resp = response.data;
                            if (resp && resp.length) {
                                var dictionary = {};
                                for (var i = 0; i < resp.length; i++) {
                                    var field = resp[i];
                                    if (!dictionary[field.IdentifyId]) {
                                        dictionary[field.IdentifyId] = {};
                                    }
                                    dictionary[field.IdentifyId][field.FieldId] = field.FieldValue;
                                }
                                for (var i = 0; i < Object.keys(dictionary).length; i++) {
                                    var item = dictionary[Object.keys(dictionary)[i]];
                                    var daskvnaKey = item['daskvnakod'] && item['daskvnatext']
                                        ? item['daskvnakod'] + ' ' + item['daskvnatext']
                                        : item['daskvnatext'];
                                    if (daskvnaKey) {
                                        this.texts[daskvnaKey] = this.texts[key];
                                        delete this.texts[key];
                                    }
                                    if (this.texts[daskvnaKey || key]) {
                                        this.texts[daskvnaKey || key] += '\n\n- ' + item[fieldId];
                                    } else {
                                        this.texts[daskvnaKey || key] = item[fieldId];
                                    }
                                }
                            }
                        }
                    }
                }).always(function () {
                    this.finished++;
                });
            } else {
                var emptyData = {
                    fieldId: fieldId
                };
                onSuccess.call(obj, emptyData);
                obj.finished++;
            }
        } else {
            var data = { identifyName: identifyName, fieldId: fieldId, fieldIdIsPrefix: isFieldIdStartWith };
            var onSuccess = function (data) {
                if (isFieldIdStartWith) {
                    var splitter = ", ";
                    var value = "";
                    for (var n in data) {
                        var append = false;
                        for (var i = 0; i < data[n].length; i++) {
                            if (data[n][i] != ' ') {
                                append = true;
                                break;
                            }
                        }
                        if (append) {
                            value += data[n] + splitter;
                        }
                    }
                    if (value.substr(value.length - splitter.length) == splitter) {
                        value = value.substr(0, value.length - splitter.length);
                    }
                    this.texts[key] = value;
                } else if (Object.keys(data).length == 1) {
                    let fieldId = Object.keys(data)[0];
                    this.texts[key] = data[fieldId];
                }
            };
            var loadData = function () {
                $.ajax({
                    async: $('#bodyDiv').is(':visible'),
                    url: '/ElForm/GetField',
                    type: 'GET',
                    data: data,
                    context: obj
                }).done(resp => {
                    if (resp && resp.hasError == false) {
                        onSuccess.call(obj, resp.data);
                    }
                }).finally(function () {
                    this.finished++;
                });
            };
            if (identifyName) {
                if ($('[daskvnagam]').hasClass('skip-daskvnatext')) {
                    loadData();
                } else {
                    $.ajax({
                        async: $('#bodyDiv').is(':visible'),
                        url: '/ElForm/GetField',
                        type: 'GET',
                        data: { identifyName: identifyName, fieldId: "daskvnatext", fieldIdIsPrefix: false },
                        success: function (response) {
                            if (response && response.hasError == false) {
                                let resp = response.data;
                                if (resp && resp.fieldValue) {
                                    var date = key && / \d{2}\/\d{2}\/\d{4}$/.exec(key)
                                        ? key.substring(key.length - 11, key.length)
                                        : '';
                                    obj.texts[resp.fieldValue + date] = obj.texts[key];
                                    delete obj.texts[key];
                                    key = resp.fieldValue + date;
                                }
                            }
                        },
                        complete: function () {
                            loadData();
                        }
                    });
                }
            } else {
                var emptyData = {
                    fieldId: fieldId
                };
                onSuccess.call(obj, emptyData);
                obj.finished++;
            }
        }
    },

    SetValue: function () {
        for (var i = 0; i < this.items.length; i++) {
            var item = this.items[i];

            if (item.obj.finished != item.obj.total) {
                var that = this;
                setTimeout(function () { that.SetValue.apply(that); }, 100);
                return;
            }
        }

        var chooseDialogsData = [];

        for (var i = 0; i < this.items.length; i++) {
            var item = this.items[i];
            if (item.type != 0) {
                continue;
            }

            var obj = item.obj, includeSplitter = item.includeSplitter;
            var attr = item.toFieldWithAttr;
            var generatedValues = {};
            function getValuesForTextField(headerStyle) {
                if (generatedValues[headerStyle]) {
                    return generatedValues[headerStyle];
                }
                var values = [];
                for (var name in obj.texts) {
                    var header = name;
                    if (headerStyle == 'bold') {
                        header = '<b>'.HtmlEncode() + name + '</b>'.HtmlEncode();
                    }
                    var value = "";
                    if (item.includeName && typeof (header) == "string" && header.length > 0) {
                        value += "* " + header;
                    }
                    var addValue = true;
                    var text = obj.texts[name];
                    if (text != null && text.length > 0) {
                        if (value != '') {
                            value += '\n';
                        }
                        if (includeSplitter) {
                            value += "- ";
                        }
                        value += text;
                        for (var j = 0; j < values.length; j++) {
                            if (values[j] == value) {
                                addValue = false;
                                break;
                            }
                        }
                    }
                    if (addValue && value.length > 0) {
                        values.push(value);
                    }
                }
                generatedValues[headerStyle] = values;
                return values;
            };
            var allResultFields = $("textarea[" + attr + "], input[type=text][" + attr + "]").toArray();
            var inlineResultFields = $(allResultFields.filter(function (el) {
                return CKEDITOR.instances && CKEDITOR.instances[el.id];
            }));
            var normalResultFields = $(allResultFields.filter(function (el) {
                return !CKEDITOR.instances || !CKEDITOR.instances[el.id];
            }));
            if (inlineResultFields.length > 0) {
                var inlineValues = getValuesForTextField('bold');
                if (item.mergeFields || inlineValues.length <= 1) {
                    var textToSet = inlineValues.map(i => i.replace(/\n/g, '<br/>')).join("<br/>").HtmlDecode();
                    inlineResultFields.each(function (index, elem) {
                        setText(elem, textToSet);
                    });
                    for (var j = 0; j < inlineResultFields.length; j++) {
                        fitToContent(inlineResultFields[j]);
                    }
                } else {
                    var data = [];
                    for (var j = 0; j < inlineValues.length; j++) {
                        data.push({ text: inlineValues[j] });
                    }
                    if (data.length > 0) {
                        chooseDialogsData.push({
                            resultFieds: inlineResultFields,
                            title: attr,
                            data: data
                        });
                    }
                }
            }
            if (normalResultFields.length > 0) {
                var normalValues = getValuesForTextField('normal');
                if (item.mergeFields || normalValues.length <= 1) {
                    normalResultFields.val(normalValues.join("\n").HtmlDecode());
                    for (var j = 0; j < normalResultFields.length; j++) {
                        fitToContent(normalResultFields[j]);
                    }
                } else {
                    var data = [];
                    for (var j = 0; j < normalValues.length; j++) {
                        data.push({ text: normalValues[j] });
                    }
                    if (data.length > 0) {
                        chooseDialogsData.push({
                            resultFieds: normalResultFields,
                            title: attr,
                            data: data
                        });
                    }
                }
            }
        }

        if (chooseDialogsData.length > 0) {
            ChooseDialog(chooseDialogsData);
        }
    },

    run: function () {
        for (var i = 0; i < this.items.length; i++) {
            var item = this.items[i];

            switch (item.type) {
                case 0:
                    var ids = item.identifiers;

                    for (var name in ids) {
                        item.obj.texts[name] = null;
                        item.obj.total++;
                        this.FillObject.apply(this, [name, ids[name], item.fieldId, item.obj, item.isFieldIdStartWith, item.toFieldWithAttr]);
                    }
                    break;

                case 1:
                    var attr = item.toFieldWithAttr;
                    var fields = $("textarea[" + attr + "], input[type=text][" + attr + "]");
                    var splitter = fields.attr('splitter') || '\n';
                    var value = item.identifiers
                        .filter(function (item) {
                            return typeof (item) != "undefined";
                        }).join(splitter);

                    fields.val(value);
                    for (var j = 0; j < fields.length; j++) {
                        fitToContent(fields[j]);
                    }
                    break;
            }
        }
        var that = this;
        that.SetValue.apply(that);
    }
};
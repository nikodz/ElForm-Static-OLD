var Classifier = {
    tagsForId: [
        "textarea",
        "input"
    ],

    tagsForName: [
        "textarea",
        "input",
        "span"
    ],

    idAttrib: "ClassifierId",
    nameAttrib: "ClassifierName",
    suffixAttrib: "ClassifierSuffix",

    classifiers: {},

    init: function ($container) {
        if (!$container) {
            $container = $(document);
        }
        this.classifiers = {};

        var idElements = [];
        for (var i = 0; i < this.tagsForId.length; i++) {
            idElements = $.merge(idElements, $container.find(this.tagsForId[i]));
        }

        var nameElements = [];
        for (var i = 0; i < this.tagsForName.length; i++) {
            nameElements = $.merge(nameElements, $container.find(this.tagsForName[i]));
        }

        $container.find(idElements).each(function () {
            if ($(this).attr(Classifier.idAttrib) != undefined) {
                this.classifierId = $(this).attr(Classifier.idAttrib);
                Classifier.classifiers[this.classifierId] = [];
                var change = function () {
                    var classifierId = this.classifierId;
                    var value = $(this).val();
                    var suffix = $(this).attr(Classifier.suffixAttrib) || '';
                    if (value == '') {
                        var elements = Classifier.classifiers[classifierId];
                        for (var i = 0; i < elements.length; i++) {
                            $(elements[i]).val('');
                        }
                    } else if (value != undefined) {
                        Classifier.update.apply(this, [classifierId, value, suffix]);
                    }
                };
                this.onchange = change;
                this.onkeyup = change;
            }
        });

        $container.find(nameElements).each(function () {
            var classifier = $(this).attr(Classifier.nameAttrib);
            if (classifier != undefined && Classifier.classifiers[classifier] != undefined) {
                Classifier.classifiers[$(this).attr(Classifier.nameAttrib)].push(this);
            }
        });

        
        $container.find(idElements).each(function () {
            if ($(this).attr(Classifier.idAttrib) != undefined) {
                var nameElements = Classifier.classifiers[this.classifierId];
                var suffix = $(this).attr(Classifier.suffixAttrib);
                for (var i = 0; i < nameElements.length; i++) {
                    var nameElement = nameElements[i];
                    nameElement.classifierId = $(this).attr(Classifier.idAttrib);
                    nameElement.idElement = this;
                    nameElement.onchange = function () {
                        if (window.showModalDialog) {
                            var retValue = showModalDialog(getUrl("ClassifierSearch.html"), { search: this.value, suffix: suffix }, "dialogWidth:800px; dialogHeight:600px; dialogLeft:100px; dialogTop:50px; resizable: yes; scroll: no; status: no;");
                            if (retValue != undefined) {
                                var elements = Classifier.classifiers[this.classifierId];
                                var idElement = this.idElement;
                                for (var i = 0; i < elements.length; i++) {
                                    if (retValue != undefined && retValue.id != undefined && retValue.name != undefined) {
                                        $(idElement).val(retValue.id);
                                        $(elements[i]).val(retValue.name);
                                    } else {
                                        $(elements[i]).val("");
                                    }
                                }
                            }
                        } else {
                            var modal = window.open(getUrl("ClassifierSearch.html"), null, "width=600,height=400,left=200,top=100,modal=yes,alwaysRaised=yes", null);
                            modal.window.dialogArguments = { search: this.value, suffix: suffix };
                            modal.window.onbeforeunload = function () {
                                var retValue = modal.window.returnValue;
                                if (retValue) {
                                    var elements = Classifier.classifiers[nameElement.classifierId];
                                    var idElement = nameElement.idElement;
                                    for (var i = 0; i < elements.length; i++) {
                                        if (retValue != undefined && retValue.id != undefined && retValue.name != undefined) {
                                            $(idElement).val(retValue.id);
                                            $(elements[i]).val(retValue.name);
                                        } else {
                                            $(elements[i]).val("");
                                        }
                                    }
                                }
                            };
                        }
                    };
                }
            }
        });
    },

    update: function (classifierId, classifierIdValue, suffix) {
        $.ajax({
            url: getUrl("SI/GetClassifier/"),
            type: "POST",
            data: {
                id: classifierIdValue,
                suffix: suffix
            },
            context: this
        }).done(function (data) {
            var elements = Classifier.classifiers[classifierId];
            for (var i = 0; i < elements.length; i++) {
                if (data != undefined && data.id != undefined && data.name != undefined) {
                    $(this).val(data.id);
                    $(elements[i]).val(data.name);
                } else {
                    $(elements[i]).val("");
                }
            }
        });
    }
};
function CopyFields() {
    if (window.copyFieldsSuccessNotify) {
        window.copyFieldsSuccessNotify.close();
    }
    getFieldsToSave(function (fields) {
        $.ajax({
            url: getUrl("CopyPast/CopyFields"),
            type: "post",
            data: {
                userId: UserId,
                fields: fields
            },
            success: function (resp) {
                if (resp) {
                    if (resp.success) {
                        window.copyFieldsSuccessNotify = $.notify(
                            {
                                message: 'ველები დაკოპირდა წარმატებით'
                            },
                            {
                                type: "success",
                                delay: 5000
                            }
                        );
                    } else {
                        alert(resp.message);
                    }
                }
            }
        });
    });
}

function PastFields() {
    if (window.pasteFieldsSuccessNotify) {
        window.pasteFieldsSuccessNotify.close();
    }
    $.ajax({
        url: getUrl("CopyPast/PastFields"),
        type: "post",
        data: {
            userId: UserId
        },
        success: function (resp) {
            if (resp) {
                if (resp.success) {
                    var data = resp.data;
                    var setValue = function (element, value) {
                        var $element = $(element);
                        if ($element.hasClass('skip-template')) {
                            return;
                        }
                        var mohClassifierSelectors = mohClassifierTypes
                            .concat([
                                'moh-medicament',
                                'nosology-name'
                            ])
                            .map(function (n) {
                                return '[moh-' + n.toLowerCase() + '="' + element.id + '"]';
                            }).join(', ');
                        if ($(mohClassifierSelectors).length === 0
                            && $('[moh-medicament="' + element.id + '"]').length === 0
                            && $('[nosology-name="' + element.id + '"]').length === 0
                            && (
                                element.disableTemplate
                                || (
                                    element.readOnly
                                    && !$(element).hasClass('ignore-readonly')
                                )
                            )
                        ) return;
                        if ($('[btn-recipe="' + element.id + '"]').length > 0) return;
                        if ($('[btn-eprescription="' + element.id + '"]').length > 0) return;
                        var onchange = element.onchange;
                        if (element.outerHTML.toLowerCase().indexOf(Classifier.nameAttrib.toLowerCase()) > -1) {
                            element.onchange = null;
                        }
                        if (!getText(element).trim() || $(element).is("[template-override]")) {
                            setText(element, value);
                        }
                        element.onchange = onchange;
                    };
                    var splitId = function (s) {
                        var match = /^(.+_)(\d+)$/.exec(s);
                        if (match) {
                            return {
                                success: true,
                                pref: match[1],
                                num: match[2]
                            };
                        }
                        return { success: false };
                    };
                    var nonRepeatables = data.filter(function (item) { return !splitId(item.ElementId).success; });
                    var repeatables = data.filter(function (item) { return splitId(item.ElementId).success; });
                    var repeatablesGroup = {};
                    for (var i = 0; i < repeatables.length; i++) {
                        var idPrefix = splitId(repeatables[i].ElementId).pref;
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
                                var itemNum = +splitId(repeatables[i].ElementId).num;
                                if (!repeatablesGroup[c][itemNum]) {
                                    repeatablesGroup[c][itemNum] = [];
                                }
                                repeatablesGroup[c][itemNum].push({
                                    idPrefix: idPrefix,
                                    value: repeatables[i].ElementValue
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
                    for (var j = 0; j < nonRepeatables.length; j++) {
                        try {
                            setValue(document.getElementById(nonRepeatables[j].ElementId), nonRepeatables[j].ElementValue);
                        } catch (e) { }
                    }
                    window.pasteFieldsSuccessNotify = $.notify(
                        {
                            message: 'ველები ჩაფეისთდა წარმატებით'
                        },
                        {
                            type: "success",
                            delay: 5000
                        }
                    );
                } else {
                    alert(resp.message);
                }
            }
        }
    });
}

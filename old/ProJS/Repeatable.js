function AddElemenetFromRepeatable($element, value, idNumber) {
    var repeatableId = $element.attr("repeatable-id");
    var $template = $("." + repeatableId + "_container");
    var $newContainer = $template.length > 0
        ? $template.clone()
        : $element.is("input:text")
            ? $('<div class="' + repeatableId + '_container"><input class="' + repeatableId + '_field" /></div>')
            : $('<div class="' + repeatableId + '_container"><textarea class="' + repeatableId + '_field"></textarea></div>');
    var $field = $newContainer.find("." + repeatableId + "_field");
    var newIdNumber = 1;
    if (idNumber > 0) {
        newIdNumber = idNumber;
    } else {
        var newId = repeatableId + "_" + newIdNumber;
        while ($("#" + newId).length > 0) {
            newId = repeatableId + "_" + ++newIdNumber;
        }
    }
    $field.val(value).attr("id", repeatableId + "_" + newIdNumber).removeClass(repeatableId + "_field");
    if ($template.length > 0) {
        $template.after($newContainer);
    }

    if ($element.is("[repeatable-container-style]")) {
        $newContainer.attr("style", $element.attr("repeatable-container-style"));
    }
    if ($element.is("[repeatable-container-class]")) {
        $field.attr("class", $element.attr("repeatable-container-class"));
    }

    if ($element.is("[repeatable-field-style]")) {
        $field.attr("style", $element.attr("repeatable-field-style"));
    }
    if ($element.is("[repeatable-field-class]")) {
        $field.attr("class", $element.attr("repeatable-field-class"));
    }
    if ($field.is("textarea.textarea-auto-resize")) {
        $field.removeClass("textarea-initialized");
        $field.each(function (i, e) { initializeTextarea(e); });
    }
    $element.after($newContainer);

    $newContainer.removeClass(repeatableId + "_container");
    $newContainer.show();
    $element.val(null);
    $field.trigger("autoresize");

    Classifier.init($newContainer);
    setKeyboard($newContainer.find("input, textarea"));
}

function Repeatable($elements) {
    $elements.each(function (index, element) {
        var $element = $(element);
        if ($element.is("select")) {
            $element.on("change", function () {
                var $this = $(this);
                AddElemenetFromRepeatable($this, $this.find("option:selected").text());
            });
        } else if ($element.is("input:text, textarea")) {
            $element.on("change", function () {
                var $this = $(this);
                AddElemenetFromRepeatable($this, $this.val());
            });
        }
        $("." + $element.attr("repeatable-id") + "_container").hide();
    });
}

function OnRepeatableButtonClick($element, n) {
    var templateClass = $element.attr("repeatable-button");
    var $template = $(".no-print." + templateClass);

    var resultCustomContainer = $element.attr("repeatable-container");
    var $resultCustomContainer = resultCustomContainer ? $("." + resultCustomContainer) : null;

    var containers = $("[container-num]." + templateClass).toArray();
    var maxNum = containers.length > 0
        ? containers.map(function (e) { return +$(e).attr("container-num"); }).reduce(function (prev, curr) { return Math.max(prev, curr); })
        : 0;
    var num = n ? n : maxNum + 1;
    var $container = $template.clone().removeClass("no-print").attr("container-num", num);
    if ($('.save-only-users-data').length > 0) {
        // Add hidden field for user id in container
        var userFieldId = templateClass.replace('-', '_') + '_user_' + num;
        var userId = n ? '' : UserId;
        $container.append('<input type="hidden" class="repeatable-user-field no-print skip-template" id="' + userFieldId + '" value="' + userId + '" />');
        $container.find('span.repeatable-creator-user').text(userId)
    }
    var changeAttributeName = function ($container, originalName, newName) {
        $container.find("[" + originalName + "]").each(function (index, element) {
            var $element = $(element);
            $element.attr(newName, $element.attr(originalName) + num);
            $element.removeAttr(originalName);
        });
    };
    for (var i = 0; i < mohClassifierTypes.length; i++) {
        var type = mohClassifierTypes[i].toLowerCase();
        changeAttributeName($container, "moh-" + type + "-repeatable", "moh-" + type);
    }
    changeAttributeName($container, "moh-medicament-repeatable", "moh-medicament");
    changeAttributeName($container, "nosology-name-repeatable", "nosology-name");

    $container.find(".no-save").each(function (index, field) {
        var $field = $(field);
        var id = $field.attr("id");
        if (id && id[id.length - 1] === "_") {
            $field.attr("id", id + num).removeClass("no-save");
            if ($field.attr('name') && $field.attr('name').endsWith('_')) {
                $field.attr('name', $field.attr('name') + num);
            }
        }
        if ($field.is("[" + Classifier.nameAttrib + "]")) {
            $field.attr(Classifier.nameAttrib, $field.attr(Classifier.nameAttrib) + "_" + num);
        }
        if ($field.is("[" + Classifier.idAttrib + "]")) {
            $field.attr(Classifier.idAttrib, $field.attr(Classifier.idAttrib) + "_" + num);
        }
        var copyFrom = $field.attr('copy-from');
        if (copyFrom) {
            var value = getText($('[id="' + copyFrom + '"]')[0]);
            setText(field, value, true, true);
        }
    });
    $container.show();
    if ($resultCustomContainer) {
        $resultCustomContainer.append($container);
    } else if (containers.length > 0 && !$element.hasClass("insert-on-top")) {
        $(containers[containers.length - 1]).after($container);
    } else {
        $template.after($container);
    }
    $container.find('[data-toggle="tooltip"]').tooltip();

    $container.find(".keyboard-initialized").removeClass("keyboard-initialized");
    var $cutButton = $container.find(".cut-repeatable-item");
    if ($cutButton.length === 0) {
        $cutButton = $('<button type="button" class="cut-repeatable-item" style="vertical-align: top;"><span class="glyphicon glyphicon-minus" style="color: red;"></span></button>');
        var $cutContainer = $container.find('.cut-item-container');
        if ($cutContainer.length > 0) {
            $cutContainer.prepend($cutButton);
        } else {
            $container.prepend($cutButton);
        }
    }
    $cutButton.addClass("no-print");
    $cutButton.attr("repeatable-item-container-num", num);
    $cutButton.on("click", function (event, skipConfirm) {
        var removeAction = function () {
            var $this = $(event.delegateTarget);
            var containerNum = $this.attr("repeatable-item-container-num");
            $container.find("input[id], textarea[id], select[id], span[id]").each(function (index, element) {
                setText(element, '', true, true);
            });
            $container.hide();
            $container
                .addClass('skip-validations')
                .addClass('repeatable-section-deleted');
            $container.trigger('section.deleted', [containerNum, $container[0]]);
        };
        if (skipConfirm) {
            removeAction();
            return;
        }
        bootbox.confirm({
            message: 'ნამდვილად გსურთ სექციის წაშლა?',
            buttons: {
                confirm: {
                    label: 'კი',
                    className: 'btn-success'
                },
                cancel: {
                    label: 'არა',
                    className: 'btn-danger'
                }
            },
            callback: function (r) {
                if (r) {
                    removeAction();
                }
            }
        });
    });


    var printTags = $container.find('[print-tag]');
    for (var i = 0; i < printTags.length; i++) {
        setPrintTagOnclick(printTags[i]);
    }

    InitMohClassifiers($container);
    InitMohMedicament($container);
    InitializeNosolgoySelector($container);
    PersonSelector.initialize($container, 'repeatable');
    if (!n) {
        $container.find('.auto-set-author').each(function (index, element) {
            var $element = $(element);
            PersonSelector.search(UserId.toString()).then(function (people) {
                if (!people || !people.length) {
                    return;
                }
                var person = people[0];
                setText($element[0], '[' + person.code + '] ' + person.firstname + ' ' + person.lastname);
                $element.trigger('person_selected', person);
            });
        });
    }
    Classifier.init($container);
    setKeyboard($container.find("input, textarea"));
    initElFormDateTimePicker($container.find(".elform-datetimepicker, .elform-datepicker, .elform-timepicker, .elform-yearpicker"));
    if ($container.find("textarea[autoresize], textarea.textarea-auto-resize").length > 0) {
        $container.find("textarea[autoresize], textarea.textarea-auto-resize").removeClass("textarea-initialized");
        $container.find("textarea[autoresize], textarea.textarea-auto-resize").each(function (i, e) { initializeTextarea(e); });
    }
    if (!n) {
        $container.find("input[request-research-kod]:checkbox").prop("checked", true);
        let guid = newGuid();
        if (guid) {
            $container.find('span.container-identifier').text(guid);
        }
    }
    $element.trigger('section.added', [num, $container]);
    return {
        $container: $container,
        num: num
    };
}

function RepeatableOnLoad() {
    var $elements = $("[repeatable-id]");
    $elements.each(function (index, element) {
        var $element = $(element);
        var tempalteId = $element.attr("repeatable-id");
        var regex = new RegExp("^" + tempalteId + "_(\\d+)$");
        var keys = Object.keys(Elements).filter(function (k) { return regex.test(k); });
        for (var i = 0; i < keys.length; i++) {
            var key = keys[i];
            var idNumber = key.match(regex)[1];
            AddElemenetFromRepeatable($element, Elements[key], idNumber);
        }
        Repeatable($element);
    });

    $("[repeatable-button]").click(function (event) {
        var $button = $(this);
        var defaultSelector = $button.attr("default-selector");
        if (defaultSelector) {
            var templateClass = $button.attr("repeatable-button");
            if (templateClass) {
                var $template = $(".no-print." + templateClass);
                var $defaultSelector = $template.find('[id="' + defaultSelector + '"]');
                if ($defaultSelector.length === 1) {
                    var nosologyNameRepeatable = $defaultSelector.attr("nosology-name-repeatable");
                    if (nosologyNameRepeatable) {
                        var serviceType = $defaultSelector.attr('service-type');
                        serviceType = serviceType == 'diagnosis' ? 1
                            : serviceType == 'research' ? 2
                                : serviceType == 'all' ? 0
                                    : 2;
                        openNosologySelector($defaultSelector.attr("nosology-type"), $defaultSelector.attr("custom-nosology-type"), function (kod, name) {
                            var newSection = OnRepeatableButtonClick($button);
                            var $kod = newSection.$container.find('[id="' + defaultSelector + newSection.num + '"]');
                            var $name = newSection.$container.find('[id="' + nosologyNameRepeatable + newSection.num + '"]');
                            setText($kod[0], kod);
                            setText($name[0], name);
                            $kod.trigger('si.change');
                            nosologyPriceSet($kod, kod);
                        }, true, serviceType);
                        return;
                    }
                }
            }
        }
        OnRepeatableButtonClick($button);
    });

    $(document).on("custom-field-load", function (event, data) {
        if (data && Object.keys(data).length > 0) {
            $("[repeatable-button]:not(.repeatable-only-manual)").each(function (index, element) {
                var $element = $(element);
                var templateClass = $element.attr("repeatable-button");
                var $template = $(".no-print." + templateClass);
                var fields = $template.find(".no-save").toArray();
                if (fields.length > 0) {
                    var idsPrefixes = fields
                        .map(function (e) {
                            return $(e).attr("id");
                        }).filter(function (item) {
                            return item && item[item.length - 1] === "_";
                        });
                    var localDataKeys = Object.keys(data).filter(function (key) {
                        return idsPrefixes.filter(function (idPrefix) {
                            return key.length > idPrefix.length && key.substring(0, idPrefix.length) === idPrefix && /^\d+$/.test(key.substring(idPrefix.length));
                        }).length > 0;
                    });
                    var nums = localDataKeys.map(function (key) {
                        return +key.match(/_(\d+)$/)[1];
                    }).filter(function (value, index, self) {
                        return self.indexOf(value) === index;
                    }).sort(function (a, b) { return a - b; });
                    for (var k = 0; k < nums.length; k++) {
                        OnRepeatableButtonClick($element, nums[k]);
                    }

                    for (var i = 0; i < localDataKeys.length; i++) {
                        var Element = getId(localDataKeys[i]);
                        if (Element) {
                            setText(Element, GeoTimes_To_Unicode(data[localDataKeys[i]].HtmlDecode()), true, true);
                        }
                    }
                }
            });
            $('[container-num]:not(.repeatable-section-deleted)')
                .each(function (index, container) {
                    var $container = $(container);
                    var $userField = $container.find('.repeatable-user-field');
                    if (
                        $userField.length > 0
                        && $userField.attr('id')
                        && data[$userField.attr('id')]
                        && data[$userField.attr('id')] != '0'
                    ) {
                        $userField.val(data[$userField.attr('id')]);
                        $container.find('span.repeatable-creator-user').text(data[$userField.attr('id')]);
                    }
                    var userId = $userField.val();
                    if (userId && userId != '0' && userId != UserId) {
                        MakeRepeatableContainerReadonly($container);
                    }
                });
            var repeatableOrderContainers = document.querySelectorAll("[repeatable-order]");
            for (var i = 0; i < repeatableOrderContainers.length; i++) {
                RepeatableSort(repeatableOrderContainers[i]);
            }
        }
    });
}

function MakeRepeatableContainerReadonly($container) {
    $container.find('.cut-repeatable-item').hide();
    $container.find('[id]:not(.no-save)').each(function (index, element) {
        var $element = $(element);
        if ($element.is('[id]') && !$element.is('.no-save')) {
            $element
                .attr('disabled', 'disabled')
                .addClass('field-readonly')
                .addClass('other-users-field');
        }
    });
    $container.addClass('other-users-container');
}

function RepeatableSort(container) {
    if (typeof (container) == typeof ("")) {
        container = document.querySelector(container);
    }
    var customOrder = container.getAttribute("repeatable-order");
    if (customOrder) {
        var getFormatFunc = function (element) {
            var format = null;
            if (element.classList.contains("elform-datetimepicker")) {
                format = "DD/MM/YYYY HH:mm";
                if (element.hasAttribute("include-seconds")) {
                    format += ":ss";
                }
            } else if (element.classList.contains("elform-datepicker")) {
                format = "DD/MM/YYYY";
            } else if (element.classList.contains("elform-timepicker")) {
                format = "HH:mm";
                if (element.hasAttribute("include-seconds")) {
                    format += ":ss";
                }
            } else if (element.classList.contains("elform-yearpicker")) {
                format = "YYYY";
            }
            return format;
        };
        var sortedList = $(container).find("[container-num]")
            .toArray()
            .sort(function (a, b) {
                var orderA = a.querySelector("." + customOrder);
                var orderB = b.querySelector("." + customOrder);
                var textA = getText(orderA);
                var textB = getText(orderB);
                if (!textA) {
                    return -1;
                }
                if (!textB) {
                    return 1;
                }
                return moment(textA, getFormatFunc(orderA))
                    .diff(
                        moment(textB, getFormatFunc(orderB)),
                        "seconds"
                    );
            });
        for (var i = 0; i < sortedList.length; i++) {
            container.appendChild(sortedList[i]);
        }
    }
}

function initializeStaticRepeatable() {
    var staticContainers = $('[static-repeatable]').toArray();
    for (var i = 0; i < staticContainers.length; i++) {
        var $container = $(staticContainers[i]);
        var staticName = $container.attr('static-repeatable');
        $container.data('next-index', 1);
        $('[static-repeatable-button="' + staticName + '"]').on('click', function () {
            addStaticRepeatableSection($('[static-repeatable="' + $(this).attr('static-repeatable-button') + '"]:not([static-container-name])'));
        });
    };
    $('[static-container-name][static-container-num] .textarea-initialized').trigger('autoresize');
}

function addStaticRepeatableContainerByField(staticId, savedFields) {
    var pattern = /^(.+_)(\d+)$/;
    if (!pattern.test(staticId)) {
        return;
    }
    var match = pattern.exec(staticId);
    var staticIdPrefix = match[1];
    var index = match[2];
    if (!staticIdPrefix || staticIdPrefix.length === 0 || staticIdPrefix[staticIdPrefix.length - 1] !== '_') {
        return;
    }

    var $staticId = $('[static-id="' + staticIdPrefix + '"]');
    var $parents = $staticId.parents('[static-repeatable]');
    if ($parents.length === 0) {
        return;
    }
    var $container = $($parents[0]);
    var staticName = $container.attr('static-repeatable');
    if ($('[static-container-name="' + staticName + '"][static-container-num="' + index + '"]').length === 0) {
        addStaticRepeatableSection($container, index);
        var $newContainer = $('[static-container-name="' + staticName + '"][static-container-num="' + index + '"]');
        $newContainer.find('[id]').each(function (index, element) {
            var $element = $(element);
            var id = $element.attr('id');
            if (savedFields && savedFields[id]) {
                setText(element, GeoTimes_To_Unicode(savedFields[id].HtmlDecode()), true);
                if (element.onkeyup) {
                    element.onkeyup();
                }
                if (element.onchange) {
                    element.onchange();
                }
                $(element).trigger("keyup").trigger("change");
            }
        });
    }
}

function addStaticRepeatableSection($container, index) {
    var newIndex = +$container.data('next-index');
    var staticName = $container.attr('static-repeatable');

    var $newContainer = $container.clone();
    var currentIndex = index || newIndex;
    $newContainer
        .removeAttr('static-repeatable')
        .attr('static-container-name', staticName)
        .attr('static-container-num', currentIndex)
        .show();

    $newContainer.find('[static-id]').each(function (i, element) {
        var $staticElement = $(element);
        var staticId = $staticElement.attr('static-id');
        if (staticId && staticId.length > 0 && staticId[staticId.length - 1] === '_') {
            $staticElement.attr('static-id', staticId + currentIndex.toString());
        }
    });
    $newContainer.find('[id].no-save').each(function (i, element) {
        var $element = $(element);
        var id = $element.attr('id');
        if (id && id.length > 0 && id[id.length - 1] === '_') {
            $element
                .attr('id', id + currentIndex.toString())
                .removeClass('no-save');
        }
    });

    var targetClass = $container.attr('target');
    if (targetClass) {
        $('.' + targetClass).append($newContainer);
    } else {
        var $appendAfter = $container;
        var $existingContainers = $('[static-container-num][static-container-name="' + staticName + '"]')
            .toArray()
            .map(function (e) {
                return {
                    index: +$(e).attr('static-container-num'),
                    $container: $(e)
                };
            }).sort(function (a, b) { return b.index - a.index; });
        if ($existingContainers.length > 0) {
            $appendAfter = $existingContainers[0].$container;
        }
        $newContainer.insertAfter($appendAfter);
    }
    var $textareas = $newContainer.find('textarea');
    $textareas.removeClass('textarea-initialized');
    $textareas.each(function (i, element) {
        initializeTextarea(element);
    });
    $textareas.trigger('autoresize');

    if (index && index > newIndex) {
        newIndex = index;
    }
    $container.data('next-index', (newIndex + 1).toString());
}

function addRepeatableTemplate(fields) {
    if (!fields || !Object.keys(fields).length) {
        return;
    }
    bootbox.prompt({
        title: 'შეიყვანეთ შაბლონის დასახელება',
        callback: function (templateName) {
            if (templateName === null) {
                return true;
            } else if (!templateName) {
                return false;
            }
            fetchBasicJsonPostJson('/ElForm/AddRepeatableTemplate', {
                data: {
                    name: templateName,
                    formName: FormName,
                    fields: fields
                }
            }).then(resp => {
                if (resp) {
                    if (resp.hasError === false) {
                        bootbox.hideAll();
                    } else {
                        bootbox.alert(`[${resp.error}] ${resp.message}`);
                    }
                }
            });
            return false;
        }
    });
}

function decodeOldTemplateFields(fields) {
    var decoded = {};
    for (var fieldId in fields) {
        if (fields.hasOwnProperty(fieldId)) {
            var value = fields[fieldId];
            if (value) {
                value = value.replace(/%([^\da-fA-F])/g, function (a, b) { return '%25' + b; });
                value = decodeURIComponent(value).HtmlDecode();
            }
            decoded[fieldId] = value;
        }
    }
    return decoded;
}

async function loadRepeatableTemplate(callback) {
    if (!callback) {
        return;
    }
    let userFilter = getRepeatableTemplateUserFilter();
    let templates = [];
    let requestNumber = 0;
    var liStyle = 'background-color: lightblue; cursor: pointer; margin: 2px; padding: 3px; border-radius: 10px;';
    var dialogHtml = '<div>';
    dialogHtml += `<label style="padding: 3px; cursor: pointer;"><input type="radio" name="repeatable_template_user_filter" value="0" ${userFilter == 0 ? 'checked' : ''} /> ყველა</label>`;
    dialogHtml += `<label style="padding: 3px; cursor: pointer;"><input type="radio" name="repeatable_template_user_filter" value="1" ${userFilter == 1 ? 'checked' : ''} /> ჩემი</label>`;
    dialogHtml += `<label style="padding: 3px; cursor: pointer;"><input type="radio" name="repeatable_template_user_filter" value="2" ${userFilter == 2 ? 'checked' : ''} /> სხვისი</label>`;
    dialogHtml += '<label style="padding: 3px; cursor: pointer;"><input type="checkbox" id="repeatable_template_old_template_filter" /> ძველი</label>';
    dialogHtml += '</div>';
    dialogHtml += '<div style="margin: 10px 0;"><input type="text" class="form-control" id="repeatable_template_search" placeholder="ძებნა..." /></div>';
    dialogHtml += '<ul id="repeatable_template_list"></ul>';
    var $dialog = bootbox.dialog({
        title: 'აირჩიეთ შაბლონი',
        message: dialogHtml,
    });
    var $list = $dialog.find('#repeatable_template_list');

    var applySearch = function () {
        var searchText = $dialog.find('#repeatable_template_search').val().toLowerCase();
        $list.find('li[template-id]').each(function () {
            var $li = $(this);
            $li.toggle(!searchText || $li.attr('template-name').indexOf(searchText) >= 0);
        });
    };

    var renderTemplates = function () {
        $list.html(templates
            .sort((a, b) => a.Name.localeCompare(b.Name))
            .map(function (item) {
                var userIdText = item.UserId == UserId ? '' : '[' + item.UserId + '] ';
                var removeButton = item.UserId != UserId ? ''
                    : '<span class="glyphicon glyphicon-remove wm-clickable remove-template" style="color: red;" title="წაშლა"></span> ';
                return '<li style="' + liStyle + '" template-id="' + item.Id + '" template-name="' + item.Name.toLowerCase().HtmlEncode() + '">' + removeButton + userIdText + item.Name.HtmlEncode() + '</li>';
            }).join(''));
        applySearch();
    };

    var reloadTemplates = async function () {
        var currentRequestNumber = ++requestNumber;
        $list.html('<li style="list-style: none;">იტვირთება...</li>');
        let resp = await fetchBasicJsonPostJson('/ElForm/GetRepeatableTemplate', {
            data: {
                formName: FormName,
                userFilter: +$dialog.find('[name=repeatable_template_user_filter]:checked').val(),
                oldTemplate: $dialog.find('#repeatable_template_old_template_filter').is(':checked')
            }
        });
        // ignore stale responses when filters changed while loading
        if (currentRequestNumber !== requestNumber) {
            return;
        }
        if (resp && resp.hasError === false) {
            templates = resp.data || [];
            renderTemplates();
        } else {
            templates = [];
            $list.html('<li style="list-style: none; color: red;">' + (resp ? `[${resp.error}] ${resp.message}` : 'შეცდომა').HtmlEncode() + '</li>');
        }
    };

    $dialog.on('click', '[template-id]', function (event) {
        var templateId = $(event.currentTarget).attr('template-id');
        var template = templates.find(function (item) { return item.Id == templateId; });
        if (!template) {
            return;
        }
        var isOldTemplate = template.Name.indexOf('^') === 0;
        fetchBasicJsonPostJson('/ElForm/GetRepeatableTemplateFields', {
            data: {
                id: templateId
            }
        }).then(resp => {
            if (resp && resp.hasError === false) {
                let fields = resp.data;
                if (fields && Object.keys(fields).length > 0) {
                    callback(isOldTemplate ? decodeOldTemplateFields(fields) : fields);
                    $dialog.modal('hide');
                }
            }
        });
    });
    $dialog.on('click', '[name=repeatable_template_user_filter]', function () {
        setRepeatableTemplateUserFilter($(this).val());
        reloadTemplates();
    });
    $dialog.on('change', '#repeatable_template_old_template_filter', function () {
        reloadTemplates();
    });
    $dialog.on('input', '#repeatable_template_search', function () {
        applySearch();
    });
    $dialog.on('click', '.remove-template', function (event) {
        event.stopPropagation();
        var templateId = $(event.target).parents('li').attr('template-id');
        bootbox.confirm({
            message: 'ნამდვილად გსურთ შაბლონის წაშლა?',
            buttons: {
                confirm: {
                    label: 'კი',
                    className: 'btn-danger'
                },
                cancel: {
                    label: 'არა',
                    className: 'btn-default'
                }
            },
            callback: function (r) {
                if (!r) {
                    return;
                }
                fetchBasicJsonPostJson('/ElForm/RemoveRepeatableTemplate', {
                    data: {
                        id: templateId
                    }
                }).then(resp => {
                    if (resp && resp.hasError === false) {
                        reloadTemplates();
                    }
                });
            }
        });
    });

    await reloadTemplates();
}

$(function () {
    $(document).on('click', '[container-num] .repeatable-template-add', function (event) {
        var $container = $(event.target).parents('[container-num]');
        var fieldsInContainer = $container.find('[id]')
            .toArray()
            .filter(function (e) { return !$(e).hasClass('repeatable-user-field'); })
            .map(function (e) {
                return {
                    id: $(e).attr('id').replace(/_\d+$/, '_'),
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
    $(document).on('click', '[container-num] .repeatable-template-load', function (event) {
        var $container = $(event.target).parents('[container-num]');
        var fieldsInContainer = $container.find('[id]').toArray().map(function (e) { return $(e).attr('id'); });
        loadRepeatableTemplate(function (fields) {
            for (var i = 0; i < fieldsInContainer.length; i++) {
                var fieldId = fieldsInContainer[i];
                var fieldIdPrefix = fieldId.replace(/_\d+$/, '_');
                var value = fields[fieldIdPrefix];
                var $targetField = $('[id="' + fieldId + '"]');
                if (
                    !value
                    || $targetField.is('[disabled]')
                    || $targetField.is('[readonly]')
                    || $targetField.hasClass('field-readonly')
                    || $targetField.hasClass('other-users-field')
                    || $targetField.hasClass('skip-template')
                    || $targetField.hasClass('repeatable-user-field')
                ) {
                    continue;
                }
                setText($targetField[0], value, true, true);
                $targetField.trigger('template.restore');
            }
        });
    });
});

function loadRepeatableFromAnotherForm(options) {
    if (
        !options
        || !options.formName
        || !options.fields
        || !Object.keys(options.fields).length
        || !options.target
        || !options.displayTemplate
    ) {
        return;
    }
    return fetch(getUrl('SI/GetHistoryFormFields'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: $.param({
            place: Place,
            historyCode: HistoryCode,
            formName: options.formName
        })
    }).then(function (r) { return r.json(); })
        .then(function (data) {
            if (data && Object.keys(data).length > 0) {
                var idDetails = Object.keys(data).map(function (key) {
                    return repeatableIdDetails(key);
                }).filter(function (item) { return item; });
                var uniqueIndexes = idDetails
                    .map(function (item) { return item.index; })
                    .filter(function (value, index, self) { return self.indexOf(value) === index; });
                var groupedData = uniqueIndexes.map(function (index) {
                    return idDetails
                        .filter(function (item) { return item.index == index; })
                        .reduce(function (res, curr) {
                            res[curr.prefix] = data[curr.prefix + curr.index];
                            return res;
                        }, { choose_list_index: index });
                });
                return ChooseListAsync({
                    title: 'აირჩიეთ ჩანაწერი',
                    data: groupedData,
                    valueSelector: function (item) {
                        return item.choose_list_index;
                    },
                    nameSelector: function (item) {
                        var template = options.displayTemplate;
                        var match = /\{[^}]+\}/.exec(template);
                        while (match) {
                            var key = match[0].replace(/[{}]/g, '');
                            template = template.replace(match[0], item[key] || '');
                            match = /\{[^}]+\}/.exec(template);
                        }
                        return template;
                    }
                }).then(function (item) {
                    var $target = $(options.target);
                    var $container = $target.parents('[container-num]');
                    var containerNum = $container.attr('container-num');
                    Object.keys(options.fields).forEach(function (prefix) {
                        var targetFieldIdPrefix = options.fields[prefix];
                        if (targetFieldIdPrefix) {
                            var $field = $container.find('[id="' + targetFieldIdPrefix + containerNum + '"]');
                            if ($field.length === 1) {
                                setText($field[0], item[prefix] || '');
                            }
                        }
                    });
                });
            }
        });
}

function repeatableIdDetails(id) {
    var pattern = /^(.+_)(\d+)$/;
    if (!pattern.test(id)) {
        return null;
    }
    var match = pattern.exec(id);
    return {
        prefix: match[1],
        index: match[2]
    };
}
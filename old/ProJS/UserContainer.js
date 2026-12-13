$(document).on('after-elform-load', function () {
    function newGuid() {
        return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0,
                v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    // set user-container-button click event and set initialize data
    $('[user-container-button]:not(.ehr-field-readonly)').each(function () {
        // get template tag
        var $button = $(this);
        var templateClassName = $button.attr('user-container-button');
        var $template = $('.' + templateClassName);
        $template.attr('user-container-template-name', templateClassName);
        $template.hide();

        $template.find('[id]').each(function () {
            var $element = $(this);
            $element.attr('user-container-id', $element.attr('id'));
            $element.removeAttr('id');
        });


        var parentClass = $button.attr('user-container-parent');
        var $parent = parentClass ? $('.' + parentClass) : null;

        var clickAction = function ($button, userParam, guidParam) {
            var $userContainer = $template.clone();
            var user = userParam || UserId;
            var guid = guidParam || newGuid();
            if (!guid) {
                return;
            }
            $userContainer
                .attr('user-container-user', user)
                .attr('user-container-guid', guid)
                .removeClass('no-print')
                .show();
            var removeContainer = function () {
                $userContainer.trigger('section.removed', [{
                    user: user,
                    guid: guid
                }]);
                $userContainer.remove();z
            };
            // skip confirmation from js: $container.find('.user-container-remove-button').trigger('click', [true]);
            $userContainer.find('.user-container-remove-button')
                .addClass('no-print')
                .on('click', function (event, skipConfirmation) {
                    if ($button.hasClass('ehr-field-readonly')) {
                        return;
                    }
                    if (skipConfirmation) {
                        removeContainer();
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
                                removeContainer();
                            }
                        }
                    });
                });
            if ($parent) {
                $parent.append($userContainer);
            } else {
                var $existingContainers = $('[user-container-user][user-container-guid].' + templateClassName);
                var $insertAfter = $existingContainers.last();
                if ($insertAfter.length == 0) {
                    $insertAfter = $template;
                }
                $userContainer.insertAfter($insertAfter);
            }

            // set user-container-creator-user field
            var $displayUser = $userContainer.find('.user-container-creator-user');
            if ($displayUser.length > 0) {
                setText($displayUser[0], user);
            }

            // initialize fields

            var changeAttributeName = function ($userContainer, originalName, newName) {
                $userContainer.find("[" + originalName + "]").each(function (index, element) {
                    var $element = $(element);
                    $element.attr(newName, $element.attr(originalName));
                    $element.removeAttr(originalName);
                });
            };
            for (var i = 0; i < mohClassifierTypes.length; i++) {
                var type = mohClassifierTypes[i].toLowerCase();
                changeAttributeName($userContainer, "moh-" + type + "-user-container", "moh-" + type);
            }
            changeAttributeName($userContainer, "moh-medicament-user-container", "moh-medicament");
            changeAttributeName($userContainer, "nosology-name-user-container", "nosology-name");

            var printTags = $userContainer.find('[print-tag]');
            for (var i = 0; i < printTags.length; i++) {
                setPrintTagOnclick(printTags[i]);
            }

            if (user == UserId) {
                InitMohClassifiers($userContainer);
                InitMohMedicament($userContainer);
                InitializeNosolgoySelector($userContainer);
                PersonSelector.initialize($userContainer, 'user-container');
            }
            if (!userParam) {
                $userContainer.find('.auto-set-author').each(function (index, element) {
                    var $element = $(element);
                    PersonSelector.search(UserId.toString()).then(function (people) {
                        if (!people || !people.length) {
                            return;
                        }
                        var person = people[0];
                        setText(element, '[' + person.code + '] ' + person.firstname + ' ' + person.lastname);
                        $element.trigger('person_selected', person);
                    });
                });
            }
            Classifier.init($userContainer);
            $userContainer.find("input, textarea").removeClass("keyboard-initialized");
            setKeyboard($userContainer.find("input, textarea"));
            initElFormDateTimePicker($userContainer.find(".elform-datetimepicker, .elform-datepicker, .elform-timepicker, .elform-yearpicker"));
            if ($userContainer.find("textarea[autoresize], textarea.textarea-auto-resize").length > 0) {
                $userContainer.find("textarea[autoresize], textarea.textarea-auto-resize").removeClass("textarea-initialized");
                $userContainer.find("textarea[autoresize], textarea.textarea-auto-resize").each(function (i, e) { initializeTextarea(e); });
            }
            if (!guidParam) {
                $userContainer.find("input[request-research-kod]:checkbox").prop("checked", true);
            }
            $button.trigger('section.added', [{
                user: user,
                guid: guid,
                $container: $userContainer,
                isFresh: !guidParam
            }]);
            return {
                user: user,
                guid: guid,
                $container: $userContainer
            };
        };

        // set click event
        $button.on('click', function (event, userParam, guidParam) {
            var $button = $(this);
            if (!guidParam) {
                var defaultSelector = $button.attr("default-selector");
                if (defaultSelector) {
                    var templateClass = $button.attr("user-container-button");
                    if (templateClass) {
                        var $template = $(".no-print." + templateClass);
                        var $defaultSelector = $template.find('[user-container-id="' + defaultSelector + '"]');
                        if ($defaultSelector.length === 1) {
                            var nosologyNameUserContainer = $defaultSelector.attr("nosology-name-user-container");
                            if (nosologyNameUserContainer) {
                                var serviceType = $defaultSelector.attr('service-type');
                                serviceType = serviceType == 'diagnosis' ? 1
                                    : serviceType == 'research' ? 2
                                        : serviceType == 'all' ? 0
                                            : 2;
                                openNosologySelector($defaultSelector.attr("nosology-type"), $defaultSelector.attr("custom-nosology-type"), function (kod, name) {
                                    var newSection = clickAction($button, userParam, guidParam);
                                    var $kod = newSection.$container.find('[user-container-id="' + defaultSelector + '"]');
                                    var $name = newSection.$container.find('[user-container-id="' + nosologyNameUserContainer + '"]');
                                    setText($kod[0], kod);
                                    setText($name[0], name);
                                    $kod.trigger('si.change');
                                    nosologyPriceSet($kod, kod);
                                }, true, serviceType, $defaultSelector.hasClass('search-as-ncsp'), $defaultSelector.hasClass('search-with-contains'));
                                return;
                            }
                        }
                    }
                }
            }
            clickAction($button, userParam, guidParam);
        });
    });

    // fill with saved data
    AddUserContainersFromData(Elements)

    $('[user-container-order]').each(function () {
        SortUserContainer($(this));
    });
});

$(document).on('after-elform-transferdata-load', function () {
    $('[user-container-order]').each(function () {
        SortUserContainer($(this));
    });
});

function AddUserContainersFromData(data, replaceUserWithCurrent, options) {
    // organize saved fields to load user containers
    var userContainerIds = Object.keys(data)
        .filter(function (id) { return /^\d+_[\da-fA-F]{32}_/.test(id) && data[id]; })
        .map(function (id) {
            var splitted = id.split('_');
            return {
                user: splitted[0],
                guid: splitted[1],
                prefix: splitted.slice(0, 2).join('_'),
                field: splitted.slice(2).join('_'),
                value: GeoTimes_To_Unicode(data[id].HtmlDecode())
            };
        });
    var groupedByPrefix = userContainerIds.reduce(function (result, item) {
        if (!result[item.prefix]) result[item.prefix] = [];
        result[item.prefix].push(item);
        return result;
    }, {});

    // remove prefixes that already have user containers
    var removePrefixes = Object.keys(groupedByPrefix).filter(function (prefix) {
        var item = groupedByPrefix[prefix];
        return $('[user-container-user][user-container-guid="' + item[0].guid + '"]').length > 0;
    });
    for (var i = 0; i < removePrefixes.length; i++) {
        var prefix = removePrefixes[i];
        delete groupedByPrefix[prefix];
    }

    $('[user-container-button]:not(.ehr-field-readonly)').each(function () {
        // get template tag
        var $button = $(this);
        var templateClassName = $button.attr('user-container-button');
        if (options && options.skipTemplateClassNames && options.skipTemplateClassNames.includes(templateClassName)) {
            return;
        }
        var $template = $('.' + templateClassName);

        // fill with data
        var templatePrefixes = Object.keys(groupedByPrefix)
            .filter(function (prefix) {
                return groupedByPrefix[prefix].some(function (item) { return $template.find('[user-container-id="' + item.field + '"]').length > 0 });
            });
        templatePrefixes.forEach(function (prefix) {
            // click button to create user container
            var itemsToFill = groupedByPrefix[prefix];
            if (replaceUserWithCurrent) {
                itemsToFill.forEach(function (item) {
                    item.user = UserId;
                });
            }
            $button.trigger('click', [itemsToFill[0].user, itemsToFill[0].guid]);

            // fill fields
            var $userContainer = $('[user-container-user="' + itemsToFill[0].user + '"][user-container-guid="' + itemsToFill[0].guid + '"]');
            itemsToFill.forEach(function (item) {
                var $field = $userContainer.find('[user-container-id="' + item.field + '"]');
                if ($field.length > 0) {
                    var field = $field[0];
                    setText(field, item.value, true);
                    if (field.onkeyup) {
                        field.onkeyup();
                    }
                    if (field.onchange) {
                        field.onchange();
                    }
                    $field
                        .trigger("keyup")
                        .trigger("change");
                }
            });

            // make other users containers readonly
            if (itemsToFill[0].user != UserId) {
                $userContainer.find('[user-container-id]').attr('disabled', 'disabled');
                $userContainer.find('.user-container-remove-button').remove();
            }

            if (options && options.requestResearchKodAutoCheck) {
                $userContainer.find("input[request-research-kod]:checkbox").prop("checked", true);
            }
        });
    });
}

function SortUserContainer($parent) {
    if (typeof $parent === 'string') {
        $parent = $('.' + $parent);
    }
    var customOrderClass = $parent.attr('user-container-order');

    var getFormat = function (element) {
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
    var reverse = $parent.hasClass('user-container-order-reverse') ? -1 : 1;
    var orderAsString = $parent.hasClass('user-container-order-as-string');
    var sortedList = $parent.find('[user-container-user][user-container-guid]')
        .toArray()
        .sort(function (a, b) {
            var orderA = a.querySelector("." + customOrderClass);
            var orderB = b.querySelector("." + customOrderClass);
            var textA = getText(orderA);
            var textB = getText(orderB);
            if (!textA) {
                return -1 * reverse;
            }
            if (!textB) {
                return 1 * reverse;
            }
            if (orderAsString) {
                return textA.localeCompare(textB) * reverse;
            }
            return moment(textA, getFormat(orderA))
                .diff(
                    moment(textB, getFormat(orderB)),
                    "seconds"
                ) * reverse;
        });
    for (var i = 0; i < sortedList.length; i++) {
        $parent[0].appendChild(sortedList[i]);
    }
}

function GetUserContainerFields() {
    if (!UserId) {
        return {};
    }
    return $('[user-container-user="' + UserId + '"][user-container-guid]')
        .toArray()
        .map(function (container) {
            var $container = $(container);
            var user = $container.attr('user-container-user');
            var guid = $container.attr('user-container-guid');
            var fields = $container.find('[user-container-id]')
                .toArray()
                .filter(e => $(e).is(':visible') || !$(e).hasClass('dont-save-hidden'))
                .map(function (field) {
                    var id = user + '_' + guid + '_' + $(field).attr('user-container-id');
                    var value = getText(field);
                    return { id: id, value: value };
                });
            return fields;
        }).reduce(function (a, b) { return a.concat(b); }, [])
        .reduce(function (result, item) {
            result[item.id] = item.value;
            return result;
        }, {});
}

$(function () {
    $(document).on('click', '[user-container-user][user-container-guid] .user-container-template-add', function (event) {
        var $container = $(event.target).parents('[user-container-user][user-container-guid]');
        var fieldsInContainer = $container.find('[user-container-id]')
            .not('.skip-template')
            .toArray()
            .map(function (e) {
                return {
                    id: $(e).attr('user-container-id'),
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
    $(document).on('click', '[user-container-user][user-container-guid] .user-container-template-load', function (event) {
        var $container = $(event.target).parents('[user-container-user][user-container-guid]');
        if ($container.attr('user-container-user') != UserId) {
            return;
        }
        var fieldsInContainer = $container.find('[user-container-id]').toArray().map(function (e) { return $(e).attr('user-container-id'); });
        loadRepeatableTemplate(function (fields) {
            for (var i = 0; i < fieldsInContainer.length; i++) {
                var fieldId = fieldsInContainer[i];
                var value = fields[fieldId];
                var $targetField = $container.find('[user-container-id="' + fieldId + '"]');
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
            }
        });
    });
});

$(document).on('moh-ehr-block', function () {
    $('[user-container-button]').map(function () {
        var $button = $(this);
        var templateClassName = $button.attr('user-container-button');
        var $template = $('.' + templateClassName);
        var $ehrFields = $(
            $template
                .find('[user-container-id].moh-ehr-field')
                .toArray()
                .filter(function (e) { return $(e).parents('.skip-ehr').length === 0; })
        );
        if ($ehrFields.length > 0) {
            $button.attr('disabled', 'disabled').addClass('ehr-field-readonly');
            $ehrFields.attr('disabled', 'disabled').addClass('ehr-field-readonly');
            $template.find('.user-container-remove-button').attr('disabled', 'disabled').addClass('ehr-field-readonly');
        }
    });
});
$(document).on('moh-ehr-unblock', function () {
    $('[user-container-button]').map(function () {
        var $button = $(this);
        var templateClassName = $button.attr('user-container-button');
        var $template = $('.' + templateClassName);
        var $ehrFields = $(
            $template
                .find('[user-container-id].moh-ehr-field')
                .toArray()
                .filter(function (e) { return $(e).parents('.skip-ehr').length === 0; })
        );
        if ($ehrFields.length > 0) {
            $button.removeAttr('disabled').removeClass('ehr-field-readonly');
            $ehrFields.removeAttr('disabled').removeClass('ehr-field-readonly');
            $template.find('.user-container-remove-button').removeAttr('disabled').removeClass('ehr-field-readonly');
        }
    });
});


$(document).on('change dp.change si.change', '[user-container-copy-to]', function (event) {
    var $source = $(event.target);
    var $target = $source
        .parents('[user-container-user][user-container-guid]')
        .find('.' + $source.attr('user-container-copy-to'));
    $target.text(getText($source[0]));
});

$(document).on("after-elform-load", function () {
    $('[user-container-copy-to]').trigger('si.change');
});


// <button
//      class="always-open-container" 
//      user-container-button="some-class"
// >
// </button>
$(document).on('after-elform-load-complete', function () {
    function alwaysOpenContainer(sectionClassName) {
        $(document).on('section.removed', `.${sectionClassName}[user-container-user][user-container-guid]`, function (event, userContainerData) {
            if ($(`.${sectionClassName}[user-container-user][user-container-guid]`).length === 1) {
                $(`[user-container-button="${sectionClassName}"]`).click();
            }
        });
        if ($(`.${sectionClassName}[user-container-user][user-container-guid]`).length === 0) {
            $(`[user-container-button="${sectionClassName}"]`).click();
        }
    }
    [...document.querySelectorAll(`.always-open-container[user-container-button]`)]
        .forEach(button => alwaysOpenContainer(button.getAttribute('user-container-button')));
});

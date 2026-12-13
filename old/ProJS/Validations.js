function SaveValidations() {
    return ProcessValidations('save', typeof (customSaveValidations) == 'function' ? customSaveValidations : null);
}

function ConfirmValidations() {
    return ProcessValidations('confirm', typeof (customConfirmValidations) == 'function' ? customConfirmValidations : null);
}

// remember which url each image actually loaded, because after changing src
// the browser keeps the previous image (complete/naturalWidth) until the new one finishes
document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'IMG') {
        e.target.elformLoadedSrc = e.target.currentSrc || e.target.src;
    }
}, true);
document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') {
        e.target.elformLoadedSrc = null;
    }
}, true);

function ProcessValidations(prefix, customMethod) {
    var customValidationsResult = [];
    if (typeof (customMethod) == "function") {
        customValidationsResult = customMethod();
        if (customValidationsResult === false) {
            return false;
        }
    }
    var bold = function (string) {
        return '<span style="font-weight: bold;">' + string + '</span>';
    }
    var getName = function (element) {
        var name = $(element).attr('display-name');
        return name ? bold(name) : null;
    };
    var isImageLoaded = function (img) {
        var src = ($(img).attr('src') || '').trim();
        // empty src or placeholder set for images without src (see Main.js "/break")
        if (!src || /\/break$/i.test(src)) {
            return false;
        }
        // url exists but doesn't point to an actual (loaded) image
        if (!img.complete || !(img.naturalWidth > 0)) {
            return false;
        }
        // src was changed and the displayed image is still the previous one
        if (!img.srcset && img.currentSrc && img.currentSrc !== img.src) {
            return false;
        }
        // load/error tracked: the loaded url must be the current one
        if ('elformLoadedSrc' in img) {
            return !!img.elformLoadedSrc && (img.srcset || img.elformLoadedSrc === img.src);
        }
        return true;
    };
    var getValidationText = function (element) {
        if (element && element.tagName === 'IMG' && !isImageLoaded(element)) {
            return '';
        }
        return getText(element);
    };
    var validations = [
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" შევსება სავალდებულოა.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-requires]:not(.no-save), [user-container-user][user-container-guid] [' + prefix + '-requires][user-container-id]')
                    .toArray()
                    .filter(function (element) { return !getValidationText(element); });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? 'ჯგუფში "' + $(element).attr(prefix + '-group-requires') + '" ერთერთის შევსება სავალდებულოა.' : null;
            },
            getArray: function () {
                return groupByArray($("[" + prefix + "-group-requires]:not(.no-save)").toArray(), function (e) { return $(e).attr("" + prefix + "-group-requires"); })
                    .filter(function (i) { return i.values.filter(function (e) { return getValidationText(e); }).length === 0; })
                    .map(function (i) { return i.values; })
                    .flat();
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" დროის მითითება სავალდებულოა.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-requires-time]:not(.no-save)')
                    .toArray()
                    .filter(function (element) {
                        var text = getValidationText(element);
                        return !text
                            || (
                                $(element).hasClass('elform-datetimepicker')
                                && (
                                    !/^\d{2}\/\d{2}\/\d{4} (\d{2}:\d{2}(:\d{2})?)$/.test(text)
                                    || /^\d{2}\/\d{2}\/\d{4} (\d{2}:\d{2}(:\d{2})?)$/.exec(text)[1] === '00:00'
                                    || /^\d{2}\/\d{2}\/\d{4} (\d{2}:\d{2}(:\d{2})?)$/.exec(text)[1] === '00:00:00'
                                )
                            )
                            || (
                                $(element).hasClass('elform-timepicker')
                                && (
                                    !/^(\d{2}:\d{2}(:\d{2})?)$/.test(text)
                                    || /^(\d{2}:\d{2}(:\d{2})?)$/.exec(text)[1] === '00:00'
                                    || /^(\d{2}:\d{2}(:\d{2})?)$/.exec(text)[1] === '00:00:00'
                                )
                            );
                    });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" სექციის არსებობა სავალდებულოა.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-container-exists][repeatable-button]')
                    .toArray()
                    .filter(function (element) {
                        var containerClass = $(element).attr('repeatable-button');
                        return $('.' + containerClass + '[container-num]:visible').length === 0;
                    })
                    .concat($('[' + prefix + '-container-exists][user-container-button]')
                        .toArray()
                        .filter(function (element) {
                            // user containers are clones of the (hidden) template, marked with user-container-user/guid
                            var containerClass = $(element).attr('user-container-button');
                            return $('.' + containerClass + '[user-container-user][user-container-guid]').length === 0;
                        }));
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" სექციაში შევსებული უნდა იყოს ერთი ველი მაინც.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-container-not-empty][repeatable-button]')
                    .toArray()
                    .filter(function (element) {
                        var containerClass = $(element).attr('repeatable-button');
                        var $containers = $('.' + containerClass + '[container-num]:visible');
                        return $containers
                            .toArray()
                            .filter(function (container) {
                                return $(container)
                                    .find('[id]:not(.no-save)')
                                    .toArray()
                                    .filter(function (field) { return getValidationText(field); })
                                    .length === 0;
                            });
                    }).flat();
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" შევსება სავალდებულოა.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-not-empty-if-exists]:not(.no-save):visible')
                    .toArray()
                    .filter(function (element) {
                        if (getValidationText(element)) {
                            return false;
                        }
                        var requiredElementId = $(element).attr(prefix + '-not-empty-if-exists');
                        if (requiredElementId.endsWith('_')) {
                            return $(element)
                                .parent('[container-num]')
                                .find('[id^="' + requiredElementId + '"]')
                                .toArray()
                                .filter(function (requiredElement) {
                                    var id = $(requiredElement).attr('id');

                                    // exists 'required element' which is not-empty
                                    return id.substring(0, requiredElementId.length) != requiredElementId
                                        || !/^\d+$/.test(id.substring(requiredElementId.length))
                                        || getValidationText(requiredElement);
                                }).length === 0;
                        } else {
                            var $requiredElement = $('[id="' + requiredElementId + '"]:not(.no-save):visible');
                            return $requiredElement.length === 0
                                || getValidationText($requiredElement[0]);
                        }
                    });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" სიმბოლოების რაოდენობა უნდა იყოს არანაკლებ ' + $(element).attr(prefix + '-min-length') + ' სიმბოლოსი.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-min-length][id]:not(.no-save)')
                    .toArray()
                    .filter(function (element) {
                        var length = (getValidationText(element) || "").length;
                        return length > 0 && length < +$(element).attr(prefix + '-min-length');
                    });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" სიმბოლოების რაოდენობა უნდა იყოს არაუმეტეს ' + $(element).attr(prefix + '-max-length') + ' სიმბოლოსი.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-max-length][id]:not(.no-save)')
                    .toArray()
                    .filter(function (element) {
                        return (getValidationText(element) || "").length > +$(element).attr(prefix + '-max-length');
                    });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" მნიშვნელობა უნდა იყოს არანაკლებ ' + $(element).attr(prefix + '-min-value') + '.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-min-value][id]:not(.no-save)')
                    .toArray()
                    .filter(function (element) {
                        var text = (getValidationText(element) || "").trim().replace(',', '.');
                        return text.length > 0 && !(+text >= +$(element).attr(prefix + '-min-value'));
                    });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" მნიშვნელობა უნდა იყოს არაუმეტეს ' + $(element).attr(prefix + '-max-value') + '.' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-max-value][id]:not(.no-save)')
                    .toArray()
                    .filter(function (element) {
                        var text = (getValidationText(element) || "").trim().replace(',', '.');
                        return text.length > 0 && !(+text <= +$(element).attr(prefix + '-max-value'));
                    });
            }
        },
        {
            getMessage: function (element) {
                var name = getName(element);
                return name ? '"' + name + '" ველში დასაშვები სიმბოლოებია: "' + bold($(element).attr(prefix + '-allowed-symbols')) + '".' : null;
            },
            getArray: function () {
                return $('[' + prefix + '-allowed-symbols][id]:not(.no-save)')
                    .toArray()
                    .filter(function (element) {
                        var text = getValidationText(element) || "";
                        var allowedSymbols = $(element).attr(prefix + '-allowed-symbols');
                        return text
                            .split('')
                            .filter(function (char) {
                                return allowedSymbols.indexOf(char) === -1;
                            }).length > 0;
                    });
            }
        },
    ];

    var invalidData = validations.map(function (i) {
        var arr = i.getArray(); // array of specific validations invalid elements
        if (!arr) {
            return [];
        }
        return arr
            .filter(function (element) { // filter elements under .skip-validations
                return $(element).parents(".skip-validations").length === 0;
            }).map(function (element) { // get element & message
                return {
                    element: element,
                    message: i.getMessage(element)
                };
            });
    });
    var fullList = invalidData.flat(); // concat sub-arrays
    var messageItems = fullList
        .map(function (i) { return i.message; }) // skip empty messages
        .filter(function (message) { return message; }) // skip empty messages
        .filter(function (value, index, self) { return self.indexOf(value) === index; }) // keep uniques
        .map(function (message) { return '<li>' + message + '</li>' }) // make html for each message
        .join('');
    var invalidArray = fullList
        .map(function (i) { return i.element; }) // select element
        .concat(customValidationsResult) // add custom validation elements
        .filter(function (value, index, self) { return self.indexOf(value) === index; }); // keep uniques

    if (messageItems && messageItems.length) {
        bootbox.dialog({
            title: 'დაფიქსირდა არასწორი მონაცემები',
            message: '<ol>' + messageItems + '</ol>',
            onEscape: true,
            backdrop: true,
            buttons: {
                ok: {
                    label: 'დახურვა'
                }
            }
        });
    } else if (invalidArray && invalidArray.length) {
        bootbox.alert("შეავსეთ სავალდებულო (გაწითლებული) ველები");
    }

    return invalidArray;
}

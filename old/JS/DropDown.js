/*
Dropdown with Multiple checkbox select with jQuery - May 27, 2013
(c) 2013 @ElmahdiMahmoud
license: https://www.opensource.org/licenses/mit-license.php

Changed by Niko Dzneladze - Dec 17, 2018
*/

$(".dropdown dt a").on('click', function () {
    var $otherDropdowns = $(".dropdown dt a").not($(this)).closest(".dropdown");
    $otherDropdowns.find("dd ul").hide();
    $otherDropdowns.find(".multiSelSearch").hide();
    var $dropdown = $(this).closest(".dropdown");
    $dropdown.find("dd ul").slideToggle("fast");
    var width = $dropdown.width();
    var $search = $dropdown.find(".multiSelSearch");
    var searchWidth = +$search.css("width").replace("px", "");
    $dropdown.find("dt a").css("width", $search.is(":visible") ? "" : width - searchWidth);
    $search.slideToggle("fast", function () { $(this).focus(); });
    $("html,body").animate({ scrollTop: $dropdown.offset().top - 20 });
    return false;
});
$(".dropdown dt .multiSelSearch").on("keyup", function () {
    var value = $(this).val();
    var $dropdown = $(this).closest(".dropdown");
    $dropdown.find(".mutliSelect > ul > li").each(function (index, element) {
        var $element = $(element);
        if (!value || $element.text().toLowerCase().indexOf(value.toLowerCase()) > -1 || $element.find("label > input:checkbox").val() == value) {
            $element.show();
        } else {
            $element.hide();
        }
    });
});

$(document).on("click", ".dropdown-template-container .component-button", function (event) {
    var $button = $(this);
    var title = $button.attr("title");
    var textFieldId = $button.attr("text-field-id");
    var $textField = $('[id="' + textFieldId + title + '"]');
    var componentsHtml = dropdownComponents[title].map(function (text) {
        return '<div class="component-item" style="cursor: pointer; width: 100%; background-color: silver; margin: 2px;">' + text + "</div>";
    });
    var $dialog = bootbox.dialog({
        title: title,
        message: componentsHtml,
        onEscape: true,
        buttons: {
            Ok: {
                label: "OK",
                className: "btn-primary"
            }
        }
    });
    $dialog.on("shown.bs.modal", function () {
        $dialog.on("click", ".component-item", function () {
            var $this = $(this);
            var componentText = $this.text();
            var value = getText($textField[0]);
            if (value.indexOf("[" + componentText + "]") === -1) {
                setText($textField[0], "[" + componentText + "] " + value);
            }
            $this.css("background-color", "lightgreen");
        });
    });
});

$('.mutliSelect > ul > li > label > input:checkbox').on('click', function (event, data) {
    var title = $(this).val();

    var $dropdown = $(this).closest("[dropdown-id]");
    var $templateContainer = $dropdown.find(".dropdown-template-container").clone();
    var $templateFieldMarkCheckbox = $templateContainer.find(".dropdown-template-field-request-checkbox");
    var $templateField = $templateContainer.find(".dropdown-template-field");
    var $templateTextField = $templateContainer.find(".dropdown-template-text-field");
    var $templatePayerField = $templateContainer.find(".dropdown-template-payer-field");
    var $templateSaveableFields = $templateContainer.find(".dropdown-template-saveable-field.no-save");
    var $templateSaveableContainer = $templateContainer.find(".dropdown-template-saveable-container");
    var dropdownId = $dropdown.attr("dropdown-id");
    var fieldId = dropdownId + "_";

    if ($(this).is(':checked')) {
        var html = '<span title="' + title + ',">' + title + ',</span>';
        $(this).closest(".dropdown").find('.multiSel').append(html);
        $(this).closest(".dropdown").find(".hida").hide();
        var fields = $('[template-field-num][template-field-id="' + fieldId + '"]').toArray();
        var maxNum = fields.length > 0
            ? fields.map(function (f) {
                return +$(f).attr("template-field-num");
            }).reduce(function (a, b) { return Math.max(a, b); })
            : 0;
        if (!data) {
            $templateFieldMarkCheckbox.prop('checked', true);
        }
        $templateFieldMarkCheckbox
            .attr("template-field-id", fieldId)
            .attr("field-code", title);
        $templateField
            .attr("id", fieldId + (maxNum + 1))
            .attr("template-field-num", maxNum + 1)
            .attr("template-field-id", fieldId)
            .attr("field-code", title)
            .val(title);
        if (!$templateField.hasClass('save')) {
            $templateField.addClass("no-save")
        }
        $templateTextField
            .attr("id", fieldId + "text_" + (maxNum + 1))
            .attr("template-field-num", maxNum + 1)
            .attr("template-field-id", fieldId)
            .attr("field-code", title);
        if (!$templateTextField.hasClass('save')) {
            $templateTextField.addClass("no-save");
        }
        if ($templateTextField.is("textarea")) {
            $templateTextField.val($(this).parent().text());
        } else {
            $templateTextField.text($(this).parent().text());
        }
        if (typeof (dropdownComponents) != "undefined" && dropdownComponents
            && dropdownComponents[title] && dropdownComponents[title].length > 0) {
            var $componentsButton = $('<span class="component-button glyphicon glyphicon-menu-hamburger" style="cursor: pointer; top: -5px;" title="' + title + '" text-field-id="' + fieldId + "text_" + '"></button>');
            $templateTextField.css("width", (+$templateTextField.css("width").match(/^(\d+)px$/)[1] - 14) + "px");
            $templateContainer.append($componentsButton);
        }

        $templatePayerField
            .attr('id', fieldId + 'payer_' + (maxNum + 1))
            .attr('template-field-num', maxNum + 1)
            .attr('template-field-id', fieldId);

        for (var i = 0; i < $templateSaveableFields.length; i++) {
            var $field = $($templateSaveableFields[i]);
            var saveableId = $field.attr("id");
            if (saveableId && saveableId.endsWith("_")) {
                var newSaveableId = saveableId + title;
                $field
                    .attr("id", newSaveableId)
                    .removeClass("no-save");
                if (Elements && Elements[newSaveableId] && !window.FillDropdownSaveable) {
                    setText($field[0], Elements[newSaveableId]);
                }
                if ($field.is("textarea")) {
                    initTextareaModalEditor($field[0]);
                }
            }
        }
        $templateSaveableContainer
            .attr("template-field-id", fieldId)
            .attr("field-code", title);
        $templateContainer.show();
        if (fields.length > 0) {
            $('[template-field-num][template-field-id="' + fieldId + '"]:last()').parent().after($templateContainer);
        } else {
            $dropdown.after($templateContainer);
        }
        $templateContainer
            .find('.wm-person-selector-dropdown')
            .removeClass('wm-person-selector-dropdown')
            .addClass('wm-person-selector');
        if (PersonSelector && PersonSelector.initialize) {
            PersonSelector.initialize($templateContainer);
        }
    } else {
        $(this).closest(".dropdown").find('span[title="' + title + ',"]').remove();
        if (!$(this).closest(".dropdown").find("> dt > a > p.multiSel").text()) {
            $(this).closest(".dropdown").find(".hida").show();
        }
        $('[field-code="' + title + '"][template-field-id="' + fieldId + '"]').remove();
    }
});


$(document).on("custom-field-load", function (event, data) {
    $("[dropdown-id]").each(function (index, element) {
        var $element = $(element);
        var elId = $element.attr("dropdown-id");
        if (elId && data && data[elId]) {
            var html = data[elId].split(",")
                .filter(i => i.length > 0)
                .map(i => '<span title="' + i + ',">' + i + ',</span>').join("");
            var items = data[elId].split(",").filter(i => i.length > 0);
            for (var i = 0; i < items.length; i++) {
                $element.find("> dd > .mutliSelect > ul > li > label > input:checkbox[value='" + items[i] + "']").trigger("click", true);
            }
            var keys = Object.keys(data).filter(function (i) {
                return i.startsWith(elId + '_payer_');
            });
            for (var i = 0; i < keys.length; i++) {
                $('[id="' + keys[i] + '"]:checkbox[value="' + data[keys[i]] + '"]').prop('checked', true);
            }
        }
    });
    window.FillDropdownSaveable = true;
});
$(document).on("custom.before.print", function (event) {
    $("[dropdown-id]").each(function (index, element) {
        var $element = $(element);
        var $multiSel = $element.find("> dt > a > p.multiSel");
        var html = $multiSel.html();
        if (html && !$multiSel.hasClass("no-print")) {
            $element.after($(html));
        }
        $element.remove();
    });
});
function dropdownSave(element) {
    var data = {};
    var $element = $(element);
    var dropdownId = $element.attr("dropdown-id");
    data[dropdownId] = $element.find("> dt > a > p.multiSel").text();
    var $payers = $('.dropdown-template-container [id][template-field-id="' + dropdownId + '_"].dropdown-template-payer-field:checkbox:checked');
    $payers.each(function (index, payer) {
        var $payer = $(payer);
        var name = $payer.attr('id');
        if (!data[name] && $payer.val()) {
            data[name] = $payer.val();
        }
    });
    return data;
}

function dropdownSendCustomRequestedResearches(containerClass, insuranceClass, textClass, callback, doctorClass) {
    var $checkboxes = $('.' + containerClass + ' .dropdown-template-field-request-checkbox:checked');
    var successCallback = function (response) {
        $checkboxes.prop('checked', false);
        if (callback) {
            callback(response);
        }
    };
    var researchesData = $checkboxes
        .toArray()
        .map(function (e) {
            var $e = $(e);
            var $container = $e.parent('.' + containerClass);
            var $kod = $container.find('.dropdown-template-field');
            var $insurance = insuranceClass ? $container.find('.' + insuranceClass) : null;
            var $textfield = textClass ? $container.find('.' + textClass) : null;
            var $doctor = doctorClass ? $container.find('.' + doctorClass) : null;
            var doctorVal = $doctor && $doctor.length === 1 ? getText($doctor[0]) : null;
            var extractCodeRegex = /^\[(\d+)\]/;
            var doctorCode = doctorVal
                && extractCodeRegex.test(doctorVal)
                ? +extractCodeRegex.exec(doctorVal)[1]
                : null;
            return {
                Kod: $kod.length === 1 ? getText($kod[0]) : null,
                Insurance: $insurance && $insurance.length === 1 ? $insurance.is(':checked') || null : null,
                TextField: $textfield && $textfield.length === 1 ? $textfield.attr('id') : null,
                Doctor: doctorCode
            };
        });
    sendCustomRequestedResearchData(researchesData, successCallback);
}
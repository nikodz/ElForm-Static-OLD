function getObjects(name) {
    var result = new Array();
    var list = getFromTag('input');
    var i;
    var j = 0;
    for (i = 0; i < list.length; i++) {
        var ElName = list[i].id;
        if (ElName.length > name.length
            && ElName.substr(0, name.length) === name
            && ElName.substr(0, ElName.length - 1).indexOf('\\', name.length) === -1
            && ElName.substr(0, ElName.length - 1).indexOf('/', name.length) === -1
        ) {
            result[j] = list[i];
            j++;
        }
    }
    list = getFromTag('textarea');
    for (i = 0; i < list.length; i++) {
        if (list[i].name.length > name.length
            && list[i].name.substr(0, name.length) === name
            && list[i].name.substr(0, list[i].name.length - 1).indexOf('\\', name.length) === -1
            && list[i].name.substr(0, list[i].name.length - 1).indexOf('/', name.length) === -1
        ) {
            result[j] = list[i];
            j++;
        }
    }
    return result;
}

function Save_Click(successCallback, skipNotify) {
    if (!ableToSave()) {
        return;
    }
    if (window.saveSuccessNotify) {
        window.saveSuccessNotify.close();
    }
    load.blockScope(function () {
        CloseMenuDivs();

        var status = 1;
        var postSuccessfulSave = function () {
            if (!skipNotify) {
                window.saveSuccessNotify = $.notify(
                    {
                        message: 'ინფორმაცია შენახულია'
                    },
                    {
                        type: "success",
                        delay: 5000
                    }
                );
            }
            window.parent.postMessage({ SavedSuccessfully: true }, "*");
        };
        if (this.fromPrint) {
            status = 3;
            postSuccessfulSave = function () {
                printForm(true);
                window.parent.postMessage({ SavedSuccessfully: true }, "*");
            };
        }
        var callback = typeof (successCallback) == "function"
            ? function () {
                postSuccessfulSave();
                successCallback();
            } : postSuccessfulSave;
        Save(status, callback);
    });
}
function SaveNExit_Click() {
    load.blockScope(function () {
        CloseMenuDivs();
        Save(1, function () {
            window.close();
        });
    });
}

function Save(status, successCallback, skipLastLogIdCheck) {
    saveStaticFields();
    var action = function () {
        $(document).trigger('before_elform_save');
        load.blockScope(function () {
            CloseMenuDivs();
            var saveFunc = function () {
                $(".field-required").removeClass("field-required");
                var saveValidations = SaveValidations();
                if (saveValidations === false) {
                    return;
                }
                if (saveValidations.length) {
                    saveValidations.forEach(function (element) {
                        $(element).addClass("field-required");
                    });
                    return;
                }
                if (ConfirmStatus == 1) {
                    var confirmValidations = ConfirmValidations();
                    if (confirmValidations === false) {
                        return;
                    }
                    if (confirmValidations.length) {
                        confirmValidations.forEach(function (element) {
                            $(element).addClass("field-required");
                        });
                        return;
                    }
                }
                if (successCallback) {
                    var tempSuccessCallback = successCallback;
                    successCallback = function () {
                        tempSuccessCallback();
                        window.parent.postMessage({
                            Action: "FormFieldChanged",
                            FormFieldChanged: false
                        }, "*");
                    };
                } else {
                    successCallback = function () {
                        window.parent.postMessage({
                            Action: "FormFieldChanged",
                            FormFieldChanged: false
                        }, "*");
                    };
                }
                var fieldUpdatesData = {
                    fields: [],
                    status: status,
                    successCallback: successCallback,
                    failCallback: function (thrownError) {
                        var msg = "ინფორმაციის ატვირთვისას დაფიქსირდა შეცდომა";
                        if (thrownError) {
                            msg += "<br/><strong>" + thrownError + "</strong>";
                        }
                        bootbox.dialog({
                            message: msg,
                            buttons: {
                                skipError: {
                                    label: "გაგრძელება",
                                    callback: function () {
                                        window.parent.postMessage({ SavedSuccessfully: true }, "*");
                                    }
                                },
                                ok: {
                                    label: "დახურვა"
                                }
                            }
                        });
                    }
                };

                getFieldsToSave(function (fields) {
                    load.blockScope(function () {
                        fieldUpdatesData.fields = fields;

                        var data = {
                            identifyName: IdentifyName,
                            userId: UserId,
                            place: Place,
                            formName: FormName,
                            status: fieldUpdatesData.status,
                            fields: fieldUpdatesData.fields,
                            username: DocUserName,
                            ehrSent: EhrSent
                        };

                        if (ConfirmStatus === 1) {
                            data = Object.assign({}, data, GetHl7Data(), GetMohEhrData());
                        }

                        var fnData = getFormNumerationData(true);
                        if (fnData && fnData.name) {
                            data.formNumerationName = fnData.name;
                            if (fnData.startNumber > 0) {
                                data.fnStartNumber = fnData.startNumber;
                            }
                        }

                        $(".ehr-field-changed").removeClass("ehr-field-changed");
                        let fieldsToSave = {};
                        data.fields.forEach(function (field) {
                            fieldsToSave[field.ElementId] = field.ElementValue;
                        });
                        fetchBasicJsonPostJson('/ElForm/SaveFields', { data: { fields: fieldsToSave } })
                            .then(function (resp) {
                                if (resp && !resp.hasError) {
                                    if (resp.data) {
                                        LastLogId = resp.data;
                                    }
                                    if (fieldUpdatesData.successCallback) {
                                        var result = fieldUpdatesData.successCallback();
                                        $(document).trigger('elform.saved');
                                        $(document).trigger('elform_saved');
                                        if (fnData) {
                                            loadFormNumerationNumber();
                                        }
                                        return result;
                                    }
                                } else {
                                    var message = resp.message;
                                    if (resp.changedIds && resp.changedIds.length > 0) {
                                        for (var i = 0; i < resp.changedIds.length; i++) {
                                            $('[moh-ehr="' + resp.changedIds[i] + '"], [moh-ehr-episode="' + resp.changedIds[i] + '"]').addClass("ehr-field-changed");
                                        }
                                        message += " შეცვლილი ველები: " + resp.changedIds.join(", ");
                                    }
                                    if (fieldUpdatesData.failCallback) {
                                        fieldUpdatesData.failCallback(message);
                                    }
                                }
                            });
                    });
                });
            };
            if (skipLastLogIdCheck === true) {
                saveFunc();
            } else {
                fetchBasicUrlGetJson('/ElForm/GetLastLogId')
                    .then(function (resp) {
                        if (resp && !resp.hasError) {
                            let respLastLogId = resp.data;
                            if (!isNaN(+respLastLogId) && LastLogId < respLastLogId) {
                                if ($('.save-only-users-data').length > 0) {
                                    bootbox.alert('გთხოვთ დამხასოვრება გააკეთოთ კიდევ ერთხელ.');
                                } else {
                                    var message = '<p style="color: red; font-weight: bold; text-align: center; font-size: 18px;">ყ უ რ ა დ ღ ე ბ ა</p>'
                                        + '<p> ეს ფორმა უკვე გახსნილი და დამახსოვრებული გქონდათ სხვა ფანჯარაში (ან კომპიუტერში). ამიტომ ამ ფორმის დამახსოვრება ვერ მოხდება, რათა არ გაუქმდეს ბოლოს დამახსოვრებული.</p>'
                                        + '<p> თუ ამ ფორმაში შეტანილი გაქვთ ცვლილებები და გინდათ მისი დამახსოვრება, გახსენით ეს ფორმა ახალ ფანჯარაში და თქვენი შეტანილი ცვლილებები იქ გადააკოპირეთ.</p>'
                                        + '<p> კოპირება მოახდინეთ შემდეგნაირად:'
                                        + '<ol><li>მონიშნეთ გადასაკოპირებელი ინფორმაცია მაუსით ან კლავიატურით <b>CTRL+A</b>.</li>'
                                        + '<li>გააკეთეთ კოპირება კლავიატურით <b>CTRL+C</b></li>'
                                        + '<li>მაუსით დადეგით ახალ ფანჯარაში იქ სადაც უნდა ჩაკოპირდეს და კლავიატურაზე დააჭირწთ <b>CTRL+V</b></li></ol></p>'

                                        + '<p>მომავალში რომ არ გამეორდეს მსგავსი სიტუაცია, ფორმა კი არ ჩაკეცოთ, არამედ დაიმახსოვრეთ და დახურეთ. ხოლო თუ ჩაკეცავთ, მაშინ ახალი კი არ გახსნათ, არამედ ჩაკეცილი გახსენით და იქ გააგრძელეთ მუშაობა.</p>';
                                    bootbox.alert(message);
                                    // var confirmMessage = 'ფორმაში შეტანილია სხვა ცვლილებები, რომელიც დამახსოვრების შემთხვევაში დაიკარგება.<br/>ნამდვილად გსურთ დამახსოვრება?';
                                    // bootbox.confirm({
                                    //     message: '<span style="font-size: 18px; color: red; font-weight: bold;">' + confirmMessage + '</span>',
                                    //     buttons: {
                                    //         confirm: {
                                    //             label: 'კი',
                                    //             className: 'btn-success'
                                    //         },
                                    //         cancel: {
                                    //             label: 'არა',
                                    //             className: 'btn-danger'
                                    //         }
                                    //     },
                                    //     callback: function (r) {
                                    //         if (r) {
                                    //             saveFunc();
                                    //         }
                                    //     }
                                    // });
                                }
                            } else {
                                saveFunc();
                            }
                        }
                    });
            }
        });
    };
    reloadOtherUsersRepeatables(action);
}

async function reloadOtherUsersRepeatables(callback) {
    if ($('.save-only-users-data').length == 0) {
        callback();
        return;
    }

    var isChangedByMe = false;
    let resp = await fetchBasicUrlGetJson('/ElForm/GetLastLogId', { userId: UserId })
    if (resp && !resp.hasError) {
        let respLastLogId = resp.data;
        if (!isNaN(+respLastLogId) && LastLogId < respLastLogId) {
            isChangedByMe = true;
        }
    }

    var action = function () {
        $('.repeatable-user-field').each(function () {
            var $userField = $(this);
            var $container = $userField.parents('[container-num]');
            var isEmpty = $container.find('[id]:not(.no-save)')
                .toArray()
                .filter(function (field) { return field.id != $userField.attr('id') && getText(field); })
                .length === 0;
            if (isEmpty) {
                $container.remove();
            }
        });
        var searchParam = new URLSearchParams(window.location.search);
        $.ajax({
            async: false,
            type: 'POST',
            url: getUrl('Home/GetSavedData'),
            data: {
                id: IdentifyName,
                tid: searchParam.get('tid'),
                place: searchParam.get('Place'),
                tHistoryCode: searchParam.get('tHisCode') || 0,
            },
            success: function (resp) {
                if (resp && resp.data && resp.lastLogId) {
                    if (LastLogId != resp.lastLogId) {
                        var data = resp.data;

                        // remove other users container
                        $('.other-users-container').remove();

                        // add other users data from response
                        $("[repeatable-button]").each(function () {
                            var repeatableButton = $(this);
                            var templateClass = repeatableButton.attr('repeatable-button');
                            var userFieldPrefix = templateClass.replace('-', '_') + '_user_';
                            var fieldIdPrefixes = $('.no-print.' + templateClass).find('[id].no-save')
                                .toArray()
                                .map(function (el) {
                                    return $(el).attr('id');
                                });

                            // other users keys from response data
                            var userKeys = Object.keys(data).filter(function (key) {
                                return key.length > userFieldPrefix.length
                                    && key.startsWith(userFieldPrefix)
                                    && /^\d+$/g.test(key.replace(userFieldPrefix, ''))
                                    && data[key] != UserId;
                            });

                            // numbers used in response data
                            var dataNumbers = userKeys.map(function (key) {
                                return key.replace(userFieldPrefix, '');
                            });

                            // latest number of current containers
                            var latestNumber = Object.keys(data).map(function (key) {
                                var fieldPrefix = fieldIdPrefixes.find(function (prefix) {
                                    return key.startsWith(prefix)
                                        && /^\d+$/g.test(key.replace(prefix, ''));
                                });
                                return fieldPrefix && +key.replace(fieldPrefix, '');
                            }).filter(function (num) {
                                return num && !isNaN(num);
                            }).reduce(function (a, b) {
                                return Math.max(a, b);
                            }, 0);

                            // add other users containers and fill with response data
                            for (var i = 0; i < dataNumbers.length; i++) {
                                var dataNumber = dataNumbers[i];
                                var newNumber = latestNumber + i + 1;

                                // add new container with number: 'newNumber'
                                var newContainer = OnRepeatableButtonClick(repeatableButton, newNumber);

                                MakeRepeatableContainerReadonly(newContainer.$container);

                                // set user field value
                                $('[id="' + userFieldPrefix + newNumber + '"]').val(data[userFieldPrefix + dataNumber]);

                                // fill new container with data from response
                                for (var j = 0; j < fieldIdPrefixes.length; j++) {
                                    // element in new container
                                    var Element = getId(fieldIdPrefixes[j] + newNumber);
                                    if (Element && data[fieldIdPrefixes[j] + dataNumber]) {
                                        // value from response data
                                        var val = GeoTimes_To_Unicode(data[fieldIdPrefixes[j] + dataNumber].HtmlDecode());

                                        if (val) {
                                            setText(Element, val, true, true);
                                        }
                                    }
                                }
                            }
                        });
                        LastLogId = resp.lastLogId;
                    }
                }
            }
        });

        callback();
    };

    if (isChangedByMe) {
        var message = '<p style="color: red; font-weight: bold; text-align: center; font-size: 18px;">ყ უ რ ა დ ღ ე ბ ა</p>'
            + '<p> ეს ფორმა უკვე გახსნილი და დამახსოვრებული გქონდათ სხვა ფანჯარაში (ან კომპიუტერში). ამიტომ ამ ფორმის დამახსოვრება ვერ მოხდება, რათა არ გაუქმდეს ბოლოს დამახსოვრებული.</p>'
            + '<p> თუ ამ ფორმაში შეტანილი გაქვთ ცვლილებები და გინდათ მისი დამახსოვრება, გახსენით ეს ფორმა ახალ ფანჯარაში და თქვენი შეტანილი ცვლილებები იქ გადააკოპირეთ.</p>'
            + '<p> კოპირება მოახდინეთ შემდეგნაირად:'
            + '<ol><li>მონიშნეთ გადასაკოპირებელი ინფორმაცია მაუსით ან კლავიატურით <b>CTRL+A</b>.</li>'
            + '<li>გააკეთეთ კოპირება კლავიატურით <b>CTRL+C</b></li>'
            + '<li>მაუსით დადეგით ახალ ფანჯარაში იქ სადაც უნდა ჩაკოპირდეს და კლავიატურაზე დააჭირწთ <b>CTRL+V</b></li></ol></p>'

            + '<p>მომავალში რომ არ გამეორდეს მსგავსი სიტუაცია, ფორმა კი არ ჩაკეცოთ, არამედ დაიმახსოვრეთ და დახურეთ. ხოლო თუ ჩაკეცავთ, მაშინ ახალი კი არ გახსნათ, არამედ ჩაკეცილი გახსენით და იქ გააგრძელეთ მუშაობა.</p>';
        bootbox.alert(message);

        // var confirmMessage = 'ფორმაში შეტანილია სხვა ცვლილებები, რომელიც დამახსოვრების შემთხვევაში დაიკარგება.<br/>ნამდვილად გსურთ დამახსოვრება?';
        // bootbox.confirm({
        //     message: '<span style="font-size: 18px; color: red; font-weight: bold;">' + confirmMessage + '</span>',
        //     buttons: {
        //         confirm: {
        //             label: 'კი',
        //             className: 'btn-success'
        //         },
        //         cancel: {
        //             label: 'არა',
        //             className: 'btn-danger'
        //         }
        //     },
        //     callback: function (r) {
        //         if (r) {
        //             action();
        //         }
        //     }
        // });
    } else {
        action();
    }
}

function getFieldsToSave(callback) {
    var fields = [];
    var list;
    var tags = ["input", "textarea", "select", "img", "span"];
    var ids = {};
    var bodyDiv = document.getElementById('bodyDiv');
    for (var t = 0; t < tags.length; t++) {
        list = bodyDiv.getElementsByTagName(tags[t]);
        for (var i = 0; i < list.length; i++) {
            let $item = $(list[i]);
            if ($item.parents('.repeatable-section-deleted').length > 0) {
                continue;
            }
            if ($item.hasClass("no-save")) {
                continue;
            }
            if (!$item.is(':visible') && $item.hasClass('dont-save-hidden')) {
                continue;
            }
            if (typeof list[i].id === "undefined") {
                continue;
            }
            if (tags[t] === "img" && list[i].outerHTML.toLowerCase().indexOf('save') === -1) {
                continue;
            }

            if (!list[i].id || list[i].id.length === 0) {
                continue;
            }

            if (ids[list[i].id]) {
                alert(
                    "შ ე ც დ ო მ ა ა ! ! !\r\n" +
                    "მიმართეთ პროგრამის ადმინისტრატორს\r\n" +
                    "id განმეორდა.\r\n\r\n" +
                    "Form Name=" + FormNameFull + "\r\n" +
                    "tag name=" + list[i].tagName + "\r\n" +
                    "id=" + list[i].id + "\r\n" +
                    "name=" + list[i].name + "\r\n" +
                    "type=" + list[i].type);
                return;
            }

            ids[list[i].id] = true;

            var value = getText(list[i]).HtmlEncode();
            if (list[i].id.toLowerCase() !== "gnscusername" && list[i].id.toLowerCase() !== "gnscpassword") {
                fields.push({
                    ElementId: list[i].id,
                    ElementValue: value,
                    SaveAutoFill: list[i]["tagName"].toLowerCase() === "input" && list[i]["type"].toLowerCase() === "text"
                });
            }
        }
    }

    var customSaves = $("[save-function]");
    for (var c = 0; c < customSaves.length; c++) {
        var element = customSaves[c];
        var saveFunction = $(element).attr("save-function");

        if (saveFunction) {
            var saveFunc = eval(saveFunction);
            if (saveFunc) {
                var customSaveData = saveFunc(element);

                for (var j = 0; j < Object.keys(customSaveData).length; j++) {
                    var customId = Object.keys(customSaveData)[j];
                    if (ids[customId]) {
                        alert(
                            "შ ე ც დ ო მ ა ა ! ! !\r\n" +
                            "მიმართეთ პროგრამის ადმინისტრატორს\r\n" +
                            "id განმეორდა.\r\n\r\n" +
                            "Form Name=" + FormNameFull + "\r\n" +
                            "Save function=" + saveFunction);
                        return;
                    }

                    ids[customId] = true;
                    fields.push({
                        ElementId: customId,
                        ElementValue: customSaveData[customId],
                        SaveAutoFill: false
                    });
                }
            }
        }
    }

    var userContainerFields = GetUserContainerFields();
    for (var k = 0; k < Object.keys(userContainerFields).length; k++) {
        var customId = Object.keys(userContainerFields)[k];
        if (ids[customId]) {
            alert(
                "შ ე ც დ ო მ ა ა ! ! !\r\n" +
                "მიმართეთ პროგრამის ადმინისტრატორს\r\n" +
                "id განმეორდა.\r\n\r\n" +
                "Form Name=" + FormNameFull + "\r\n" +
                "Save function=" + saveFunction);
            return;
        }

        ids[customId] = true;
        fields.push({
            ElementId: customId,
            ElementValue: userContainerFields[customId],
            SaveAutoFill: false
        });
    }

    if (callback) {
        callback(fields);
    }
}

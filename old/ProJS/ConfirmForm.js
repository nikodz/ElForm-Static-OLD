function checkConfirmValidation() {
    $(".field-required").removeClass("field-required");
    var confirmValidations = ConfirmValidations();
    if (confirmValidations === false) {
        return false;
    }
    if (confirmValidations.length) {
        confirmValidations.forEach(function (element) {
            $(element).addClass("field-required");
        });
        return false;
    }
    return true;
}

function sendConfirm(success) {
    // var classifierIds = $("textarea[" + Classifier.idAttrib + "], input[" + Classifier.idAttrib + "], span[id][" + Classifier.idAttrib + "], textarea.classifier-id, input.classifier-id, span[id].classifier-id, [classifier-type]")
    //     .map(function () {
    //         var $this = $(this);
    //         var val = $this.val();
    //         if (val.length <= 0) {
    //             return null;
    //         }
    //         var type = $this.attr('classifier-type');
    //         if (type) {
    //             val += '|' + type;
    //         }
    //         return val;
    //     }).get().join(";");

    // var groupNumberValue = $("input[type='hidden'][GroupNumber]").attr("GroupNumber");
    // var groupNumber = parseInt(groupNumberValue);

    // var data = {
    //     FormName: FormName,
    //     IdentifyName: IdentifyName,
    //     ConfirmStatus: 1,
    //     ClassifierIds: classifierIds,
    //     Place: Place,
    //     userId: UserId,
    //     ehrSent: EhrSent,
    //     baseUrl: baseUrl,
    // };
    // if (!isNaN(groupNumber)) {
    //     data.GroupNumber = groupNumber;
    // }

    // // Gnsc User/Pass
    // if (GnscPage) {
    //     data.gnscUsername = $("input[gnsc='username']").val();
    //     data.gnscPassword = gnscPassword;
    // }

    // data = Object.assign({}, data, GetHl7Data(), GetMohEhrData());

    $(document).trigger('before_form_confirmed');
    $(".ehr-field-changed").removeClass("ehr-field-changed");
    var numerationData = GetFormNumerationRequestData();
    fetchBasicJsonPostJson('/ElForm/Confirm', {
        data: {
            numeration: numerationData
        }
    })
        .then(resp => {
            if (resp && resp.hasError === false) {
                try {
                    if (resp.data && resp.data.numerationNumber > 0 && $('[form-numeration]').length > 0) {
                        setText($('[form-numeration]')[0], resp.data.numerationNumber);
                    }
                } catch { }
                onConfirm();
                fetchBasicGetJson('/ElForm/GetCurrentTime').then(resp => {
                    if (resp && resp.hasError === false) {
                        let time = resp.data;
                        $(".confirm-time").text(time);
                        $(".confirm-time").val(time);

                        if (success != null) {
                            success(resp.data);
                        }
                    }
                });
            } else {
                // var message = data.message;
                // if (data.changedIds && data.changedIds.length > 0) {
                //     for (var i = 0; i < data.changedIds.length; i++) {
                //         $('[moh-ehr="' + data.changedIds[i] + '"], [moh-ehr-episode="' + data.changedIds[i] + '"]').addClass("ehr-field-changed");
                //     }
                //     message += " შეცვლილი ველები: " + data.changedIds.join(", ");
                // }
                bootbox.alert(`[${resp.error}] ${resp.message}`);
            }
        });
}

function ConfirmForm(successCallback, skipNotify) {
    CloseMenuDivs();

    if (confirm("თქვენ ადასტურებთ ფორმას. ნამდვილად გსურთ დადასტურება?")) {
        Save(status, function () {
            if (!checkConfirmValidation()) {
                return;
            }
            var continueConfirm = function () {
                // sendConfirmFormFields(function () {
                sendConfirm(function () {
                    $("#NotConfirmed").remove();
                    load.blockScope(function () {
                        if ($("input[gnsc='GnscType']").length == 0) {
                            if (!skipNotify) {
                                $.notify(
                                    {
                                        message: 'ფორმა დადასტურებულია'
                                    },
                                    {
                                        type: "success",
                                        delay: 5000
                                    }
                                );
                            }
                        } else {
                            gnscClick();
                        }
                    });
                    if (successCallback && typeof (successCallback) == "function") {
                        successCallback();
                    }
                });
                GetSettings(function (Values) {
                    if (Values.PrintAfterConfirm)
                        printForm(true);
                });
                // });
            };

            if (ResearchCode > 0 && baseUrl && SetResearchCompleteOnConfirm) {
                $.ajax({
                    type: 'POST',
                    url: getUrl('SI/ResearchHasCompleteDatetime'),
                    data: {
                        baseUrl: baseUrl,
                        researchCode: ResearchCode
                    },
                    success: function (resp) {
                        if (resp) {
                            if (resp.ErrorCode != 0) {
                                bootbox.alert(resp.ErrorMessage);
                            } else if (resp.HasCompleteDatetime) {
                                continueConfirm();
                            } else if (resp.AutoComplete) {
                                continueConfirm();
                            } else {
                                load.block();
                                var url = baseUrl;
                                if (!url.endsWith('/')) {
                                    url += '/';
                                }
                                url += 'Research/StatusTime?researchCode=' + ResearchCode;
                                var researchCompleteWindow = window.open(url);
                                window.addEventListener('message', function (event) {
                                    if (event.data.cancel === true) {
                                        bootbox.alert('ფორმის დადასტურებისთვის აუცილებელია ჩატარების თარიღის მითითება.');
                                        load.unblock();
                                    } else if (event.data.researchCompleted === true) {
                                        researchCompleteWindow.close();
                                        continueConfirm();
                                        load.unblock();
                                    }
                                });
                            }
                        }
                    }
                });
            } else {
                continueConfirm();
            }
        });
    }
}

function sendCustomRequestedResearches(className, callback) {
    var $checkboxes = $("." + className + "[container-num]:not(.no-print) input[type=checkbox][request-research-kod]:checked");
    var successCallback = function (response) {
        $checkboxes.prop("checked", false);
        if (callback) {
            callback(response);
        }
    };
    var researchesData = $checkboxes
        .toArray()
        .filter(function (e) {
            return $(e).parents('.repeatable-section-deleted').length === 0
        })
        .map(function (e) {
            var $e = $(e);
            var $container = $e.parents("[container-num]");
            var containerNum = $container.attr("container-num");
            var $kod = $container.find('[id="' + $e.attr("request-research-kod") + containerNum + '"]');
            var $recommendedDate = $container.find('[id="' + $e.attr("request-recommended-date") + containerNum + '"]');
            var $insurance = $container.find('[id="' + $kod.attr("request-research-insurance") + containerNum + '"]');
            var $textfield = $container.find('[id="' + $kod.attr("request-research-textfield") + containerNum + '"]');
            var $doctor = $container.find('[id="' + $kod.attr("request-research-doctor") + containerNum + '"]');
            var $nurse = $container.find('[id="' + $kod.attr("request-research-nurse") + containerNum + '"]');
            var $bactIcd10 = $container.find('.bact-icd10');
            var bactIcd10Val = $bactIcd10 && $bactIcd10.length === 1 ? getText($bactIcd10[0]) : null;
            var doctorVal = $doctor && $doctor.length === 1 ? getText($doctor[0]) : null;
            var nurseVal = $nurse && $nurse.length === 1 ? getText($nurse[0]) : null;
            var extractCodeRegex = /^\[(\d+)\]/;
            var doctorCode = doctorVal
                && extractCodeRegex.test(doctorVal)
                ? +extractCodeRegex.exec(doctorVal)[1]
                : null;
            var nurseCode = nurseVal
                && extractCodeRegex.test(nurseVal)
                ? +extractCodeRegex.exec(nurseVal)[1]
                : null;
            var $insuranceCode = $container.find('[id="' + $kod.attr("request-research-insurance") + containerNum + '"]');
            var insuranceCode = $insuranceCode && $insuranceCode.length === 1 ? getText($insuranceCode[0]) : null;
            var $quantity = $container.find('[id="' + $kod.attr("request-research-quantity") + containerNum + '"]');
            var quantity = $quantity && $quantity.length === 1 ? +getText($quantity[0]) : null;
            return {
                Kod: $kod.length === 1 ? getText($kod[0]) : null,
                RecommendedDate: $recommendedDate.length === 1 ? getText($recommendedDate[0]) : null,
                Insurance: $insurance.length === 1 ? $insurance.is(":checked") : null,
                TextField: $textfield.length === 1 ? $textfield[0].attr("id") : null,
                Doctor: doctorCode,
                Nurse: nurseCode,
                BactICD10: bactIcd10Val,
                RequireRecommended: $e.hasClass('required-recommended'),
                InsuranceCode: insuranceCode,
                Quantity: quantity,
            };
        });
    sendCustomRequestedResearchData(researchesData, successCallback);
}

function sendCustomUserContainerRequestedResearches(className, callback, sync) {
    var $checkboxes = $("." + className + "[user-container-user][user-container-guid] input[type=checkbox][request-research-kod]:checked");
    var successCallback = function (response) {
        $checkboxes.prop("checked", false);
        if (callback) {
            callback(response);
        }
    };
    var researchesData = $checkboxes
        .toArray()
        .map(function (e) {
            var $e = $(e);
            var $container = $e.parents("[user-container-user][user-container-guid]");
            var $kod = $container.find('[user-container-id="' + $e.attr("request-research-kod") + '"]');
            var $recommendedDate = $container.find('[user-container-id="' + $e.attr("request-recommended-date") + '"]');
            var $insurance = $container.find('[user-container-id="' + $kod.attr("request-research-insurance") + '"]');
            var $textfield = $container.find('[user-container-id="' + $kod.attr("request-research-textfield") + '"]');
            var $doctor = $container.find('[user-container-id="' + $kod.attr("request-research-doctor") + '"]');
            var $nurse = $container.find('[user-container-id="' + $kod.attr("request-research-nurse") + '"]');
            var $bactIcd10 = $container.find('.bact-icd10');
            var bactIcd10Val = $bactIcd10 && $bactIcd10.length === 1 ? getText($bactIcd10[0]) : null;
            var doctorVal = $doctor && $doctor.length === 1 ? getText($doctor[0]) : null;
            var nurseVal = $nurse && $nurse.length === 1 ? getText($nurse[0]) : null;
            var extractCodeRegex = /^\[(\d+)\]/;
            var doctorCode = doctorVal
                && extractCodeRegex.test(doctorVal)
                ? +extractCodeRegex.exec(doctorVal)[1]
                : null;
            var nurseCode = nurseVal
                && extractCodeRegex.test(nurseVal)
                ? +extractCodeRegex.exec(nurseVal)[1]
                : null;
            var $insuranceCode = $container.find('[user-container-id="' + $kod.attr("request-research-insurance") + '"]');
            var insuranceCode = $insuranceCode && $insuranceCode.length === 1 ? getText($insuranceCode[0]) : null;
            var $quantity = $container.find('[user-container-id="' + $kod.attr("request-research-quantity") + '"]');
            var quantity = $quantity && $quantity.length === 1 ? +getText($quantity[0]) : null;
            return {
                Kod: $kod.length === 1 ? getText($kod[0]) : null,
                RecommendedDate: $recommendedDate.length === 1 ? getText($recommendedDate[0]) : null,
                Insurance: $insurance.length === 1 ? $insurance.is(":checked") : null,
                TextField: $textfield.length === 1 ? $textfield[0].attr("id") : null,
                Doctor: doctorCode,
                Nurse: nurseCode,
                BactICD10: bactIcd10Val,
                RequireRecommended: $kod.hasClass('required-recommended') ? true : false,
                InsuranceCode: insuranceCode,
                Quantity: quantity,
            };
        });
    sendCustomRequestedResearchData(researchesData, successCallback, sync);
}

function sendCustomRequestedResearchData(researchesData, successCallback, sync) {
    if (!researchesData || researchesData.length === 0 || !ableToSave()) {
        return;
    }
    researchesData = researchesData.filter(i => i.Kod);
    if (researchesData.length === 0) {
        return;
    }
    let requestData = {
        DocUser: DocUser,
        DiaN: DiaN || '1',
        Count: researchesData.length
    };
    for (let i = 0; i < researchesData.length; i++) {
        const item = researchesData[i];
        if (item.Kod) {
            requestData[`N${i + 1}`] = item.Kod;
        }
        if (item.RecommendedDate) {
            requestData[`RD${i + 1}`] = item.RecommendedDate;
        }
        if (item.Insurance) {
            requestData[`C${i + 1}`] = '1';
        }
        if (item.TextField) {
            requestData[`T${i + 1}`] = item.TextField;
        }
        if (item.Doctor) {
            requestData[`DOC${i + 1}`] = item.Doctor;
        }
        if (item.Nurse) {
            requestData[`NUR${i + 1}`] = item.Nurse;
        }
        if (item.BactICD10) {
            requestData[`BICD${i + 1}`] = item.BactICD10;
        }
        if (item.RequireRecommended) {
            requestData[`REC${i + 1}`] = 'true';
        }
        if (item.InsuranceCode > 0) {
            requestData[`INS${i + 1}`] = item.InsuranceCode;
        }
        if (item.Quantity > 0) {
            requestData[`Q${i + 1}`] = item.Quantity;
        }
    }
    let url = '/DataExchange/ElForm_ConfirmForm';
    sync = sync || false;
    $.ajax({
        sync: sync,
        type: "POST",
        url: url,
        contentType: "application/json",
        data: JSON.stringify(requestData),
        success: function (resp) {
            if (resp && !isNaN(+resp) && +resp > 0) {
                successCallback(resp);
            } else if (resp && resp.success) {
                successCallback(resp.response);
            } else if (resp && resp.success === false && resp.message) {
                if (resp.approveRequired === true) {
                    bootbox.confirm({
                        message: resp.message + '<br/>ნამდვილად თქვენ მიერ დანიშნული კვლევ(ებ)ის ავტომატურად გაფორმება?',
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
                                requestData.force = '1';
                                $.ajax({
                                    type: "POST",
                                    url: url,
                                    contentType: "application/json",
                                    data: JSON.stringify(requestData),
                                    success: function (resp) {
                                        if (resp && resp.success) {
                                            successCallback(resp.response);
                                        } else if (resp && resp.success === false && resp.message) {
                                            bootbox.alert(resp.message);
                                        }
                                    }
                                });
                            }
                        }
                    });
                } else {
                    bootbox.alert(resp.message);
                }
            }
        }
    });
}

function sendConfirmFormFields(callback) {
    var extraData = {};
    $(".dropdown-template-saveable-container [id]:not(.no-save)")
        .toArray()
        .forEach(function (e) {
            extraData[e.id] = $(e).is(":checkbox:checked") ? "1" : "0";
        });
    var url = getUrl("SI/SendConfirmFormFields");
    var data = {
        formName: FormName,
        identifyName: IdentifyName,
        docUser: DocUser,
        diaN: DiaN,
        mmd497: mmd497,
        extraData: extraData,
        user: UserId
    };
    $.ajax({
        type: "POST",
        url: url,
        data: data,
        success: function (resp) {
            if (resp && resp.success) {
                if (callback) {
                    callback();
                }
            } else if (resp && resp.success === false && resp.message) {
                if (resp.approveRequired === true) {
                    bootbox.confirm({
                        message: resp.message + '<br/>ნამდვილად გსურთ ამ კვლევ(ებ)ის დანიშვნა?',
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
                                data.force = true;
                                $.ajax({
                                    type: "POST",
                                    url: url,
                                    data: data,
                                    success: function (resp) {
                                        if (resp && resp.success) {
                                            if (callback) {
                                                callback();
                                            }
                                        } else if (resp && resp.success === false && resp.message) {
                                            bootbox.alert(resp.message);
                                        }
                                    }
                                });
                            }
                        }
                    });
                } else {
                    bootbox.alert(resp.message);
                }
            }
        }
    });
}

function ConfirmPrintForm() {
    load.blockScope(function () {
        CloseMenuDivs();
        Save(status, function () {
            if (!checkConfirmValidation()) {
                return;
            }
            sendConfirmFormFields(function () {
                sendConfirm(function (data) {
                    $("#NotConfirmed").remove();

                    if ($("input[gnsc='GnscType']").length > 0) {
                        gnscClick(function () {
                            printClick();
                        });
                    } else {
                        printClick();
                    }
                });
            });
        });
    });
}

function BlockPrint() {
    CloseMenuDivs();

    if (confirm("თქვენ ბლოკავთ ფორმის ბეჭვდას. ნამდვილად გსურთ ბეჭვდის დაბლოკვა?")) {
        alert("ფორმის ბეჭვდა დაბლოკილია.");
    }
}

function AddFormNumeration(callback) {
    let data = GetFormNumerationRequestData();
    if (!data || !data.name) {
        callback();
        return;
    }
    fetchBasicJsonPostJson('/ElForm/AddFormNumeration', {
        data: data
    }).then(resp => {
        if (resp.hasError === false) {
            setText($('[form-numeration]')[0], resp.data);
        } else {
            PrintException(resp.message);
        }
        callback();
    });
}

function GetFormNumerationRequestData() {
    var fnData = getFormNumerationData(false);
    if (!fnData || !fnData.name) {
        return null;
    }
    var data = {
        identifyName: IdentifyName,
        name: fnData.name
    };
    if (fnData.startNumber > 0) {
        data.startNumber = fnData.startNumber;
    }
    return data;
}

function onConfirm() {
    ConfirmStatus = 1;
    $(document).trigger("form.confirmed");
    $(document).trigger("form_confirmed");
    $(document).trigger("form.after.confirmed");
    $(document).trigger("form_after_confirmed");
    if ($(".print-if-not-empty:has(.not-confirmed-text)").length > 0) {
        $(".print-if-not-empty:has(.not-confirmed-text)").html("");
    }
    if (ResearchCode > 0 && window.opener) {
        window.opener.postMessage({
            researchElFormConfirmed: true,
            researchCode: ResearchCode
        }, "*");
    }
}
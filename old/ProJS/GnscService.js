function gnscClick(callback) {
    CloseMenuDivs();

    var typeObj = $("input[gnsc='GnscType']");
    var type = typeObj.val();
    typeObj.attr("GnscType", type);
    if (type == "Radiologist") {
        radiologistClick("BreastRadiologistRegisterPacient", callback);

        //var radiologistDialog = $("#gnscRadiologistDialog");
        //if (radiologistDialog.length == 0) {
        //    radiologistDialog = $("<div>", { id: "gnscRadiologistDialog" }).css("display", "none");
        //    $(document.body).append(radiologistDialog);

        //    var bodyDiv = $("<div>").addClass("ui-dialog-content").addClass("ui-widget-content");
        //    radiologistDialog.append(bodyDiv);

        //    var items = [
        //        { text: "პირველი რადიოლოგის პასუხი", type: "BreastRadiologistRegisterPacient" },
        //        { text: "პირველი რადიოლოგის პასუხი ექოსკოპიის შემდეგ", type: "BreastRadiologistRegisterPacientAfterEchoscopy" },
        //        { text: "მეორე რადიოლოგის საბოლოო პასუხი", type: "BreastRadiologistRegisterEditforRadiologist2" },
        //        { text: "მეორე რადიოლოგის პასუხი და ექოსკოპიაზე გადამისამართება", type: "BreastRadiologistEditPacientWithFormFilled" },
        //        { text: "მეორე რადიოლოგის საბოლოო პასუხი ექოსკოპიის შემდეგ", type: "BreastRadiologist2EditRegisterPacientAfterEchoscopy" }
        //    ]

        //    for (var i = 0; i < items.length; i++) {
        //        var item = $("<div>", {
        //            gnscType: items[i].type
        //        }).css({
        //            "cursor": "pointer",
        //            "text-decoration": "underline"
        //        });
        //        item[0].onclick = function () {
        //            radiologistClick($(this).attr("gnscType"));
        //            $(this.parentNode.parentNode).dialog("close");
        //        };
        //        item.text(items[i].text);
        //        bodyDiv.append(item);
        //    }
        //}

        //radiologistDialog.dialog({
        //    resizable: false,
        //    title: "Screening Radiologist",
        //    modal: true,
        //    width: '600px',
        //    height: 'auto',
        //    bgiframe: false,
        //    hide: { effect: 'scale', duration: 100 },
        //    buttons: [
        //      {
        //          text: "დახურვა",
        //          click: function () {
        //              $(this).dialog("close");
        //          }
        //      }
        //    ]
        //});
    } else {
        gnscShowLogInDialog(callback);
    }
}

function radiologistClick(type, callback) {
    $("input[gnsc='GnscType']").attr("GnscType", type);
    gnscShowLogInDialog(callback);
}

function gnscShowLogInDialog(callback) {
    if ($("input[gnsc='username']").val().length > 0 && gnscPassword.length > 0) {
        $("#GnscPassword").val(gnscPassword);
        gnscLogInClick(callback);
        $("#GnscPassword").val("");
    } else {
        $("#gnscJDialog").dialog({
            resizable: false,
            title: "GNSC Log In",
            modal: true,
            width: '500px',
            height: 'auto',
            bgiframe: false,
            hide: { effect: 'scale', duration: 100 },
            buttons: [
                {
                    text: "გაგზავნა",
                    "class": "showcss",
                    click: function () {
                        Save(status, function () {
                            gnscLogInClick(callback);
                            $("#GnscPassword").val("");
                        });
                        $("#gnscJDialog").dialog('close');
                    }
                },
                {
                    text: "დახურვა",
                    "class": "showcss",
                    click: function () {
                        $("#GnscPassword").val("");
                        $("#gnscJDialog").dialog('close');
                    }
                }
            ]
        });
        if ($("#GnscUserName").val().length > 0) {
            $("#GnscPassword").focus();
        }
    }
}

function gnscLogInClick(callback) {
    var dict = [];
    var gnscType = $("input[gnsc='GnscType']").attr("GnscType");
    var fields = $("textarea[gnsc],input[gnsc]").not("input[gnsc]:radio:checked,input[gnsc]:checkbox,select[gnsc]");
    for (var i = 0; i < fields.length; i++) {
        var field = $(fields[i]);
        dict.push({ key: field.attr("gnsc"), value: field.val() });
    }
    $("input[gnsc]:radio:checked").each(function (index, element) {
        var el = $(element);
        dict.push({ key: el.attr("gnsc"), value: el.val() });
    });
    $("input[gnsc]:checkbox").each(function (index, element) {
        dict.push({ key: $(element).attr("gnsc"), value: element.checked });
    });
    $("select[gnsc]").each(function (index, element) {
        var el = $(element);
        var selected = el.find(":selected");
        var value = selected.length > 0 ? selected.html() : "";
        dict.push({ key: el.attr('gnsc'), value: value });
    });
    
    $.ajax({
        type: "POST",
        url: getUrl("GNSC/CallService"),
        data: { type: gnscType, parameters: dict },
        success: function (data) {
            if (data.success) {
                alert("პროცესი დასრულდა წარმატებით");
            } else {
                alert("შეცდომა: " + data.msg + "\r\n" + "ხელახლა გაგზავნისთვის დააჭირეთ Screening კლავიშს");
            }
        },
        complete: function () {
            if (callback != null) {
                callback();
            }
        }
    });
}
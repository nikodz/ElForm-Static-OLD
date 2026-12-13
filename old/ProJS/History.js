async function GetHistories(prefix) {
    let response = await fetchBasicUrlGetJson('/ElForm/GetHistories', { data: { prefix } });
    if (!response) {
        bootbox.dialog('ისტორიის ინფორმაციის წაკითხვისას დაფიქსირდა შეცდომა.');
    }
    if (response.hasError) {
        bootbox.dialog(`ისტორიის ინფორმაციის წაკითხვისას დაფიქსირდა შეცდომა. [${response.error}] ${response.message}`);
    }
    return response.data;
}
async function GetHistoryFields(logId, prefix) {    
    let response = await fetchBasicUrlGetJson('/ElForm/GetHistoryFields', { data: { logId, prefix } });
    if (!response) {
        bootbox.dialog('ისტორიის ველების ინფორმაციის წაკითხვისას დაფიქსირდა შეცდომა.');
    }
    if (response.hasError) {
        bootbox.dialog(`ისტორიის ველების ინფორმაციის წაკითხვისას დაფიქსირდა შეცდომა. [${response.error}] ${response.message}`);
    }
    return response.data;
}

function Historyes(event) {
    //var offset = $(event.target).offset();
    var offset = TopCenterCord();
    CloseMenuDivs();
    $.ajax({
        url: getUrl("SI/GetHistories/"),
        type: "post",
        data: {
            baseUrl: baseUrl,
            ID: IdentifyName
        },
        success: function (resp) {
            ShowHistory(resp, Math.max(0, offset.left - 250), offset.top);
        }
    });
}

function ShowHistory(list, left, top) {
    var Div = $("<div>", {
        id: "HistoryesDiv",
        align: "center"
    }).css({
        position: "absolute",
        left: left,
        top: top,
        "background-color": "#aaaaaa"
    });

    var ChildDiv = $("<div>").css({
        overflow: "auto",
        height: "300px",
        width: "500px"
    });

    Div.append(
        $(button(
            { type: "button", value: "Close", align: "right", onclick: function () { CloseMenuDivs(); } },
            { width: "80px" }
        ))
    );

    Div.append($("<br>"));

    Div.append(ChildDiv);


    var Table = $("<table>");
    var TableBody = $("<tbody>");
    ChildDiv.append(Table);
    Table.append(TableBody);

    var TableHeader = $("<tr>");
    var columns = ["Date", "Status", "User"];
    for (var i = 0; i < columns.length; i++) {
        var th = $("<th>").html(columns[i]);
        if (i > 0) {
            th.css({
                "padding-left": "10px"
            });
        }
        TableHeader.append(th);
    }
    TableBody.append(TableHeader);

    var histories = list || [];

    for (var i = 0; i < histories.length; i++) {
        var item = histories[i];
        var row = $("<tr>", {
            "data-history-id": item.Id
        });
        if (parseInt(item.Status) > 0) {
            row.on("dblclick", function () {
                window.open(location.href + "&logId=" + $(this).data("history-id"));
            });
        }
        switch (+item.Status) {
            case 0: item.Status = "ნახვა"; break;
            case 1: item.Status = "შეცვლა"; break;
            case 2: item.Status = "შექმნა"; break;
            case 3: item.Status = "დაბეჭვდა"; break;
            case 4: item.Status = "შექმნა და დაბეჭვდა"; break;
            case 5: item.Status = "ავტომატური კოპირება"; break;
            case 6: item.Status = "დასტური"; break;
        }
        var addCell = function (text, padLeft) {
            var td = $("<td>").text(text);
            if (padLeft) {
                td.css({
                    "padding-left": "10px"
                });
            }
            row.append(td);
        };
        addCell(item.Date);
        addCell(item.Status, true);
        addCell('[' + item.UserId + '] ' + item.UserName, true);
        TableBody.append(row);
    }

    $(document.body).append(Div);
}

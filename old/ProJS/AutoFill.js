function getPos(el) {
    for (var lx = 0, ly = 0;
         el != null;
         lx += el.offsetLeft, ly += el.offsetTop, el = el.offsetParent);
    return { x: lx, y: ly };
}
function SendRequest(args) {
    var Req = Request();
    Req.onreadystatechange = args.doneFunction;
    if (typeof args.resultField != "undefined")
        Req.resultField = args.resultField;
    Req.args = args;
    Req.open("POST", args.url);
    Req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    Req.send(args.parameters);
}

function GetAutoFillList(args) {
    GetSettings(function (Values) {
        if (Values.AutoFill) {
            SendRequest({
                url: getUrl("SI/GetAutoFillList/"),
                parameters: "place=" + args.place + "&formName=" + args.formName + "&fieldId=" + args.fieldId,
                doneFunction: function (e) {
                    if (this.readyState == 4 && this.status == 200) {
                        if (this.responseText.length == 0)
                            return;

                        CloseMenuDivs();
                        var pos = getPos(this.resultField);
                        var Div = document.createElement("div");
                        Div.id = "ContextMenuId";
                        Div.style.position = "absolute";
                        Div.style.left = pos.x + "px";
                        Div.style.top = pos.y + 20 + "px";
                        Div.style.backgroundColor = "#aaaaaa";
                        Div.align = "center";
                        document.body.appendChild(Div);

                        var values = this.responseText.HtmlDecode().split(",");
                        for (var i = 0; i < values.length; i++) {
                            var item = document.createElement("span");
                            item.href = "#";
                            item.resultField = this.resultField;
                            item.value = values[i];
                            item.onclick = function () {
                                this.resultField.value = this.value;
                                if (this.resultField.onchange)
                                    this.resultField.onchange();
                                CloseMenuDivs();
                            }
                            item.innerHTML = values[i];
                            item.style.color = "blue";
                            Div.appendChild(item);

                            var space = document.createElement("span");
                            space.innerText = "   ";
                            Div.appendChild(space);

                            var delValue = document.createElement("img");
                            delValue.value = values[i];
                            delValue.src = "Images/DeleteRed.png";
                            delValue.style.width = "16px";
                            delValue.style.height = "16px";
                            delValue.args = args;
                            delValue.onclick = function () {
                                SendRequest({
                                    url: getUrl("SI/DeleteAutoFillValueFromPlace/"),
                                    parameters: "place=" + this.args.place +
                                            "&formName=" + this.args.formName +
                                            "&fieldId=" + this.args.fieldId +
                                            "&fieldValue=" + this.value.HtmlEncode(),
                                    doneFunction: function () {
                                        if (this.readyState == 4 && this.status == 200) {

                                        }
                                    }
                                });
                                CloseMenuDivs();
                                GetAutoFillList({ place: Place, formName: FormName, fieldId: "textarea3" });

                            }
                            Div.appendChild(delValue);

                            Div.appendChild(document.createElement("br"));
                        }

                        Div.appendChild(
                                button(
                                    { type: "button", value: "Close", onclick: function () { CloseMenuDivs(); } },
                                    { width: "80px" }
                                )
                            );
                    }
                },
                resultField: document.getElementById(args.fieldId)
            });
        }
    });
}

function t(args) {

}
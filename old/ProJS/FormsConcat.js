var formsData = [];

$(document).ready(function (event) {
    var formsToLoadCount = 0, loadedFormsCount = 0;

    if (FormsConcat != null) {
        for (var i = 0; i < FormsConcat.length; i++) {
            var group = FormsConcat[i];
            var groupData = {
                name: group.name,
                forms: []
            };
            formsData.push(groupData);
            for (var j = 0; j < group.forms.length; j++) {
                var form = group.forms[j];
                var formData = {
                    id: form.id,
                    name: form.name,
                    jQuery: null
                };
                groupData.forms.push(formData);
                formsToLoadCount++;
                $.ajax({
                    url: formsConcatFormUrl,
                    type: "post",
                    data: { id: form.id },
                    context: formData,
                    success: function (resp) {
                        if (resp.success) {
                            var outerDiv = $("<div>").html(resp.data.html);

                            outerDiv.find(".not-forms-concat").remove();

                            var elements = resp.data.elements;

                            for (var i in elements) {
                                var element = outerDiv.find('[id="' + i + '"]');
                                var elementValue = elements[i].HtmlDecode();
                                elementValue = GeoTimes_To_Unicode(elementValue);
                                if (element.length > 0) {
                                    setText(element[0], elementValue);
                                }
                                if (element.is("input")) {
                                    element.attr("value", element.val());
                                }
                            }

                            ChangeElementForPrint(outerDiv);
                            this.jQuery = outerDiv;
                        }
                    },
                    complete: function () {
                        loadedFormsCount++;
                    }
                });
            }
        }

        var interval = setInterval(function () {
            if (formsToLoadCount == loadedFormsCount) {
                clearInterval(interval);

                var mainDiv = $("#mainDiv");

                for (var i = 0; i < formsData.length; i++) {
                    var groupData = formsData[i];
                    var groupName = groupData.name;

                    var groupDiv = $("<div>");
                    mainDiv.append(groupDiv);

                    var groupNameDiv = $("<div>")
                        .data("index", i)
                        .css({
                            "cursor": "pointer",
                            "color": "blue"
                        })
                        .html(groupName)
                        .on("click", function (e) {
                            var groupData = formsData[+$(this).data("index")];

                            var body = $("<body>");
                            var html = $("<html>").append(body);
                            var htmlOutDiv = $("<div>").append(html);

                            var topInfo = $("#topInfo").clone();
                            topInfo.css("display", "");
                            body.append(topInfo);

                            for (var j = 0; j < groupData.forms.length; j++) {
                                var formData = groupData.forms[j];
                                var jQuery = formData.jQuery;

                                // Separator
                                if (j > 0) {
                                    body.append($("<hr/>", {
                                        "size": 5,
                                        "color": "black"
                                    }));
                                }

                                body.append(jQuery);
                            }

                            var newWindow = window.open();
                            newWindow.document.write(htmlOutDiv.html());
                        }
                    );
                    groupDiv.append(groupNameDiv);

                    var groupFormsDiv = $("<div>").css("padding-left", "10px");
                    groupDiv.append(groupFormsDiv);

                    for (var j = 0; j < groupData.forms.length; j++) {
                        var formData = groupData.forms[j];
                        var name = formData.name;
                        
                        var formDiv = $("<div>").html(name);
                        groupFormsDiv.append(formDiv);
                    }
                }
            }
        }, 100)
    }
});
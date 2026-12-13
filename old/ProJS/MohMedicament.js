function InitMohMedicament($container) {
    var $elements = $container && $container.length > 0 ? $container.find("[moh-medicament]") : $("[moh-medicament]");
    $elements.each(function (index, element) {
        var $element = $(element);
        if (!$element.hasClass("moh-medicament-initialized")) {
            $element.addClass("moh-medicament-initialized");
            var $button = $('<button type="button" class="no-print" title="მედიკამენტი">...</button>');
            $element.after($button);
            $button.on("click", function () {
                OpenMohMedicamentPopup($element);
            });
        }
    });
}

function OpenMohMedicamentPopup($element) {
    if ($element && $element.length > 0) {
        var $nameElement = $('[id="' + $element.attr("moh-medicament") + '"]');
        var $dialogHtml = $('<div><div class="medicaments-search-loading" style="display: none;">იტვირთება</div><div class="medicaments-search-container"><input class="medicaments-search" lang="ka" /><button type="button" class="medicaments-search-button">ძებნა</button></div><div class="medicaments-list"></div></div>');

        var searchAction = function (search) {
            var $list = $dialogHtml.find(".medicaments-list");
            $list.html("");
            if (search && search.length >= 2) {
                $dialogHtml.find(".medicaments-search-container").hide();
                $dialogHtml.find(".medicaments-search-loading").show();
                $.ajax({
                    url: getUrl("SI/SearchMohMedicaments"),
                    type: "post",
                    data: {
                        baseUrl: baseUrl,
                        doctorId: DocUser,
                        search: search,
                        place: Place
                    },
                    success: function (resp) {
                        if (resp.success) {
                            var data = resp.data;
                            for (var i = 0; i < data.length; i++) {
                                var name = "<strong>" + data[i].Name + "</strong> [" + data[i].OtherDetailsGeo + "] [" + data[i].Country + "] [" + data[i].GenericName + "]";
                                var $item = $('<div class="moh-medicament-item" style="cursor: pointer;">' + data[i].ProductId + " " + name + "</div>");
                                $list.append($item);
                                $item.data("med-id", data[i].ProductId);
                                $item.data("med-name", data[i].Name);
                            }
                        }
                    },
                    complete: function () {
                        $dialogHtml.find(".medicaments-search-container").show();
                        $dialogHtml.find(".medicaments-search-loading").hide();
                    }
                });
            }
        };

        $dialogHtml.on("click", ".medicaments-search-button", function (event) {
            searchAction($(event.delegateTarget).find(".medicaments-search").val());
        });
        $dialogHtml.on("keydown", ".medicaments-search", function (event) {
            if (event.which == 13) {
                searchAction($(event.currentTarget).val());
            }
        });

        BootstrapDialog.show({
            title: "Medicament",
            message: $dialogHtml,
            onshown: function (dialog) {
                setKeyboard(dialog.$modal.find("input, textarea"));
                dialog.$modal.on("click", ".moh-medicament-item", function (event) {
                    var $item = $(event.currentTarget);
                    setText($element[0], $item.data("med-id"));
                    setText($nameElement[0], $item.data("med-name"));
                    dialog.$modal.modal("hide");
                });
                dialog.$modal.find(".medicaments-search").focus();
            }
        });
    }
}
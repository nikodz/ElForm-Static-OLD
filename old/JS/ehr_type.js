		$(document).on("custom-field-load", function (event, data) {
			var ehrTypeName = "ehrtype"; // Saxeli romlitac programidan gadmoecema
			var ehrTypes = {
				1: "hospitalizacia",
				2: "dRis_stacionari",
				3: "gadaudebeli_ambulatoria",
				5: "gegmiuri_ambulatoria",
			};
			$(Object.keys(ehrTypes).map(function(i) { return "." + ehrTypes[i]; }).join(", ")).addClass("skip-validations").hide();
			if (RequestElements[ehrTypeName] && ehrTypes[RequestElements[ehrTypeName]]) {
				$("." + ehrTypes[RequestElements[ehrTypeName]]).removeClass("skip-validations").show();
			}
		});
